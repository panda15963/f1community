import { hasSupabaseEnv } from "@/config/env";
import type { RaceStatus } from "@/features/race/types/race";
import { SEED_DRIVERS, SEED_POSTS, SEED_RACES, SEED_TEAMS } from "@/lib/data/f1SeedData";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { ActionResult } from "@/types/common";

export interface AdminDashboardStats {
  totalUsers: number;
  totalPosts: number;
  totalRaces: number;
  totalDrivers: number;
  totalTeams: number;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const [profiles, posts, races, drivers, teams] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("posts").select("*", { count: "exact", head: true }),
      supabase.from("races").select("*", { count: "exact", head: true }),
      supabase.from("drivers").select("*", { count: "exact", head: true }),
      supabase.from("teams").select("*", { count: "exact", head: true }),
    ]);

    if (!posts.error) {
      return {
        totalUsers: profiles.count ?? 0,
        totalPosts: posts.count ?? SEED_POSTS.length,
        totalRaces: races.count ?? SEED_RACES.length,
        totalDrivers: drivers.count ?? SEED_DRIVERS.length,
        totalTeams: teams.count ?? SEED_TEAMS.length,
      };
    }
  }

  return {
    totalUsers: 1284,
    totalPosts: SEED_POSTS.length,
    totalRaces: SEED_RACES.length,
    totalDrivers: SEED_DRIVERS.length,
    totalTeams: SEED_TEAMS.length,
  };
}

export async function togglePostPin(
  postId: string,
  nextPinned: boolean
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase
    .from("posts")
    .update({ is_pinned: nextPinned })
    .eq("id", postId);

  if (error) return { error: error.message };
  return {};
}

export async function adminDeletePost(postId: string): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase.from("posts").delete().eq("id", postId);
  if (error) return { error: error.message };
  return {};
}

export async function updateRaceStatus(
  raceId: string,
  status: RaceStatus
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase
    .from("races")
    .update({ status })
    .eq("id", raceId);
  if (error) return { error: error.message };
  return {};
}

export async function updateDriverPoints(
  driverId: string,
  points: number
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase
    .from("drivers")
    .update({ points })
    .eq("id", driverId);
  if (error) return { error: error.message };
  return {};
}
