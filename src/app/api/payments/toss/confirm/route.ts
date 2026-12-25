import { NextResponse, type NextRequest } from "next/server";
import { env, hasSupabaseEnv, hasTossServerEnv } from "@/config/env";
import { getPlanCheckoutSpec } from "@/features/payments/constants/plans";
import { writeAuditLog } from "@/lib/audit/writeAuditLog";
import { enforceRateLimit, enforceSameOrigin } from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface TossConfirmResponse {
  paymentKey?: string;
  orderId?: string;
  orderName?: string;
  method?: string;
  totalAmount?: number;
  approvedAt?: string;
  receipt?: { url?: string };
  easyPay?: { provider?: string };
  code?: string;
  message?: string;
}

export async function POST(request: NextRequest) {
  const originError = enforceSameOrigin(request);
  if (originError) return originError;

  const rateLimited = enforceRateLimit(request, "toss-confirm", 10, 60_000);
  if (rateLimited) return rateLimited;
  if (!hasSupabaseEnv() || !hasTossServerEnv()) {
    return NextResponse.json(
      { error: "Payment server environment variables are not configured." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { paymentKey, orderId, amount } = body as Record<string, unknown>;
  const numericAmount = Number(amount);

  if (
    typeof paymentKey !== "string" ||
    !paymentKey.trim() ||
    typeof orderId !== "string" ||
    !orderId.trim() ||
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0
  ) {
    return NextResponse.json(
      { error: "Missing or invalid payment confirmation parameters." },
      { status: 400 }
    );
  }

  // 1. Load order from DB and enforce user ownership & exact amount integrity
  const { data: order, error: orderError } = await supabase
    .from("payment_orders")
    .select("*")
    .eq("order_id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (orderError || !order) {
    return NextResponse.json(
      { error: "Matching payment order was not found." },
      { status: 404 }
    );
  }

  // Idempotent: if already confirmed earlier (e.g. reload on /pricing/success), return it directly
  if (order.status === "DONE") {
    return NextResponse.json({
      order: {
        orderId: order.order_id,
        orderName: order.order_name,
        plan: order.plan,
        billingCycle: order.billing_cycle,
        amount: order.amount,
        method: order.method,
        receiptUrl: order.receipt_url,
        approvedAt: order.approved_at,
        expiresAt: order.expires_at,
      },
    });
  }

  if (order.status !== "READY") {
    return NextResponse.json(
      {
        error: `Order is not eligible for confirmation (status: ${order.status}).`,
      },
      { status: 409 }
    );
  }

  if (order.amount !== numericAmount) {
    await supabase
      .from("payment_orders")
      .update({ status: "FAILED", updated_at: new Date().toISOString() })
      .eq("id", order.id);

    await writeAuditLog(supabase, {
      category: "security",
      level: "error",
      action: "payment.amount_mismatch",
      actorId: user.id,
      actorEmail: user.email,
      targetId: orderId,
      summary: `결제 금액 불일치 차단 (요청: ₩${numericAmount}, 주문: ₩${order.amount})`,
      metadata: { expectedAmount: order.amount, requestedAmount: numericAmount },
    });

    return NextResponse.json(
      { error: "Payment amount mismatch detected. Order rejected." },
      { status: 400 }
    );
  }

  // 2. Call Toss Payments Server Confirm API
  const authHeader = `Basic ${Buffer.from(`${env.tossSecretKey}:`).toString("base64")}`;

  const tossRes = await fetch(
    "https://api.tosspayments.com/v1/payments/confirm",
    {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        paymentKey,
        orderId,
        amount: numericAmount,
      }),
    }
  );

  const tossData = (await tossRes.json().catch(() => ({}))) as TossConfirmResponse;

  if (!tossRes.ok) {
    await supabase
      .from("payment_orders")
      .update({
        status: "FAILED",
        cancel_reason: tossData.message ?? `HTTP ${tossRes.status}`,
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id);

    await writeAuditLog(supabase, {
      category: "payment",
      level: "error",
      action: "payment.confirm_failed",
      actorId: user.id,
      actorEmail: user.email,
      targetId: orderId,
      summary: `토스페이먼츠 승인 실패: ${tossData.message ?? `HTTP ${tossRes.status}`}`,
      metadata: { code: tossData.code ?? null, httpStatus: tossRes.status },
    });

    return NextResponse.json(
      {
        error:
          tossData.message ||
          `Toss Payments confirmation failed (${tossData.code ?? tossRes.status}).`,
        code: tossData.code ?? "CONFIRM_FAILED",
      },
      { status: tossRes.status >= 400 && tossRes.status < 500 ? tossRes.status : 502 }
    );
  }

  const now = new Date();
  const spec = getPlanCheckoutSpec(order.plan, order.billing_cycle);
  const expiresAt = new Date(
    now.getTime() + spec.durationDays * 24 * 60 * 60 * 1000
  ).toISOString();

  const resolvedMethod = tossData.easyPay?.provider
    ? `${tossData.method ?? "간편결제"} (${tossData.easyPay.provider})`
    : tossData.method ?? "카드";

  const approvedAt = tossData.approvedAt ?? now.toISOString();
  const receiptUrl = tossData.receipt?.url ?? null;

  // 3. Mark order DONE and upgrade user's membership plan
  const [orderUpdateRes, profileUpdateRes, authUpdateRes] = await Promise.all([
    supabase
      .from("payment_orders")
      .update({
        status: "DONE",
        payment_key: paymentKey,
        method: resolvedMethod,
        receipt_url: receiptUrl,
        approved_at: approvedAt,
        expires_at: expiresAt,
        updated_at: now.toISOString(),
      })
      .eq("id", order.id),
    supabase
      .from("profiles")
      .update({
        plan: order.plan,
        plan_billing_cycle: order.billing_cycle,
        plan_updated_at: now.toISOString(),
      })
      .eq("id", user.id),
    supabase.auth.updateUser({
      data: {
        plan: order.plan,
        billing_cycle: order.billing_cycle,
      },
    }),
  ]);

  if (orderUpdateRes.error || profileUpdateRes.error || authUpdateRes.error) {
    const dbErrors = {
      orderError: orderUpdateRes.error?.message ?? null,
      profileError: profileUpdateRes.error?.message ?? null,
      authError: authUpdateRes.error?.message ?? null,
    };

    await writeAuditLog(supabase, {
      category: "payment",
      level: "error",
      action: "payment.post_confirm_sync_failed",
      actorId: user.id,
      actorEmail: user.email,
      targetId: order.order_id,
      summary: `결제 승인 후 DB 반영 일부 실패: ${order.order_name}`,
      metadata: {
        paymentKey,
        plan: order.plan,
        amount: order.amount,
        ...dbErrors,
      },
    });

    if (orderUpdateRes.error || profileUpdateRes.error) {
      return NextResponse.json(
        {
          error:
            "Payment was approved by Toss Payments, but updating your membership record failed. Please contact support with your order ID.",
          code: "POST_CONFIRM_DB_SYNC_FAILED",
          orderId: order.order_id,
        },
        { status: 500 }
      );
    }
  }

  await writeAuditLog(supabase, {
    category: "payment",
    level: "info",
    action: "payment.confirmed",
    actorId: user.id,
    actorEmail: user.email,
    targetId: order.order_id,
    summary: `결제 승인 완료: ${order.order_name} (₩${order.amount.toLocaleString("ko-KR")}, ${resolvedMethod})`,
    metadata: {
      plan: order.plan,
      billingCycle: order.billing_cycle,
      amount: order.amount,
      method: resolvedMethod,
    },
  });

  return NextResponse.json({
    order: {
      orderId: order.order_id,
      orderName: order.order_name,
      plan: order.plan,
      billingCycle: order.billing_cycle,
      amount: order.amount,
      method: resolvedMethod,
      receiptUrl,
      approvedAt,
      expiresAt,
    },
  });
}
