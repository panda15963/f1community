import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { getPosts } from "@/features/community/services/postService";
import { getDrivers } from "@/features/driver/services/driverService";
import { HomeHubView } from "@/features/home/components/HomeHubView";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { getTeams } from "@/features/team/services/teamService";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";

async function HomeContent() {
  const [drivers, teams, posts, races] = await Promise.all([
    getDrivers(),
    getTeams(),
    getPosts(),
    getRacesBySeason(CURRENT_F1_SEASON),
  ]);

  return (
    <HomeHubView drivers={drivers} teams={teams} posts={posts} races={races} />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
