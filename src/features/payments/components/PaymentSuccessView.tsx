"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PlanBadge } from "@/components/common/PlanBadge";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getCurrentAuthUser } from "@/features/auth/services/authService";
import {
  formatOrderAmount,
  type PaidMembershipPlanId,
} from "@/features/payments/constants/plans";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";

interface ConfirmedOrder {
  orderId: string;
  orderName: string;
  plan: PaidMembershipPlanId;
  billingCycle: "monthly" | "yearly";
  amount: number;
  currency?: string;
  method: string | null;
  receiptUrl: string | null;
  approvedAt: string | null;
  expiresAt: string | null;
}

export function PaymentSuccessView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const { setUser } = useAuth();

  const provider = searchParams.get("provider");
  const paymentKey = searchParams.get("paymentKey");
  const orderId = searchParams.get("orderId");
  const amount = searchParams.get("amount");

  const isPaddleFlow = provider === "paddle" && Boolean(orderId);
  const hasValidParams = isPaddleFlow || Boolean(paymentKey && orderId && amount);

  const [state, setState] = useState<"confirming" | "success" | "error">(
    hasValidParams ? "confirming" : "error"
  );
  const [order, setOrder] = useState<ConfirmedOrder | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    hasValidParams
      ? null
      : isKo
        ? "결제 승인 파라미터가 누락되었습니다."
        : "Missing payment confirmation parameters."
  );

  const confirmedRef = useRef(false);

  useEffect(() => {
    if (!hasValidParams || confirmedRef.current) return;
    confirmedRef.current = true;

    async function confirmPaddleOrder() {
      try {
        for (let attempt = 0; attempt < 6; attempt += 1) {
          const res = await fetch(
            `/api/payments/paddle/status?orderId=${encodeURIComponent(orderId ?? "")}`,
            { cache: "no-store" }
          );
          const data = (await res.json().catch(() => ({}))) as {
            status?: string;
            order?: ConfirmedOrder;
            error?: string;
          };

          if (res.ok && data.order && data.status === "DONE") {
            setOrder(data.order);
            setState("success");
            const refreshedUser = await getCurrentAuthUser();
            if (refreshedUser) setUser(refreshedUser);
            router.refresh();
            return;
          }

          if (attempt < 5) {
            await new Promise((r) => window.setTimeout(r, 1500));
          } else if (res.ok && data.order) {
            setOrder(data.order);
            setState("success");
            router.refresh();
            return;
          }
        }
        setState("error");
        setErrorMessage(
          isKo
            ? "글로벌 결제 상태를 확인하지 못했습니다. 마이페이지 결제 내역을 확인해 주세요."
            : "Could not verify Paddle order yet. Please check My Paddock billing history."
        );
      } catch {
        setState("error");
        setErrorMessage(
          isKo
            ? "네트워크 오류로 결제 상태를 확인하지 못했습니다."
            : "Network error checking payment status."
        );
      }
    }

    async function confirmTossPayment() {
      try {
        const res = await fetch("/api/payments/toss/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentKey,
            orderId,
            amount: Number(amount),
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          order?: ConfirmedOrder;
          error?: string;
        };

        if (!res.ok || !data.order) {
          setState("error");
          setErrorMessage(
            data.error ||
              (isKo
                ? "토스페이먼츠 결제 승인 처리에 실패했습니다."
                : "Toss Payments confirmation failed.")
          );
          return;
        }

        setOrder(data.order);
        setState("success");

        const refreshedUser = await getCurrentAuthUser();
        if (refreshedUser) {
          setUser(refreshedUser);
        }
        router.refresh();
      } catch {
        setState("error");
        setErrorMessage(
          isKo
            ? "네트워크 오류로 결제 승인을 완료하지 못했습니다."
            : "Network error during payment confirmation."
        );
      }
    }

    if (isPaddleFlow) {
      void confirmPaddleOrder();
    } else {
      void confirmTossPayment();
    }
  }, [hasValidParams, isPaddleFlow, paymentKey, orderId, amount, isKo, setUser, router]);

  if (state === "confirming") {
    return (
      <div className="mx-auto max-w-lg py-12">
        <Card variant="red" className="p-8 text-center">
          <div className="font-mono text-xs font-bold tracking-[0.2em] text-f1-red uppercase">
            TOSS PAYMENTS · VERIFYING
          </div>
          <h1 className="mt-3 font-display text-2xl font-black text-f1-text">
            {isKo ? "결제 승인을 확인하고 있습니다..." : "Confirming your payment..."}
          </h1>
          <p className="mt-2 text-xs text-f1-text-secondary">
            {isKo
              ? "서버에서 주문 금액과 승인 상태를 안전하게 검증 중입니다. 잠시만 기다려 주세요."
              : "Securely verifying your payment with Toss Payments. Please do not close this page."}
          </p>
        </Card>
      </div>
    );
  }

  if (state === "error" || !order) {
    return (
      <div className="mx-auto max-w-lg py-12">
        <Card variant="red" className="p-8 text-center">
          <div className="font-mono text-xs font-bold tracking-[0.2em] text-f1-red uppercase">
            PAYMENT VERIFICATION FAILED
          </div>
          <h1 className="mt-2 font-display text-2xl font-black text-f1-text">
            {isKo ? "결제 승인에 실패했습니다" : "Payment Confirmation Failed"}
          </h1>
          <p className="mt-3 rounded-md border border-f1-red/40 bg-f1-red/10 px-4 py-3 text-xs font-semibold text-f1-red">
            {errorMessage}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link href={ROUTES.pricing}>
              <Button variant="primary" size="sm" className="w-full uppercase sm:w-auto">
                {isKo ? "멤버십 페이지로 돌아가기" : "Back to Membership"}
              </Button>
            </Link>
            <Link href={ROUTES.home}>
              <Button variant="secondary" size="sm" className="w-full uppercase sm:w-auto">
                {isKo ? "홈으로 이동" : "Go Home"}
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl py-8">
      <Card variant="red" className="p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-xl font-black text-white">
            ✓
          </div>
          <div className="mt-4 font-mono text-xs font-bold tracking-[0.22em] text-emerald-600 uppercase dark:text-emerald-400">
            {isPaddleFlow
              ? "PAYMENT APPROVED · PADDLE BILLING"
              : "PAYMENT APPROVED · TOSS PAYMENTS"}
          </div>
          <h1 className="mt-1 font-display text-2xl font-black text-f1-text sm:text-3xl">
            {isKo ? "멤버십 결제가 완료되었습니다!" : "Membership Activated!"}
          </h1>
          <p className="mt-2 text-xs text-f1-text-secondary">
            {isKo
              ? "프로필과 전 페이지에 멤버십 배지가 즉시 적용되었습니다."
              : "Your Paddock Pass membership badge is now active across the site."}
          </p>
        </div>

        <dl className="mt-6 space-y-2.5 rounded-lg border border-f1-border bg-f1-bg-alt p-4 text-xs">
          <div className="flex items-center justify-between gap-2 border-b border-f1-border pb-2">
            <dt className="text-f1-text-muted">{isKo ? "상품명" : "Plan"}</dt>
            <dd className="flex items-center gap-1.5 font-display font-bold text-f1-text">
              <span>{order.orderName}</span>
              <PlanBadge plan={order.plan} compact />
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-f1-border pb-2">
            <dt className="text-f1-text-muted">{isKo ? "결제 금액" : "Amount"}</dt>
            <dd className="font-mono text-sm font-black text-f1-red tabular-nums">
              {formatOrderAmount(order.amount, order.currency)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-f1-border pb-2">
            <dt className="text-f1-text-muted">{isKo ? "결제 수단" : "Method"}</dt>
            <dd className="font-mono font-semibold text-f1-text">
              {order.method ?? "카드"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-f1-border pb-2">
            <dt className="text-f1-text-muted">{isKo ? "주문 번호" : "Order ID"}</dt>
            <dd className="break-all font-mono text-[11px] text-f1-text-secondary">
              {order.orderId}
            </dd>
          </div>
          {order.expiresAt ? (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-f1-text-muted">
                {isKo ? "이용 기간 만료일" : "Valid Until"}
              </dt>
              <dd className="font-mono font-semibold text-f1-text">
                {order.expiresAt.slice(0, 10)}
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link href={ROUTES.profile} className="flex-1">
            <Button variant="primary" size="md" className="w-full uppercase">
              {isKo ? "마이페이지 · 결제 내역 보기" : "View My Paddock & Billing"}
            </Button>
          </Link>
          {order.receiptUrl ? (
            <a
              href={order.receiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt px-4 font-display text-xs font-bold tracking-wider text-f1-text uppercase transition-colors hover:border-f1-red hover:text-f1-red"
            >
              {isKo ? "영수증 보기 ↗" : "Receipt ↗"}
            </a>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
