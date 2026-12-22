import type { Metadata } from "next";
import { F1GuideView } from "@/features/guide/components/F1GuideView";

export const metadata: Metadata = {
  title: "F1 Basics & Fan Guide",
  description:
    "Formula 1 beginner's guide: how Grand Prix weekends & qualifying work, Pirelli tyres, pit strategy, car anatomy, 2026 tech, and essential F1 glossary.",
};

export default function GuidePage() {
  return <F1GuideView />;
}
