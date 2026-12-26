import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { PaddockLoungeView } from "@/features/social/components/PaddockLoungeView";

export const metadata: Metadata = {
  title: "Paddock Lounge",
};

export default function LoungePage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <PaddockLoungeView />
    </Suspense>
  );
}
