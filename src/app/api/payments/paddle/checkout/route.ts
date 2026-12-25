import { randomBytes } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { env, hasPaddleServerEnv, hasSupabaseEnv } from "@/config/env";
import type { BillingCycle } from "@/features/auth/types/auth";
import {
  getPlanCheckoutSpec,
  isBillingCycle,
  isPaidPlan,
  type PaidMembershipPlanId,
} from "@/features/payments/constants/plans";
import { writeAuditLog } from "@/lib/audit/writeAuditLog";
import { enforceRateLimit, enforceSameOrigin } from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function resolvePaddlePriceId(
  plan: PaidMembershipPlanId,
  billingCycle: BillingCycle
): string {
  if (plan === "pro" && billingCycle === "monthly") return env.paddlePriceProMonthly;
  if (plan === "pro" && billingCycle === "yearly") return env.paddlePriceProYearly;
  if (plan === "vip" && billingCycle === "monthly") return env.paddlePriceVipMonthly;
  return env.paddlePriceVipYearly;
}

function getPaddleApiBase(): string {
  return env.paddleEnv === "production"
    ? "https://api.paddle.com"
    : "https://sandbox-api.paddle.com";
}

export async function POST(request: NextRequest) {
  const originError = enforceSameOrigin(request);
  if (originError) return originError;

  const rateLimited = enforceRateLimit(request, "paddle-checkout", 15, 60_000);
  if (rateLimited) return rateLimited;

  if (!hasSupabaseEnv() || !hasPaddleServerEnv()) {
    return NextResponse.json(
      {
        error: "Paddle Billing environment variables are not configured.",
        code: "PADDLE_UNCONFIGURED",
      },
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

  const { plan, billingCycle } = body as Record<string, unknown>;
  if (!isPaidPlan(plan) || !isBillingCycle(billingCycle)) {
    return NextResponse.json(
      { error: "Invalid membership plan or billing cycle." },
      { status: 400 }
    );
  }

  const priceId = resolvePaddlePriceId(plan, billingCycle);
  if (!priceId) {
    return NextResponse.json(
      { error: `Paddle Price ID for ${plan}/${billingCycle} is not configured.` },
      { status: 503 }
    );
  }

  const spec = getPlanCheckoutSpec(plan, billingCycle);
  const orderId = `f1pd_${Date.now()}_${randomBytes(4).toString("hex")}`;
  const metadata = user.user_metadata as { nickname?: string } | undefined;
  const userNickname =
    metadata?.nickname?.trim() || user.email?.split("@")[0] || "Driver";

  // 1. Create Paddle Billing Transaction (returns txn_... ID for Paddle.Checkout.open)
  let transactionId = "";
  try {
    const paddleRes = await fetch(`${getPaddleApiBase()}/transactions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.paddleApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items: [{ price_id: priceId, quantity: 1 }],
        custom_data: {
          order_id: orderId,
          user_id: user.id,
          plan,
          billing_cycle: billingCycle,
        },
      }),
      signal: AbortSignal.timeout(10_000),
    });

    const paddleJson = (await paddleRes.json().catch(() => ({}))) as {
      data?: { id?: string };
      error?: { detail?: string; code?: string };
    };

    transactionId = paddleJson.data?.id ?? "";
    if (!paddleRes.ok || !transactionId) {
      const detail =
        paddleJson.error?.detail ||
        paddleJson.error?.code ||
        `HTTP ${paddleRes.status}`;
      return NextResponse.json(
        { error: `Paddle API error: ${detail}` },
        { status: 502 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to contact Paddle Billing API.",
      },
      { status: 502 }
    );
  }

  // 2. Store READY order with Paddle transactionId as payment_key
  const { error: insertError } = await supabase.from("payment_orders").insert({
    order_id: orderId,
    user_id: user.id,
    user_email: user.email ?? "",
    user_nickname: userNickname,
    plan,
    billing_cycle: billingCycle,
    order_name: spec.orderNameEn,
    amount: spec.amountUsdCents,
    currency: "USD",
    status: "READY",
    payment_key: transactionId,
    method: "Paddle (Global)",
  });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  await writeAuditLog(supabase, {
    category: "payment",
    level: "info",
    action: "payment.paddle_checkout_created",
    actorId: user.id,
    actorEmail: user.email,
    targetId: orderId,
    summary: `글로벌 결제 생성 (Paddle): ${spec.orderNameEn} ($${(spec.amountUsdCents / 100).toFixed(2)})`,
    metadata: {
      transactionId,
      plan,
      billingCycle,
      environment: env.paddleEnv,
    },
  });

  return NextResponse.json(
    {
      transactionId,
      orderId,
      clientToken: env.paddleClientToken,
      environment: env.paddleEnv,
      customerEmail: user.email ?? undefined,
    },
    { headers: { "Cache-Control": "no-store, private" } }
  );
}
