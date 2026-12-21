import { CURRENT_F1_SEASON, NEXT_F1_SEASON } from "@/lib/constants/f1";
import { SEED_RACES } from "@/lib/data/f1SeedData";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";
import {
  FIRST_F1_CALENDAR_SEASON,
  FULL_2026_CALENDAR_RACES,
} from "../data/f1CalendarArchive";
import { getSeasonCalendarBundle } from "./raceArchiveService";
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
  if (season < CURRENT_F1_SEASON && season >= FIRST_F1_CALENDAR_SEASON) {
    const bundle = await getSeasonCalendarBundle(season);
    return bundle.races;
  }

  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("races")
      .select("*")
      .eq("season", season)
      .order("round", { ascending: true });

    if (!error && data && data.length > 0) {
      // If 2026 DB has only partial seed rows, prefer full 24-round official 2026 calendar
      if (season === CURRENT_F1_SEASON && data.length < FULL_2026_CALENDAR_RACES.length) {
        return FULL_2026_CALENDAR_RACES;
      }
      return data.map(mapRaceRow);
    }
  }

  return SEED_RACES.filter((race) => race.season === season);
}

export async function getRaceById(id: string): Promise<Race | null> {
  // Support historical archive race IDs (e.g., hist-1950-r01)
  const histMatch = /^hist-(\d{4})-r(\d{1,2})$/.exec(id);
  if (histMatch) {
    const year = Number(histMatch[1]);
    const round = Number(histMatch[2]);
    if (year >= FIRST_F1_CALENDAR_SEASON && year <= NEXT_F1_SEASON) {
      const bundle = await getSeasonCalendarBundle(year);
      return bundle.races.find((r) => r.round === round) ?? null;
    }
  }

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
