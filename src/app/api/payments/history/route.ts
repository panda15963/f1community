import { NextResponse, type NextRequest } from "next/server";
import { hasSupabaseEnv } from "@/config/env";
import type { PaymentOrderRow } from "@/features/payments/constants/plans";
import { enforceRateLimit } from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "payment-history", 30, 60_000);
  if (rateLimited) return rateLimited;
  if (!hasSupabaseEnv()) {
    return NextResponse.json({ orders: [] });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("payment_orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    return NextResponse.json({ orders: [] });
  }

  const orders: PaymentOrderRow[] = (data ?? []).map((row) => ({
    id: row.id,
    orderId: row.order_id,
    userId: row.user_id,
    userEmail: row.user_email,
    userNickname: row.user_nickname,
    plan: row.plan,
    billingCycle: row.billing_cycle,
    orderName: row.order_name,
    amount: row.amount,
    currency: row.currency,
    status: row.status,
    paymentKey: row.payment_key,
    method: row.method,
    receiptUrl: row.receipt_url,
    cancelReason: row.cancel_reason,
    approvedAt: row.approved_at,
    canceledAt: row.canceled_at,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  }));

  return NextResponse.json(
    { orders },
    { headers: { "Cache-Control": "no-store, private" } }
  );
}
