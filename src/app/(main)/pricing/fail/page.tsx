import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { PaymentFailView } from "@/features/payments/components/PaymentFailView";

export const metadata: Metadata = {
  title: "Payment Failed",
};

export default function PricingFailPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <PaymentFailView />
    </Suspense>
  );
}
