"use client";

import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PlanBadge } from "@/components/common/PlanBadge";
import {
  formatKrw,
  formatOrderAmount,
  formatUsdCents,
  type PaymentOrderRow,
} from "@/features/payments/constants/plans";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

interface AdminPaymentsTabProps {
  payments: PaymentOrderRow[];
  cancelingOrderId: string | null;
  onCancelPaymentOrder: (order: PaymentOrderRow) => Promise<void>;
}

function formatShortDate(iso: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return date.toISOString().slice(0, 10);
}

function isPaddleOrder(order: PaymentOrderRow): boolean {
  return (
    (order.currency ?? "KRW").toUpperCase() !== "KRW" ||
    order.orderId.startsWith("f1pd_") ||
    (order.paymentKey?.startsWith("txn_") ?? false)
  );
}

export function AdminPaymentsTab({
  payments,
  cancelingOrderId,
  onCancelPaymentOrder,
}: AdminPaymentsTabProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const completedPayments = payments.filter((p) => p.status === "DONE");
  const totalRevenueKrw = completedPayments
    .filter((p) => (p.currency ?? "KRW").toUpperCase() === "KRW")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalRevenueUsdCents = completedPayments
    .filter((p) => (p.currency ?? "KRW").toUpperCase() === "USD")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card variant="bracket" className="p-4">
          <p className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
            {isKo ? "총 승인 매출 (KRW · USD)" : "Total Revenue (KRW · USD)"}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-black text-f1-text tabular-nums">
            {formatKrw(totalRevenueKrw)}
          </p>
          <p className="mt-1 font-mono text-xs font-bold text-f1-text-secondary tabular-nums">
            USD (Paddle): {formatUsdCents(totalRevenueUsdCents)}
          </p>
        </Card>
        <Card variant="bracket" className="p-4">
          <p className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
            {isKo ? "승인 완료 건수" : "Completed Orders"}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-black text-emerald-600 tabular-nums dark:text-emerald-400">
            {completedPayments.length}
          </p>
        </Card>
        <Card variant="bracket" className="p-4">
          <p className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
            {isKo ? "취소 / 환불 건수" : "Canceled / Refunded"}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-black text-f1-red tabular-nums">
            {payments.filter((p) => p.status === "CANCELED").length}
          </p>
        </Card>
      </div>

      <Card variant="default" className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-f1-border px-4 py-3 sm:px-5">
          <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
            {isKo
              ? "결제 주문 내역 (Toss · Paddle)"
              : "Payment Order History (Toss · Paddle)"}
          </h2>
          <span className="font-mono text-xs text-f1-text-muted">
            {payments.length}
          </span>
        </div>

        {payments.length === 0 ? (
          <div className="p-8 text-center text-xs text-f1-text-muted">
            {isKo
              ? "아직 기록된 결제 주문이 없습니다."
              : "No payment orders recorded yet."}
          </div>
        ) : (
          <>
            <div className="divide-y divide-f1-border md:hidden">
              {payments.map((order) => (
                <div key={order.id} className="space-y-2.5 p-4 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-display font-bold text-f1-text">
                          {order.userNickname}
                        </span>
                        <PlanBadge plan={order.plan} compact />
                        <span className="rounded border border-f1-border bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-0.5 break-all font-mono text-[10px] text-f1-text-muted">
                        {order.orderName} · {order.orderId}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-black text-f1-text tabular-nums">
                      {formatOrderAmount(order.amount, order.currency)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-f1-text-muted">
                      {formatShortDate(order.approvedAt ?? order.createdAt)}
                      {order.method ? ` · ${order.method}` : ""}
                    </span>
                    <div className="flex items-center gap-2">
                      {order.receiptUrl ? (
                        <a
                          href={order.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-red"
                        >
                          {isKo ? "영수증 ↗" : "Receipt ↗"}
                        </a>
                      ) : null}
                      {order.status === "DONE" ? (
                        isPaddleOrder(order) ? (
                          <span className="rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-semibold text-f1-text-muted">
                            {isKo ? "Paddle 대시보드 환불" : "Refund in Paddle"}
                          </span>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={cancelingOrderId === order.orderId}
                            className="text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                            onClick={() => void onCancelPaymentOrder(order)}
                          >
                            {cancelingOrderId === order.orderId
                              ? isKo
                                ? "취소 중..."
                                : "Refunding..."
                              : isKo
                                ? "환불 취소"
                                : "Refund"}
                          </Button>
                        )
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="border-b border-f1-border bg-f1-bg-alt font-mono text-[10px] tracking-wider text-f1-text-muted uppercase">
                  <tr>
                    <th className="px-4 py-2.5">{isKo ? "회원" : "Member"}</th>
                    <th className="px-4 py-2.5">
                      {isKo ? "상품 / 주문번호" : "Order"}
                    </th>
                    <th className="px-4 py-2.5">{isKo ? "수단" : "Method"}</th>
                    <th className="px-4 py-2.5">{isKo ? "상태" : "Status"}</th>
                    <th className="px-4 py-2.5 text-right">
                      {isKo ? "금액" : "Amount"}
                    </th>
                    <th className="px-4 py-2.5 text-right">
                      {isKo ? "관리" : "Actions"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-f1-border">
                  {payments.map((order) => (
                    <tr key={order.id} className="hover:bg-f1-bg-alt/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-bold text-f1-text">
                            {order.userNickname}
                          </span>
                          <PlanBadge plan={order.plan} compact />
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-f1-text-muted">
                          {order.userEmail}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-display font-semibold text-f1-text">
                          {order.orderName}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-f1-text-muted">
                          {order.orderId} ·{" "}
                          {formatShortDate(order.approvedAt ?? order.createdAt)}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-f1-text-secondary">
                        {order.method ?? "-"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                            order.status === "DONE"
                              ? "border-emerald-500/50 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                              : order.status === "CANCELED"
                                ? "border-amber-500/50 bg-amber-500/12 text-amber-700 dark:text-amber-300"
                                : "border-f1-border bg-f1-bg-alt text-f1-text-muted"
                          )}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-black text-f1-text tabular-nums">
                        {formatOrderAmount(order.amount, order.currency)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {order.receiptUrl ? (
                            <a
                              href={order.receiptUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-red"
                            >
                              {isKo ? "영수증 ↗" : "Receipt ↗"}
                            </a>
                          ) : null}
                          {order.status === "DONE" ? (
                            isPaddleOrder(order) ? (
                              <span className="rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-semibold text-f1-text-muted">
                                {isKo
                                  ? "Paddle 대시보드 환불"
                                  : "Refund in Paddle"}
                              </span>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={cancelingOrderId === order.orderId}
                                className="text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                                onClick={() => void onCancelPaymentOrder(order)}
                              >
                                {cancelingOrderId === order.orderId
                                  ? isKo
                                    ? "취소 중..."
                                    : "Refunding..."
                                  : isKo
                                    ? "환불 취소"
                                    : "Refund"}
                              </Button>
                            )
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
