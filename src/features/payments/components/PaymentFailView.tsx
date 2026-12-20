"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";

export function PaymentFailView() {
  const searchParams = useSearchParams();
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const code = searchParams.get("code") ?? "PAYMENT_CANCELED";
  const message =
    searchParams.get("message") ??
    (isKo
      ? "결제가 취소되었거나 완료되지 않았습니다."
      : "Payment was canceled or could not be completed.");

  return (
    <div className="mx-auto max-w-lg py-12">
      <Card variant="red" className="p-8 text-center">
        <div className="font-mono text-xs font-bold tracking-[0.2em] text-f1-red uppercase">
          TOSS PAYMENTS · {code}
        </div>
        <h1 className="mt-2 font-display text-2xl font-black text-f1-text">
          {isKo ? "결제가 완료되지 않았습니다" : "Payment Not Completed"}
        </h1>
        <p className="mt-3 rounded-md border border-f1-border bg-f1-bg-alt px-4 py-3 text-xs leading-relaxed text-f1-text-secondary">
          {message}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link href={ROUTES.pricing}>
            <Button variant="primary" size="sm" className="w-full uppercase sm:w-auto">
              {isKo ? "다시 결제 시도하기" : "Try Again"}
            </Button>
          </Link>
          <Link href={ROUTES.home}>
            <Button variant="secondary" size="sm" className="w-full uppercase sm:w-auto">
              {isKo ? "홈으로 돌아가기" : "Back to Home"}
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
