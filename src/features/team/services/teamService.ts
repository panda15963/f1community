import { getLive2026StandingsSnapshot } from "@/features/standings/services/liveStandingsSync";
import { SEED_TEAMS } from "@/lib/data/f1SeedData";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";
import type { Team } from "../types/team";

type TeamRow = Database["public"]["Tables"]["teams"]["Row"];

function mapTeamRow(row: TeamRow): Team {
  return {
    id: row.id,
    name: row.name,
    fullName: row.full_name,
    base: row.base,
    teamPrincipal: row.team_principal,
    powerUnit: row.power_unit,
    colorHex: row.color_hex,
    points: row.points,
  };
}

export async function getTeams(): Promise<Team[]> {
  const [baseTeams, liveSnapshot] = await Promise.all([
    (async () => {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("teams")
          .select("*")
          .order("points", { ascending: false });

        if (!error && data && data.length > 0) {
          const fromDb = data.map(mapTeamRow);
          const existingIds = new Set(fromDb.map((t) => t.id));
          const missingFromSeed = SEED_TEAMS.filter(
            (t) => !existingIds.has(t.id)
          );
          return [...fromDb, ...missingFromSeed];
        }
      }
      return [...SEED_TEAMS];
    })(),
    getLive2026StandingsSnapshot(),
  ]);

  if (!liveSnapshot.available) {
    return baseTeams.sort((a, b) => b.points - a.points);
  }

  return baseTeams
    .map((team) => ({
      ...team,
      points: liveSnapshot.teamPointsById[team.id] ?? 0,
    }))
    .sort((a, b) => {
      const rankA = liveSnapshot.teamRankById[a.id] ?? 999;
      const rankB = liveSnapshot.teamRankById[b.id] ?? 999;
      if (rankA !== rankB) return rankA - rankB;
      if (b.points !== a.points) return b.points - a.points;
      return a.name.localeCompare(b.name);
    });
}

export async function getTeamById(id: string): Promise<Team | null> {
  const [team, liveSnapshot] = await Promise.all([
    (async () => {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("teams")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (!error && data) {
          return mapTeamRow(data);
        }
      }
      return SEED_TEAMS.find((item) => item.id === id) ?? null;
    })(),
    getLive2026StandingsSnapshot(),
  ]);

  if (!team) return null;
  if (!liveSnapshot.available) return team;
  return {
    ...team,
    points: liveSnapshot.teamPointsById[team.id] ?? 0,
  };
}
