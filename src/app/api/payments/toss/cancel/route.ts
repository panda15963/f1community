import { NextResponse, type NextRequest } from "next/server";
import { isOwnerAdminEmail } from "@/config/admin";
import { env, hasSupabaseEnv, hasTossServerEnv } from "@/config/env";
import { writeAuditLog } from "@/lib/audit/writeAuditLog";
import { enforceRateLimit, enforceSameOrigin } from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const originError = enforceSameOrigin(request);
  if (originError) return originError;

  const rateLimited = enforceRateLimit(request, "toss-cancel", 15, 60_000);
  if (rateLimited) return rateLimited;
  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isOwnerAdminEmail(user.email)) {
    return NextResponse.json(
      { error: "Forbidden: owner admin access required." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { orderId, cancelReason } = body as Record<string, unknown>;
  if (typeof orderId !== "string" || !orderId.trim()) {
    return NextResponse.json(
      { error: "orderId is required." },
      { status: 400 }
    );
  }

  const reason =
    typeof cancelReason === "string" && cancelReason.trim()
      ? cancelReason.trim().slice(0, 120)
      : "관리자 요청 취소/환불";

  const { data: order, error: lookupError } = await supabase
    .from("payment_orders")
    .select("*")
    .eq("order_id", orderId)
    .maybeSingle();

  if (lookupError || !order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (order.status !== "DONE" || !order.payment_key) {
    return NextResponse.json(
      { error: "Only completed payments with a paymentKey can be refunded." },
      { status: 400 }
    );
  }

  const isNonTossOrder =
    (order.currency ?? "KRW").toUpperCase() !== "KRW" ||
    order.order_id.startsWith("f1pd_") ||
    order.payment_key.startsWith("txn_");

  if (isNonTossOrder) {
    return NextResponse.json(
      {
        error:
          "Paddle 글로벌 결제는 Toss 환불 API로 취소할 수 없습니다. Paddle 대시보드에서 환불 처리하면 웹훅으로 자동 반영됩니다.",
      },
      { status: 400 }
    );
  }

  if (hasTossServerEnv()) {
    const authHeader = `Basic ${Buffer.from(`${env.tossSecretKey}:`).toString("base64")}`;
    const tossRes = await fetch(
      `https://api.tosspayments.com/v1/payments/${encodeURIComponent(order.payment_key)}/cancel`,
      {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ cancelReason: reason }),
      }
    );

    if (!tossRes.ok) {
      const errData = (await tossRes.json().catch(() => ({}))) as {
        message?: string;
      };
      await writeAuditLog(supabase, {
        category: "payment",
        level: "error",
        action: "payment.cancel_failed",
        actorId: user.id,
        actorEmail: user.email,
        targetId: order.order_id,
        summary: `토스페이먼츠 환불 실패: ${errData.message ?? `HTTP ${tossRes.status}`}`,
        metadata: { httpStatus: tossRes.status },
      });
      return NextResponse.json(
        {
          error:
            errData.message ??
            `Toss Payments cancel failed (HTTP ${tossRes.status}).`,
        },
        { status: 502 }
      );
    }
  }

  const nowIso = new Date().toISOString();

  await Promise.all([
    supabase
      .from("payment_orders")
      .update({
        status: "CANCELED",
        cancel_reason: reason,
        canceled_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", order.id),
    supabase
      .from("profiles")
      .update({
        plan: "free",
        plan_updated_at: nowIso,
      })
      .eq("id", order.user_id),
  ]);

  await writeAuditLog(supabase, {
    category: "payment",
    level: "warn",
    action: "payment.canceled",
    actorId: user.id,
    actorEmail: user.email,
    targetId: order.order_id,
    summary: `결제 환불/취소 완료: ${order.user_nickname} · ${order.order_name} (₩${order.amount.toLocaleString("ko-KR")})`,
    metadata: {
      memberId: order.user_id,
      amount: order.amount,
      reason,
    },
  });

  return NextResponse.json({
    orderId: order.order_id,
    status: "CANCELED",
    canceledAt: nowIso,
  });
}
