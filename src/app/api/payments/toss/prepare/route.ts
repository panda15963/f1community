import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { env, hasSupabaseEnv, hasTossServerEnv } from "@/config/env";
import {
  getPlanCheckoutSpec,
  isBillingCycle,
  isPaidPlan,
} from "@/features/payments/constants/plans";
import { writeAuditLog } from "@/lib/audit/writeAuditLog";
import { enforceRateLimit, enforceSameOrigin } from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const originError = enforceSameOrigin(request);
  if (originError) return originError;

  const rateLimited = enforceRateLimit(request, "toss-prepare", 10, 60_000);
  if (rateLimited) return rateLimited;
  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  if (!hasTossServerEnv()) {
    return NextResponse.json(
      {
        error:
          "Toss Payments keys (NEXT_PUBLIC_TOSS_CLIENT_KEY, TOSS_SECRET_KEY) are not configured in .env.local.",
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

  const record = body as Record<string, unknown>;
  const plan = record.plan;
  const billingCycle = record.billingCycle;

  if (!isPaidPlan(plan) || !isBillingCycle(billingCycle)) {
    return NextResponse.json(
      { error: "Invalid plan or billingCycle" },
      { status: 400 }
    );
  }

  const spec = getPlanCheckoutSpec(plan, billingCycle);
  const orderId = `f1ord_${Date.now()}_${randomBytes(4).toString("hex")}`;

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname, email")
    .eq("id", user.id)
    .maybeSingle();

  const userEmail = profile?.email || user.email || "member@f1community.local";
  const userNickname =
    profile?.nickname ||
    (user.user_metadata as { nickname?: string } | undefined)?.nickname ||
    userEmail.split("@")[0] ||
    "PaddockMember";

  const { error: insertError } = await supabase.from("payment_orders").insert({
    order_id: orderId,
    user_id: user.id,
    user_email: userEmail,
    user_nickname: userNickname,
    plan,
    billing_cycle: billingCycle,
    order_name: spec.orderNameKo,
    amount: spec.amount,
    currency: "KRW",
    status: "READY",
  });

  if (insertError) {
    return NextResponse.json(
      {
        error: insertError.message.includes("payment_orders")
          ? "payment_orders table is missing. Please run 20261220000002_payment_orders.sql in Supabase SQL Editor."
          : insertError.message,
      },
      { status: 500 }
    );
  }

  await writeAuditLog(supabase, {
    category: "payment",
    level: "info",
    action: "payment.prepared",
    actorId: user.id,
    actorEmail: userEmail,
    targetId: orderId,
    summary: `결제 주문 생성: ${spec.orderNameKo} (₩${spec.amount.toLocaleString("ko-KR")})`,
    metadata: { plan, billingCycle, amount: spec.amount },
  });

  return NextResponse.json({
    clientKey: env.tossClientKey,
    orderId,
    orderName: spec.orderNameKo,
    amount: spec.amount,
    customerKey: `f1usr_${user.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40)}`,
    customerEmail: userEmail,
    customerName: userNickname,
  });
}
