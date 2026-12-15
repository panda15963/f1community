import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { TeamList } from "@/features/team/components/TeamList";
import { getTeams } from "@/features/team/services/teamService";

export const metadata: Metadata = {
  title: "Teams",
};

async function TeamsContent() {
  const teams = await getTeams();
  return <TeamList teams={teams} />;
}

export default function TeamsPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <TeamsContent />
    </Suspense>
  );
}
