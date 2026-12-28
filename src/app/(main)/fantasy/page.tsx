import type { Metadata } from "next";
import { F1FantasyView } from "@/features/fantasy/components/F1FantasyView";

export const metadata: Metadata = {
  title: "F1 Fantasy League ($100M Team Builder) | F1 Community",
  description:
    "Build your 2026 Formula 1 Fantasy roster with 5 drivers and 2 constructors under the $100M salary cap, set your 2x Turbo Driver, and compete in the community league.",
};

export default function FantasyPage() {
  return <F1FantasyView />;
}
