"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/common/Card";
import { PlanBadge } from "@/components/common/PlanBadge";
import {
  formatOrderAmount,
  type PaymentOrderRow,
} from "@/features/payments/constants/plans";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

function formatOrderDate(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export function BillingHistoryCard() {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const [orders, setOrders] = useState<PaymentOrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      try {
        const res = await fetch("/api/payments/history", {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { orders?: PaymentOrderRow[] };
        if (!controller.signal.aborted && Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      } catch {
        // Ignore abort / network errors
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadOrders();
    return () => controller.abort();
  }, []);

  const statusMeta = (status: PaymentOrderRow["status"]) => {
    if (status === "DONE") {
      return {
        label: isKo ? "결제완료" : "PAID",
        cls: "border-emerald-500/50 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
      };
    }
    if (status === "CANCELED") {
      return {
        label: isKo ? "취소/환불" : "REFUNDED",
        cls: "border-amber-500/50 bg-amber-500/12 text-amber-700 dark:text-amber-300",
      };
    }
    if (status === "FAILED") {
      return {
        label: isKo ? "실패" : "FAILED",
        cls: "border-f1-red/50 bg-f1-red/12 text-f1-red",
      };
    }
    return {
      label: isKo ? "대기" : "PENDING",
      cls: "border-f1-border bg-f1-bg-alt text-f1-text-muted",
    };
  };

  return (
    <Card variant="default" className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border pb-3">
        <div>
          <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
            {isKo ? "결제 내역 · 영수증" : "Billing & Payment History"}
          </h2>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {isKo
              ? "토스페이먼츠 멤버십 결제 이력 및 이용 만료일을 확인합니다."
              : "View your Toss Payments receipts and membership validity dates."}
          </p>
        </div>
        <Link
          href={ROUTES.pricing}
          className="font-display text-xs font-bold text-f1-red uppercase hover:underline"
        >
          {isKo ? "플랜 관리 →" : "Manage Plan →"}
        </Link>
      </div>

      {loading ? (
        <div className="py-6 text-center font-mono text-xs text-f1-text-muted">
          {isKo ? "결제 내역을 불러오는 중..." : "Loading billing history..."}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-6 text-center text-xs text-f1-text-muted">
          {isKo
            ? "아직 결제 내역이 없습니다."
            : "No payment records found yet."}
        </div>
      ) : (
        <div className="mt-3 divide-y divide-f1-border">
          {orders.map((order) => {
            const meta = statusMeta(order.status);
            return (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-2.5 py-3 text-xs sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate font-display font-bold text-f1-text">
                      {order.orderName}
                    </span>
                    <PlanBadge plan={order.plan} compact />
                    <span
                      className={cn(
                        "rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase",
                        meta.cls
                      )}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-f1-text-muted">
                    <span>{formatOrderDate(order.approvedAt ?? order.createdAt)}</span>
                    {order.method ? <span>· {order.method}</span> : null}
                    {order.expiresAt && order.status === "DONE" ? (
                      <span>
                        · {isKo ? "만료" : "Valid until"}{" "}
                        {formatOrderDate(order.expiresAt)}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <span className="font-mono text-sm font-black text-f1-text tabular-nums">
                    {formatOrderAmount(order.amount, order.currency)}
                  </span>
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
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
