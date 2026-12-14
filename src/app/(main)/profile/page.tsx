import type { Metadata } from "next";
import { getTeams } from "@/features/team/services/teamService";
import { ProfileView } from "@/features/user/components/ProfileView";

export const metadata: Metadata = {
  title: "My Paddock",
};

export default async function ProfilePage() {
  const teams = await getTeams();

  return <ProfileView teams={teams} />;
}
