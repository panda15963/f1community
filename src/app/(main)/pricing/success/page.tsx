import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { PaymentSuccessView } from "@/features/payments/components/PaymentSuccessView";

export const metadata: Metadata = {
  title: "Payment Confirmation",
};

export default function PricingSuccessPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <PaymentSuccessView />
    </Suspense>
  );
}
