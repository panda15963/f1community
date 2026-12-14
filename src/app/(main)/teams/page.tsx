import type { Metadata } from "next";
import { TeamList } from "@/features/team/components/TeamList";
import { getTeams } from "@/features/team/services/teamService";

export const metadata: Metadata = {
  title: "Teams",
};

export default async function TeamsPage() {
  const teams = await getTeams();

  return <TeamList teams={teams} />;
}
