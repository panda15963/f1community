import { CURRENT_F1_SEASON, NEXT_F1_SEASON } from "@/lib/constants/f1";
import { SEED_RACES } from "@/lib/data/f1SeedData";
import {
  FIRST_F1_CALENDAR_SEASON,
  FULL_2026_CALENDAR_RACES,
  getCalendarSummaryByYear,
  LAST_F1_CALENDAR_SEASON,
} from "../data/f1CalendarArchive";
import type { Race } from "../types/race";

const JOLPICA_BASE = "https://api.jolpi.ca/ergast/f1";

export type SeasonCalendarSource = "local" | "jolpica" | "archive";

export interface SeasonCalendarBundle {
  season: number;
  source: SeasonCalendarSource;
  races: Race[];
}

interface JolpicaScheduleResponse {
  MRData?: {
    RaceTable?: {
      Races?: Array<{
        season?: string;
        round?: string;
        raceName?: string;
        date?: string;
        Circuit?: {
          circuitId?: string;
          circuitName?: string;
          Location?: {
            locality?: string;
            country?: string;
          };
        };
      }>;
    };
  };
}

const JOLPICA_CIRCUIT_TO_LOCAL: Record<string, string> = {
  albert_park: "albert-park",
  bahrain: "bahrain",
  jeddah: "jeddah",
  suzuka: "suzuka",
  shanghai: "shanghai",
  miami: "miami",
  villeneuve: "montreal",
  monaco: "monaco",
  catalunya: "barcelona",
  red_bull_ring: "spielberg",
  silverstone: "silverstone",
  spa: "spa",
  hungaroring: "hungaroring",
  zandvoort: "zandvoort",
  monza: "monza",
  baku: "baku",
  marina_bay: "singapore",
  americas: "cota",
  rodriguez: "mexico-city",
  interlagos: "interlagos",
  vegas: "las-vegas",
  losail: "lusail",
  yas_marina: "yas-marina",
  portimao: "portimao",
  istanbul: "istanbul",
  imola: "imola",
};

function mapJolpicaCircuitId(rawId?: string): string {
  if (!rawId) return "silverstone";
  const key = rawId.toLowerCase();
  return JOLPICA_CIRCUIT_TO_LOCAL[key] ?? key.replace(/_/g, "-");
}

async function fetchJolpicaSchedule(
  season: number,
  timeoutMs = 4500
): Promise<Race[] | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${JOLPICA_BASE}/${season}.json?limit=40`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      next: { revalidate: season < CURRENT_F1_SEASON ? 86400 : 3600 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as JolpicaScheduleResponse;
    const rawRaces = json.MRData?.RaceTable?.Races ?? [];
    if (rawRaces.length === 0) return null;

    const local2026ByRound =
      season === CURRENT_F1_SEASON
        ? new Map(FULL_2026_CALENDAR_RACES.map((r) => [r.round, r]))
        : null;

    return rawRaces.map((item, idx) => {
      const round = Number(item.round) || idx + 1;
      const existing2026 = local2026ByRound?.get(round);
      return {
        id:
          existing2026?.id ??
          `hist-${season}-r${String(round).padStart(2, "0")}`,
        season,
        round,
        name: item.raceName ?? `Round ${round}`,
        circuitId: mapJolpicaCircuitId(item.Circuit?.circuitId),
        circuitName: item.Circuit?.circuitName ?? "—",
        country: item.Circuit?.Location?.country ?? "—",
        raceDate: item.date ?? `${season}-06-01`,
        status: season <= CURRENT_F1_SEASON ? "completed" : "upcoming",
      };
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function buildFallbackArchiveRaces(season: number): Race[] {
  const summary = getCalendarSummaryByYear(season);
  if (!summary) return [];

  const opener: Race = {
    id: `hist-${season}-r01`,
    season,
    round: 1,
    name: summary.openerGpEn.replace(/\bGP\b/i, "Grand Prix"),
    circuitId: "silverstone",
    circuitName: summary.openerGpEn,
    country: summary.openerGpEn.replace(/\s*GP.*$/i, ""),
    raceDate: summary.openerDate,
    status: season <= CURRENT_F1_SEASON ? "completed" : "upcoming",
  };

  if (summary.rounds <= 1 || summary.finaleDate === summary.openerDate) {
    return [opener];
  }

  const finale: Race = {
    id: `hist-${season}-r${String(summary.rounds).padStart(2, "0")}`,
    season,
    round: summary.rounds,
    name: summary.finaleGpEn.replace(/\bGP\b/i, "Grand Prix"),
    circuitId: "monza",
    circuitName: summary.finaleGpEn,
    country: summary.finaleGpEn.replace(/\s*GP.*$/i, ""),
    raceDate: summary.finaleDate,
    status: season <= CURRENT_F1_SEASON ? "completed" : "upcoming",
  };

  return [opener, finale];
}

export async function getSeasonCalendarBundle(
  season: number = NEXT_F1_SEASON
): Promise<SeasonCalendarBundle> {
  const safeSeason = Math.max(
    FIRST_F1_CALENDAR_SEASON,
    Math.min(LAST_F1_CALENDAR_SEASON, Math.trunc(season))
  );

  // 2027 next season: always use verified official 24-round local calendar
  if (safeSeason === NEXT_F1_SEASON) {
    return {
      season: NEXT_F1_SEASON,
      source: "local",
      races: SEED_RACES.filter((r) => r.season === NEXT_F1_SEASON),
    };
  }

  // 2026 current season: prefer full 24-round local dataset (keeps IDs aligned with circuits/results)
  if (safeSeason === CURRENT_F1_SEASON) {
    return {
      season: CURRENT_F1_SEASON,
      source: "local",
      races: FULL_2026_CALENDAR_RACES,
    };
  }

  // 1950–2025 historical seasons: live Jolpica Ergast F1 schedule with graceful archive fallback
  const liveRaces = await fetchJolpicaSchedule(safeSeason);
  if (liveRaces && liveRaces.length > 0) {
    return {
      season: safeSeason,
      source: "jolpica",
      races: liveRaces,
    };
  }

  return {
    season: safeSeason,
    source: "archive",
    races: buildFallbackArchiveRaces(safeSeason),
  };
}
