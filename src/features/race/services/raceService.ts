import { CURRENT_F1_SEASON, NEXT_F1_SEASON } from "@/lib/constants/f1";
import { SEED_RACES } from "@/lib/data/f1SeedData";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";
import type { Race } from "../types/race";

type RaceRow = Database["public"]["Tables"]["races"]["Row"];

function mapRaceRow(row: RaceRow): Race {
  // 2026 season has concluded; ensure legacy rows reflect completed status
  const normalizedStatus =
    row.season <= CURRENT_F1_SEASON && row.status !== "completed"
      ? "completed"
      : row.status;

  return {
    id: row.id,
    season: row.season,
    round: row.round,
    name: row.name,
    circuitId: row.circuit_id,
    circuitName: row.circuit_name,
    country: row.country,
    raceDate: row.race_date,
    status: normalizedStatus,
  };
}

export async function getRacesBySeason(
  season = NEXT_F1_SEASON
): Promise<Race[]> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("races")
      .select("*")
      .eq("season", season)
      .order("round", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map(mapRaceRow);
    }
  }

  return SEED_RACES.filter((race) => race.season === season);
}

export async function getRaceById(id: string): Promise<Race | null> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("races")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return mapRaceRow(data);
    }
  }

  return SEED_RACES.find((race) => race.id === id) ?? null;
}
