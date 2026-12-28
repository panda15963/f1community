import type { Metadata } from "next";
import { LiveTimingHubView } from "@/features/live/components/LiveTimingHubView";

export const metadata: Metadata = {
  title: "Live Race Timing & Watch Party | F1 Community",
  description:
    "Formula 1 second-screen live timing tower, tyre stints, sector splits, Race Control flags, and realtime Watch Party paddock chat.",
};

export default function LivePage() {
  return <LiveTimingHubView />;
}
