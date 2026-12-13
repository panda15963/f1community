import type { Team } from "../types/team";

export async function getTeams(): Promise<Team[]> {
  // TODO: Replace with Supabase query against `teams` table
  return [];
}

export async function getTeamById(_id: string): Promise<Team | null> {
  void _id;
  // TODO: Replace with Supabase single-row query
  return null;
}
