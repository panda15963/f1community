import { CURRENT_F1_SEASON } from "@/lib/constants/f1";
import type { Race } from "../types/race";

export async function getRacesBySeason(
  _season = CURRENT_F1_SEASON
): Promise<Race[]> {
  void _season;
  // TODO: Replace with Supabase query against `races` table
  return [];
}

export async function getRaceById(_id: string): Promise<Race | null> {
  void _id;
  // TODO: Replace with Supabase single-row query
  return null;
}
