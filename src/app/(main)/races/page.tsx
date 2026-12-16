import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { RaceSchedule } from "@/features/race/components/RaceSchedule";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { CURRENT_F1_SEASON, NEXT_F1_SEASON } from "@/lib/constants/f1";

export const metadata: Metadata = {
  title: "Schedule",
};

async function RacesContent() {
  const [nextSeasonRaces, archiveRaces] = await Promise.all([
    getRacesBySeason(NEXT_F1_SEASON),
    getRacesBySeason(CURRENT_F1_SEASON),
  ]);
  return (
    <RaceSchedule
      upcomingSeasonRaces={nextSeasonRaces}
      archiveSeasonRaces={archiveRaces}
    />
  );
}

export default function RacesPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <RacesContent />
    </Suspense>
  );
}
