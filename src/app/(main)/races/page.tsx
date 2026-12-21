import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { RaceSchedule } from "@/features/race/components/RaceSchedule";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { CURRENT_F1_SEASON, NEXT_F1_SEASON } from "@/lib/constants/f1";

export const metadata: Metadata = {
  title: "F1 Calendar & Schedule (1950–2027)",
  description:
    "Explore every Formula 1 season calendar from the inaugural 1950 World Championship to the upcoming 2027 24-round schedule.",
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
