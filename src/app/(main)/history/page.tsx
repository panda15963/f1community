import type { Metadata } from "next";
import { F1HistoryView } from "@/features/history/components/F1HistoryView";

export const metadata: Metadata = {
  title: "F1 History, Accidents & Automobile Heritage",
  description:
    "Explore Formula 1 history (1906–2026), a complete archive of F1 accidents, memorial roll & safety breakthroughs, and 257 years of automobile history with F1-to-road tech transfer.",
};

export default function HistoryPage() {
  return <F1HistoryView />;
}
