import type { UserProfile } from "../types/user";

export async function getUserProfile(
  _userId: string
): Promise<UserProfile | null> {
  void _userId;
  // TODO: Replace with Supabase query against `profiles` table
  return null;
}
