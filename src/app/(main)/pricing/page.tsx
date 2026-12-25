import type { Metadata } from "next";
import { hasPaddleServerEnv } from "@/config/env";
import { PricingView } from "@/features/pricing/components/PricingView";

export const metadata: Metadata = {
  title: "Membership & Pricing",
  description:
    "Explore F1 Community Paddock Pass membership tiers — Grandstand, Pit Wall Pro, and Paddock Club VIP.",
};

export default function PricingPage() {
  return <PricingView paddleReady={hasPaddleServerEnv()} />;
}
