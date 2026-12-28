import type { Metadata } from "next";
import { F1ArcadeView } from "@/features/arcade/components/F1ArcadeView";

export const metadata: Metadata = {
  title: "F1 Arcade — Lights Out Reaction Test & Master Quiz | F1 Community",
  description:
    "Test your F1 Lights Out start reflexes in milliseconds and challenge the 20-question FIA rules, history, circuit, and technical quiz.",
};

export default function ArcadePage() {
  return <F1ArcadeView />;
}
