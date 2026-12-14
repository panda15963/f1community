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
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("teams")
      .select("*")
      .order("points", { ascending: false });

    if (!error && data && data.length > 0) {
      return data.map(mapTeamRow);
    }
  }

  return [...SEED_TEAMS].sort((a, b) => b.points - a.points);
}

export async function getTeamById(id: string): Promise<Team | null> {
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

  return SEED_TEAMS.find((team) => team.id === id) ?? null;
}
