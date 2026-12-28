import { getDrivers } from "@/features/driver/services/driverService";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { getTeams } from "@/features/team/services/teamService";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";
import {
  OFFICIAL_2026_DRIVER_NUMBERS_BY_CODE,
  SEED_DRIVERS,
  TEAM_COLOR_MAP,
} from "@/lib/data/f1SeedData";
import { resolveLocalTeamIdFromJolpica } from "./liveStandingsSync";
import { getHistoryByYear } from "../data/f1HistoricalArchive";
import {
  FIRST_F1_SEASON,
  type ConstructorStandingRow,
  type DriverStandingRow,
  type RaceWinnerRow,
  type SeasonStandingsBundle,
} from "../types/standings";

const JOLPICA_BASE = "https://api.jolpi.ca/ergast/f1";

const HISTORICAL_TEAM_COLORS: Record<string, string> = {
  ...TEAM_COLOR_MAP,
  red_bull: "#3671C6",
  "red-bull": "#3671C6",
  ferrari: "#E8002D",
  mclaren: "#FF8000",
  mercedes: "#27F4D2",
  aston_martin: "#229971",
  "aston-martin": "#229971",
  alpine: "#FF87BC",
  williams: "#1868DB",
  rb: "#6692FF",
  alphatauri: "#5E8FAA",
  toro_rosso: "#469BFF",
  "racing-bulls": "#6692FF",
  haas: "#B6BABD",
  sauber: "#52E252",
  alfa: "#C92D4B",
  audi: "#F50537",
  cadillac: "#C9A44C",
  racing_point: "#F596C8",
  renault: "#FFF500",
  force_india: "#F596C8",
};

const SEED_2026_RACE_WINNERS: Array<{
  round: number;
  winnerName: string;
  winnerCode: string;
  teamId: string;
  teamName: string;
  laps: string;
  time: string;
}> = [
  { round: 1, winnerName: "Lando Norris", winnerCode: "NOR", teamId: "mclaren", teamName: "McLaren", laps: "58", time: "1:22:14.802" },
  { round: 2, winnerName: "Oscar Piastri", winnerCode: "PIA", teamId: "mclaren", teamName: "McLaren", laps: "56", time: "1:31:08.419" },
  { round: 3, winnerName: "Max Verstappen", winnerCode: "VER", teamId: "red-bull", teamName: "Red Bull Racing", laps: "53", time: "1:28:42.190" },
  { round: 4, winnerName: "Oscar Piastri", winnerCode: "PIA", teamId: "mclaren", teamName: "McLaren", laps: "57", time: "1:33:19.205" },
  { round: 5, winnerName: "Lando Norris", winnerCode: "NOR", teamId: "mclaren", teamName: "McLaren", laps: "50", time: "1:21:44.510" },
  { round: 6, winnerName: "Oscar Piastri", winnerCode: "PIA", teamId: "mclaren", teamName: "McLaren", laps: "57", time: "1:29:52.771" },
  { round: 7, winnerName: "George Russell", winnerCode: "RUS", teamId: "mercedes", teamName: "Mercedes", laps: "70", time: "1:34:12.603" },
  { round: 8, winnerName: "Charles Leclerc", winnerCode: "LEC", teamId: "ferrari", teamName: "Ferrari", laps: "78", time: "1:44:11.615" },
  { round: 9, winnerName: "Lando Norris", winnerCode: "NOR", teamId: "mclaren", teamName: "McLaren", laps: "66", time: "1:28:35.918" },
  { round: 10, winnerName: "Max Verstappen", winnerCode: "VER", teamId: "red-bull", teamName: "Red Bull Racing", laps: "71", time: "1:23:49.334" },
  { round: 11, winnerName: "Lewis Hamilton", winnerCode: "HAM", teamId: "ferrari", teamName: "Ferrari", laps: "52", time: "1:25:38.904" },
  { round: 12, winnerName: "Oscar Piastri", winnerCode: "PIA", teamId: "mclaren", teamName: "McLaren", laps: "44", time: "1:20:51.448" },
  { round: 13, winnerName: "Lando Norris", winnerCode: "NOR", teamId: "mclaren", teamName: "McLaren", laps: "70", time: "1:36:18.225" },
  { round: 14, winnerName: "Max Verstappen", winnerCode: "VER", teamId: "red-bull", teamName: "Red Bull Racing", laps: "72", time: "1:30:27.492" },
  { round: 15, winnerName: "Charles Leclerc", winnerCode: "LEC", teamId: "ferrari", teamName: "Ferrari", laps: "53", time: "1:15:19.277" },
  { round: 16, winnerName: "Charles Leclerc", winnerCode: "LEC", teamId: "ferrari", teamName: "Ferrari", laps: "55", time: "1:32:04.881" },
  { round: 17, winnerName: "Oscar Piastri", winnerCode: "PIA", teamId: "mclaren", teamName: "McLaren", laps: "51", time: "1:33:41.612" },
  { round: 18, winnerName: "Lando Norris", winnerCode: "NOR", teamId: "mclaren", teamName: "McLaren", laps: "62", time: "1:41:56.340" },
  { round: 19, winnerName: "Charles Leclerc", winnerCode: "LEC", teamId: "ferrari", teamName: "Ferrari", laps: "56", time: "1:35:09.118" },
  { round: 20, winnerName: "Lewis Hamilton", winnerCode: "HAM", teamId: "ferrari", teamName: "Ferrari", laps: "71", time: "1:38:22.405" },
  { round: 21, winnerName: "Max Verstappen", winnerCode: "VER", teamId: "red-bull", teamName: "Red Bull Racing", laps: "71", time: "1:36:08.532" },
  { round: 22, winnerName: "George Russell", winnerCode: "RUS", teamId: "mercedes", teamName: "Mercedes", laps: "50", time: "1:22:05.961" },
  { round: 23, winnerName: "Lando Norris", winnerCode: "NOR", teamId: "mclaren", teamName: "McLaren", laps: "57", time: "1:29:44.112" },
  { round: 24, winnerName: "Lando Norris", winnerCode: "NOR", teamId: "mclaren", teamName: "McLaren", laps: "58", time: "1:26:33.291" },
];

function resolveTeamColor(constructorId: string, teamName?: string): string {
  const key = constructorId.toLowerCase();
  if (HISTORICAL_TEAM_COLORS[key]) return HISTORICAL_TEAM_COLORS[key];
  const lowerName = (teamName ?? "").toLowerCase();
  if (lowerName.includes("ferrari")) return "#E8002D";
  if (lowerName.includes("mclaren")) return "#FF8000";
  if (lowerName.includes("red bull")) return "#3671C6";
  if (lowerName.includes("mercedes")) return "#27F4D2";
  if (lowerName.includes("aston")) return "#229971";
  if (lowerName.includes("williams")) return "#1868DB";
  if (lowerName.includes("alpine")) return "#FF87BC";
  if (lowerName.includes("haas")) return "#B6BABD";
  if (lowerName.includes("audi")) return "#F50537";
  if (lowerName.includes("cadillac")) return "#C9A44C";
  if (lowerName.includes("sauber") || lowerName.includes("kick")) return "#52E252";
  if (lowerName.includes("rb") || lowerName.includes("alpha")) return "#6692FF";
  return "#E10600";
}

function matchLocalDriverId(code: string, familyName: string): string | undefined {
  const upperCode = code.toUpperCase();
  const byCode = SEED_DRIVERS.find((d) => d.code.toUpperCase() === upperCode);
  if (byCode) return byCode.id;
  const lowerFamily = familyName.toLowerCase();
  return SEED_DRIVERS.find((d) => d.name.toLowerCase().includes(lowerFamily))?.id;
}

function matchLocalTeamId(constructorId: string, name: string): string | undefined {
  return resolveLocalTeamIdFromJolpica(constructorId, name);
}

async function fetchJolpicaJson<T>(path: string, timeoutMs = 4500): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${JOLPICA_BASE}${path}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface JolpicaDriverStandingsResponse {
  MRData?: {
    StandingsTable?: {
      StandingsLists?: Array<{
        DriverStandings?: Array<{
          position?: string;
          points?: string;
          wins?: string;
          Driver?: {
            driverId?: string;
            permanentNumber?: string;
            code?: string;
            givenName?: string;
            familyName?: string;
            nationality?: string;
          };
          Constructors?: Array<{
            constructorId?: string;
            name?: string;
          }>;
        }>;
      }>;
    };
  };
}

interface JolpicaConstructorStandingsResponse {
  MRData?: {
    StandingsTable?: {
      StandingsLists?: Array<{
        ConstructorStandings?: Array<{
          position?: string;
          points?: string;
          wins?: string;
          Constructor?: {
            constructorId?: string;
            name?: string;
            nationality?: string;
          };
        }>;
      }>;
    };
  };
}

interface JolpicaResultsResponse {
  MRData?: {
    RaceTable?: {
      Races?: Array<{
        round?: string;
        raceName?: string;
        date?: string;
        Circuit?: {
          circuitName?: string;
          Location?: {
            country?: string;
          };
        };
        Results?: Array<{
          laps?: string;
          Time?: { time?: string };
          Driver?: {
            givenName?: string;
            familyName?: string;
            code?: string;
          };
          Constructor?: {
            constructorId?: string;
            name?: string;
          };
        }>;
      }>;
    };
  };
}

async function buildLocal2026Bundle(): Promise<SeasonStandingsBundle> {
  const [drivers, teams, races] = await Promise.all([
    getDrivers(),
    getTeams(),
    getRacesBySeason(CURRENT_F1_SEASON),
  ]);

  const winCountByDriverCode = new Map<string, number>();
  const winCountByTeamId = new Map<string, number>();
  for (const w of SEED_2026_RACE_WINNERS) {
    winCountByDriverCode.set(
      w.winnerCode,
      (winCountByDriverCode.get(w.winnerCode) ?? 0) + 1
    );
    winCountByTeamId.set(w.teamId, (winCountByTeamId.get(w.teamId) ?? 0) + 1);
  }

  const driverRows: DriverStandingRow[] = drivers.map((d, idx) => ({
    position: idx + 1,
    driverId: d.id,
    localDriverId: d.id,
    code: d.code,
    number: String(d.number),
    name: d.name,
    nationality: d.nationality,
    teamId: d.teamId,
    localTeamId: d.teamId,
    teamName: d.teamName,
    teamColor: TEAM_COLOR_MAP[d.teamId] ?? "#E10600",
    points: d.points,
    wins: winCountByDriverCode.get(d.code) ?? 0,
  }));

  const constructorRows: ConstructorStandingRow[] = teams.map((t, idx) => ({
    position: idx + 1,
    teamId: t.id,
    localTeamId: t.id,
    name: t.name,
    nationality: t.powerUnit,
    teamColor: t.colorHex,
    points: t.points,
    wins: winCountByTeamId.get(t.id) ?? 0,
  }));

  const raceResults: RaceWinnerRow[] = races
    .flatMap((race) => {
      const matched = SEED_2026_RACE_WINNERS.find((w) => w.round === race.round);
      if (!matched) return [];
      return [
        {
          round: race.round,
          raceName: race.name,
          circuitName: race.circuitName,
          country: race.country,
          date: race.raceDate,
          winnerName: matched.winnerName,
          winnerCode: matched.winnerCode,
          teamName: matched.teamName,
          teamColor: TEAM_COLOR_MAP[matched.teamId] ?? "#E10600",
          laps: matched.laps,
          time: matched.time,
        },
      ];
    });

  return {
    season: CURRENT_F1_SEASON,
    source: "local",
    drivers: driverRows,
    constructors: constructorRows,
    raceResults,
  };
}

function buildHistoricalArchiveBundle(season: number): SeasonStandingsBundle {
  const summary = getHistoryByYear(season);
  if (!summary) {
    return {
      season,
      source: "archive",
      drivers: [],
      constructors: [],
      raceResults: [],
    };
  }

  const lastName =
    summary.wdcDriver.trim().split(/\s+/).pop() ?? summary.wdcDriver;
  const code = lastName.slice(0, 3).toUpperCase();

  const drivers: DriverStandingRow[] = [
    {
      position: 1,
      driverId: `${season}-${lastName.toLowerCase()}`,
      localDriverId: matchLocalDriverId(code, lastName),
      code,
      number: "1",
      name: summary.wdcDriver,
      nationality: summary.wdcNationality,
      teamId: summary.wdcTeam.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      localTeamId: matchLocalTeamId(summary.wdcTeam, summary.wdcTeam),
      teamName: summary.wdcTeam,
      teamColor: summary.wdcTeamColor,
      points: summary.wdcPoints,
      wins: summary.wdcWins,
    },
  ];

  const constructors: ConstructorStandingRow[] = summary.wccTeam
    ? [
        {
          position: 1,
          teamId: summary.wccTeam.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          localTeamId: matchLocalTeamId(summary.wccTeam, summary.wccTeam),
          name: summary.wccTeam,
          nationality: "—",
          teamColor: summary.wccTeamColor ?? "#E10600",
          points: summary.wccPoints ?? 0,
          wins: summary.wdcWins,
        },
      ]
    : [];

  return {
    season,
    source: "archive",
    drivers,
    constructors,
    raceResults: [],
  };
}

export async function getSeasonStandings(
  season: number = CURRENT_F1_SEASON
): Promise<SeasonStandingsBundle> {
  const safeSeason = Math.max(
    FIRST_F1_SEASON,
    Math.min(CURRENT_F1_SEASON, Math.trunc(season))
  );

  const [wdcJson, wccJson, winnersJson] = await Promise.all([
    fetchJolpicaJson<JolpicaDriverStandingsResponse>(
      `/${safeSeason}/driverStandings.json`
    ),
    fetchJolpicaJson<JolpicaConstructorStandingsResponse>(
      `/${safeSeason}/constructorStandings.json`
    ),
    fetchJolpicaJson<JolpicaResultsResponse>(`/${safeSeason}/results/1.json?limit=30`),
  ]);

  const rawDrivers =
    wdcJson?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings ?? [];
  const rawConstructors =
    wccJson?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings ??
    [];
  const rawRaces = winnersJson?.MRData?.RaceTable?.Races ?? [];

  if (rawDrivers.length > 0 || rawConstructors.length > 0) {
    const drivers: DriverStandingRow[] = rawDrivers.map((item, idx) => {
      const ctor = item.Constructors?.[item.Constructors.length - 1];
      const ctorId = ctor?.constructorId ?? "unknown";
      const ctorName = ctor?.name ?? "—";
      const given = item.Driver?.givenName ?? "";
      const family = item.Driver?.familyName ?? "";
      const code =
        item.Driver?.code || family.slice(0, 3).toUpperCase() || "DRV";
      const official2026Num =
        safeSeason === CURRENT_F1_SEASON
          ? OFFICIAL_2026_DRIVER_NUMBERS_BY_CODE[code.toUpperCase()]
          : undefined;
      return {
        position: Number(item.position) || idx + 1,
        driverId: item.Driver?.driverId ?? `driver-${idx}`,
        localDriverId: matchLocalDriverId(code, family),
        code,
        number:
          official2026Num !== undefined
            ? String(official2026Num)
            : (item.Driver?.permanentNumber ?? "—"),
        name: `${given} ${family}`.trim() || "Unknown Driver",
        nationality: item.Driver?.nationality ?? "—",
        teamId: ctorId,
        localTeamId: matchLocalTeamId(ctorId, ctorName),
        teamName: ctorName,
        teamColor: resolveTeamColor(ctorId, ctorName),
        points: Number(item.points) || 0,
        wins: Number(item.wins) || 0,
      };
    });

    const constructors: ConstructorStandingRow[] = rawConstructors.map(
      (item, idx) => {
        const ctorId = item.Constructor?.constructorId ?? `team-${idx}`;
        const ctorName = item.Constructor?.name ?? "Unknown Team";
        return {
          position: Number(item.position) || idx + 1,
          teamId: ctorId,
          localTeamId: matchLocalTeamId(ctorId, ctorName),
          name: ctorName,
          nationality: item.Constructor?.nationality ?? "—",
          teamColor: resolveTeamColor(ctorId, ctorName),
          points: Number(item.points) || 0,
          wins: Number(item.wins) || 0,
        };
      }
    );

    const raceResults: RaceWinnerRow[] = rawRaces.map((race, idx) => {
      const winner = race.Results?.[0];
      const ctorId = winner?.Constructor?.constructorId ?? "";
      const ctorName = winner?.Constructor?.name ?? "—";
      const given = winner?.Driver?.givenName ?? "";
      const family = winner?.Driver?.familyName ?? "";
      return {
        round: Number(race.round) || idx + 1,
        raceName: race.raceName ?? `Round ${idx + 1}`,
        circuitName: race.Circuit?.circuitName ?? "—",
        country: race.Circuit?.Location?.country ?? "—",
        date: race.date ?? "",
        winnerName: `${given} ${family}`.trim() || "—",
        winnerCode:
          winner?.Driver?.code || family.slice(0, 3).toUpperCase() || "---",
        teamName: ctorName,
        teamColor: resolveTeamColor(ctorId, ctorName),
        laps: winner?.laps ?? "—",
        time: winner?.Time?.time ?? "—",
      };
    });

    return {
      season: safeSeason,
      source: "jolpica",
      drivers,
      constructors,
      raceResults,
    };
  }

  // Fallback: 2026 uses full local 22-driver/11-team dataset; 1950–2025 uses official historical champion archive
  if (safeSeason === CURRENT_F1_SEASON) {
    return buildLocal2026Bundle();
  }
  return buildHistoricalArchiveBundle(safeSeason);
}
