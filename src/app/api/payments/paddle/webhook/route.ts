import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/config/env";
import {
  getPlanCheckoutSpec,
  isBillingCycle,
  isPaidPlan,
} from "@/features/payments/constants/plans";
import type { Database } from "@/types/database";

function createServiceSupabase() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!env.supabaseUrl || !serviceKey) return null;
  return createClient<Database>(env.supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Verifies official Paddle Billing `Paddle-Signature: ts=...;h1=...` header.
 * Also guards against replay attacks older than 5 minutes.
 */
function verifyPaddleSignature(
  rawBody: string,
  header: string,
  secret: string
): boolean {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(
    header.split(";").map((segment) => {
      const [k, ...rest] = segment.trim().split("=");
      return [k, rest.join("=")];
    })
  );

  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1) return false;

  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum) || Math.abs(Date.now() / 1000 - tsNum) > 300) {
    return false;
  }

  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(`${ts}:${rawBody}`, "utf8")
    .digest("hex");

  const sigBuf = Buffer.from(h1, "utf8");
  const expBuf = Buffer.from(expectedHex, "utf8");
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

interface PaddleWebhookPayload {
  event_type?: string;
  data?: {
    id?: string;
    transaction_id?: string;
    status?: string;
    custom_data?: {
      order_id?: string;
      user_id?: string;
      plan?: string;
      billing_cycle?: string;
    };
    payments?: Array<{
      method_details?: { type?: string };
    }>;
  };
}

export async function POST(request: NextRequest) {
  const webhookSecret = env.paddleWebhookSecret;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "PADDLE_WEBHOOK_SECRET is not configured." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("paddle-signature") ?? "";

  if (!verifyPaddleSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json(
      { error: "Invalid Paddle webhook signature" },
      { status: 401 }
    );
  }

  let payload: PaddleWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as PaddleWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const supabase = createServiceSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is required for payment webhooks." },
      { status: 503 }
    );
  }

  const eventType = payload.event_type ?? "";
  const custom = payload.data?.custom_data;
  const orderId = custom?.order_id;
  const userId = custom?.user_id;
  const plan = custom?.plan;
  const billingCycle = custom?.billing_cycle;

  if (!orderId || !userId || !isPaidPlan(plan) || !isBillingCycle(billingCycle)) {
    return NextResponse.json({ received: true, ignored: "missing_custom_data" });
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const txnId = payload.data?.id ?? payload.data?.transaction_id ?? null;
  const methodType = payload.data?.payments?.[0]?.method_details?.type;
  const methodLabel = methodType
    ? `Paddle (${methodType.toUpperCase()})`
    : "Paddle (Global)";

  if (eventType === "transaction.completed" || eventType === "transaction.paid") {
    const spec = getPlanCheckoutSpec(plan, billingCycle);
    const expiresAt = new Date(
      now.getTime() + spec.durationDays * 24 * 60 * 60 * 1000
    ).toISOString();

    await Promise.all([
      supabase
        .from("payment_orders")
        .update({
          status: "DONE",
          payment_key: txnId,
          method: methodLabel,
          approved_at: nowIso,
          expires_at: expiresAt,
          updated_at: nowIso,
        })
        .eq("order_id", orderId)
        .eq("user_id", userId),
      supabase
        .from("profiles")
        .update({
          plan,
          plan_billing_cycle: billingCycle,
          plan_updated_at: nowIso,
        })
        .eq("id", userId),
      supabase.from("audit_logs").insert({
        category: "payment",
        level: "info",
        action: "payment.paddle_confirmed",
        actor_id: userId,
        target_id: orderId,
        summary: `글로벌 결제 승인 완료 (Paddle): ${spec.orderNameEn}`,
        metadata: { eventType, txnId, plan, billingCycle, methodLabel },
      }),
    ]);

    return NextResponse.json({ received: true, status: "DONE" });
  }

  if (
    eventType === "subscription.canceled" ||
    eventType === "adjustment.created"
  ) {
    await Promise.all([
      supabase
        .from("payment_orders")
        .update({
          status: "CANCELED",
          cancel_reason: `Paddle: ${eventType}`,
          canceled_at: nowIso,
          updated_at: nowIso,
        })
        .eq("order_id", orderId)
        .eq("user_id", userId),
      supabase
        .from("profiles")
        .update({
          plan: "free",
          plan_updated_at: nowIso,
        })
        .eq("id", userId),
      supabase.from("audit_logs").insert({
        category: "payment",
        level: "warn",
        action: "payment.paddle_canceled",
        actor_id: userId,
        target_id: orderId,
        summary: `글로벌 결제 환불/해지 (Paddle ${eventType}) → FREE 전환`,
        metadata: { eventType, txnId },
      }),
    ]);

    return NextResponse.json({ received: true, status: "CANCELED" });
  }

  return NextResponse.json({ received: true, ignored: eventType });
}
