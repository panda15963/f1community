import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { RaceSchedule } from "@/features/race/components/RaceSchedule";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";

export const metadata: Metadata = {
  title: "Schedule",
};

async function RacesContent() {
  const races = await getRacesBySeason(CURRENT_F1_SEASON);
  return <RaceSchedule races={races} />;
}

export default function RacesPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <RacesContent />
    </Suspense>
  );
}
