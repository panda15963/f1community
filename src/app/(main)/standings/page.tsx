import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { StandingsHubView } from "@/features/standings/components/StandingsHubView";
import { getSeasonStandings } from "@/features/standings/services/standingsService";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";

export const metadata: Metadata = {
  title: "Standings & Results",
};

async function StandingsContent() {
  const initialBundle = await getSeasonStandings(CURRENT_F1_SEASON);
  return <StandingsHubView initialBundle={initialBundle} />;
}

export default function StandingsPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <StandingsContent />
    </Suspense>
  );
}
