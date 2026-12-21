import type { Metadata } from "next";
import { RegulationsHubView } from "@/features/regulations/components/RegulationsHubView";

export const metadata: Metadata = {
  title: "F1 Regulations (1950–2026)",
  description:
    "Complete FIA Formula 1 rulebook archive (1950–2026): 2026 reset, flags, penalties, race weekend rules, tyre & PU limits, ATR sliding scale, and banned tech.",
};

export default function RegulationsPage() {
  return <RegulationsHubView />;
}
