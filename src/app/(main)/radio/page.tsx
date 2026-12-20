import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { RadioHub } from "@/features/radio/components/RadioHub";

export const metadata: Metadata = {
  title: "Radio",
  description:
    "Listen to real Formula 1 team radio via OpenF1 and live global & Korean FM internet radio stations.",
};

export default function RadioPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <RadioHub />
    </Suspense>
  );
}
