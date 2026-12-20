import type { BillingCycle } from "@/features/auth/types/auth";

export type PaidMembershipPlanId = "pro" | "vip";
export type PaymentOrderStatus = "READY" | "DONE" | "CANCELED" | "FAILED";

export interface PaymentOrderRow {
  id: string;
  orderId: string;
  userId: string;
  userEmail: string;
  userNickname: string;
  plan: PaidMembershipPlanId;
  billingCycle: BillingCycle;
  orderName: string;
  amount: number;
  currency: string;
  status: PaymentOrderStatus;
  paymentKey: string | null;
  method: string | null;
  receiptUrl: string | null;
  cancelReason: string | null;
  approvedAt: string | null;
  canceledAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

/**
 * Authoritative server-side KRW checkout pricing table.
 * Monthly prices match PricingView.tsx; yearly bills 12 months upfront at discounted rate.
 */
const CHECKOUT_PRICING: Record<
  PaidMembershipPlanId,
  Record<
    BillingCycle,
    {
      amount: number;
      monthlyEquivalent: number;
      orderNameKo: string;
      orderNameEn: string;
      durationDays: number;
    }
  >
> = {
  pro: {
    monthly: {
      amount: 5900,
      monthlyEquivalent: 5900,
      orderNameKo: "F1 Community 피트월 프로 (월간)",
      orderNameEn: "F1 Community Pit Wall Pro (Monthly)",
      durationDays: 30,
    },
    yearly: {
      amount: 56400,
      monthlyEquivalent: 4700,
      orderNameKo: "F1 Community 피트월 프로 (연간 12개월)",
      orderNameEn: "F1 Community Pit Wall Pro (Yearly)",
      durationDays: 365,
    },
  },
  vip: {
    monthly: {
      amount: 11900,
      monthlyEquivalent: 11900,
      orderNameKo: "F1 Community 패독 클럽 VIP (월간)",
      orderNameEn: "F1 Community Paddock Club VIP (Monthly)",
      durationDays: 30,
    },
    yearly: {
      amount: 114000,
      monthlyEquivalent: 9500,
      orderNameKo: "F1 Community 패독 클럽 VIP (연간 12개월)",
      orderNameEn: "F1 Community Paddock Club VIP (Yearly)",
      durationDays: 365,
    },
  },
};

export function isPaidPlan(value: unknown): value is PaidMembershipPlanId {
  return value === "pro" || value === "vip";
}

export function isBillingCycle(value: unknown): value is BillingCycle {
  return value === "monthly" || value === "yearly";
}

export function getPlanCheckoutSpec(
  plan: PaidMembershipPlanId,
  billingCycle: BillingCycle
) {
  return CHECKOUT_PRICING[plan][billingCycle];
}

export function formatKrw(amount: number): string {
  return `₩${Math.max(0, Math.round(amount)).toLocaleString("ko-KR")}`;
}
