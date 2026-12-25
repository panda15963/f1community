import { NextResponse, type NextRequest } from "next/server";
import { env, hasPaddleServerEnv, hasSupabaseEnv } from "@/config/env";
import { getPlanCheckoutSpec } from "@/features/payments/constants/plans";
import { writeAuditLog } from "@/lib/audit/writeAuditLog";
import { enforceRateLimit } from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function getPaddleApiBase(): string {
  return env.paddleEnv === "production"
    ? "https://api.paddle.com"
    : "https://sandbox-api.paddle.com";
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "paddle-status", 30, 60_000);
  if (rateLimited) return rateLimited;

  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase not configured." },
      { status: 503 }
    );
  }

  const orderId = (request.nextUrl.searchParams.get("orderId") ?? "").trim();
  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: order, error } = await supabase
    .from("payment_orders")
    .select(
      "id, order_id, order_name, plan, billing_cycle, amount, currency, status, payment_key, method, receipt_url, approved_at, expires_at"
    )
    .eq("order_id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // If webhook hasn't updated READY -> DONE yet (e.g. local localhost sandbox test),
  // directly verify transaction status against Paddle Billing server API!
  if (order.status === "READY" && order.payment_key && hasPaddleServerEnv()) {
    try {
      const txnRes = await fetch(
        `${getPaddleApiBase()}/transactions/${encodeURIComponent(order.payment_key)}`,
        {
          headers: { Authorization: `Bearer ${env.paddleApiKey}` },
          cache: "no-store",
          signal: AbortSignal.timeout(8_000),
        }
      );

      if (txnRes.ok) {
        const txnJson = (await txnRes.json().catch(() => ({}))) as {
          data?: {
            status?: string;
            payments?: Array<{ method_details?: { type?: string } }>;
          };
        };
        const txnStatus = txnJson.data?.status;
        if (txnStatus === "completed" || txnStatus === "paid") {
          const now = new Date();
          const nowIso = now.toISOString();
          const spec = getPlanCheckoutSpec(order.plan, order.billing_cycle);
          const expiresAt = new Date(
            now.getTime() + spec.durationDays * 24 * 60 * 60 * 1000
          ).toISOString();
          const methodType = txnJson.data?.payments?.[0]?.method_details?.type;
          const methodLabel = methodType
            ? `Paddle (${methodType.toUpperCase()})`
            : "Paddle (Global)";

          await Promise.all([
            supabase
              .from("payment_orders")
              .update({
                status: "DONE",
                method: methodLabel,
                approved_at: nowIso,
                expires_at: expiresAt,
                updated_at: nowIso,
              })
              .eq("id", order.id),
            supabase
              .from("profiles")
              .update({
                plan: order.plan,
                plan_billing_cycle: order.billing_cycle,
                plan_updated_at: nowIso,
              })
              .eq("id", user.id),
            supabase.auth.updateUser({
              data: { plan: order.plan, billing_cycle: order.billing_cycle },
            }),
          ]);

          await writeAuditLog(supabase, {
            category: "payment",
            level: "info",
            action: "payment.paddle_confirmed",
            actorId: user.id,
            actorEmail: user.email,
            targetId: order.order_id,
            summary: `글로벌 결제 승인 확인 (Paddle): ${order.order_name}`,
            metadata: { transactionId: order.payment_key, methodLabel },
          });

          return NextResponse.json(
            {
              status: "DONE",
              order: {
                orderId: order.order_id,
                orderName: order.order_name,
                plan: order.plan,
                billingCycle: order.billing_cycle,
                amount: order.amount,
                currency: order.currency,
                method: methodLabel,
                receiptUrl: order.receipt_url,
                approvedAt: nowIso,
                expiresAt,
              },
            },
            { headers: { "Cache-Control": "no-store, private" } }
          );
        }
      }
    } catch {
      // Return current DB status if Paddle API unreachable
    }
  }

  return NextResponse.json(
    {
      status: order.status,
      order: {
        orderId: order.order_id,
        orderName: order.order_name,
        plan: order.plan,
        billingCycle: order.billing_cycle,
        amount: order.amount,
        currency: order.currency,
        method: order.method,
        receiptUrl: order.receipt_url,
        approvedAt: order.approved_at,
        expiresAt: order.expires_at,
      },
    },
    { headers: { "Cache-Control": "no-store, private" } }
  );
}
