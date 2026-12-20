import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { getPredictionLeaderboard } from "@/features/predictions/services/predictionService";
import { getTeams } from "@/features/team/services/teamService";
import { ProfileView } from "@/features/user/components/ProfileView";

export const metadata: Metadata = {
  title: "My Paddock",
};

async function ProfileContent() {
  const [teams, leaderboard] = await Promise.all([
    getTeams(),
    getPredictionLeaderboard(),
  ]);
  return <ProfileView teams={teams} leaderboard={leaderboard} />;
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}
