import { getPosts } from "@/features/community/services/postService";
import { getDrivers } from "@/features/driver/services/driverService";
import { HomeHubView } from "@/features/home/components/HomeHubView";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { getTeams } from "@/features/team/services/teamService";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";

export default async function HomePage() {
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
