import { cacheLife } from "next/cache";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";

const JOLPICA_BASE = "https://api.jolpi.ca/ergast/f1";

export interface Live2026StandingsSnapshot {
  available: boolean;
  round: number | null;
  driverPointsByCode: Record<string, number>;
  driverRankByCode: Record<string, number>;
  driverWinsByCode: Record<string, number>;
  teamPointsById: Record<string, number>;
  teamRankById: Record<string, number>;
  teamWinsById: Record<string, number>;
}

const EMPTY_SNAPSHOT: Live2026StandingsSnapshot = {
  available: false,
  round: null,
  driverPointsByCode: {},
  driverRankByCode: {},
  driverWinsByCode: {},
  teamPointsById: {},
  teamRankById: {},
  teamWinsById: {},
};

const FAMILY_TO_CODE: Record<string, string> = {
  norris: "NOR",
  piastri: "PIA",
  leclerc: "LEC",
  hamilton: "HAM",
  verstappen: "VER",
  hadjar: "HAD",
  russell: "RUS",
  antonelli: "ANT",
  alonso: "ALO",
  stroll: "STR",
  sainz: "SAI",
  albon: "ALB",
  gasly: "GAS",
  colapinto: "COL",
  lawson: "LAW",
  lindblad: "LIN",
  ocon: "OCO",
  bearman: "BEA",
  hulkenberg: "HUL",
  "hülkenberg": "HUL",
  bortoleto: "BOR",
  perez: "PER",
  "pérez": "PER",
  bottas: "BOT",
};

export function resolveLocalTeamIdFromJolpica(
  constructorId: string,
  name?: string
): string | undefined {
  const id = constructorId.trim().toLowerCase().replace(/_/g, "-");
  const lowerName = (name ?? "").trim().toLowerCase();

  if (id === "mclaren" || lowerName.includes("mclaren")) return "mclaren";
  if (id === "ferrari" || lowerName.includes("ferrari")) return "ferrari";
  if (
    id === "rb" ||
    id === "vcarb" ||
    id === "racing-bulls" ||
    id === "alphatauri" ||
    lowerName.includes("racing bulls") ||
    lowerName.includes("rb f1")
  ) {
    return "racing-bulls";
  }
  if (id === "red-bull" || lowerName.includes("red bull")) return "red-bull";
  if (id === "mercedes" || lowerName.includes("mercedes")) return "mercedes";
  if (id === "aston-martin" || lowerName.includes("aston")) {
    return "aston-martin";
  }
  if (id === "williams" || lowerName.includes("williams")) return "williams";
  if (id === "alpine" || lowerName.includes("alpine")) return "alpine";
  if (id === "haas" || lowerName.includes("haas")) return "haas";
  if (
    id === "audi" ||
    id === "sauber" ||
    id === "kick-sauber" ||
    lowerName.includes("audi") ||
    lowerName.includes("sauber")
  ) {
    return "audi";
  }
  if (id === "cadillac" || lowerName.includes("cadillac")) return "cadillac";

  return undefined;
}

interface JolpicaDriverResponse {
  MRData?: {
    StandingsTable?: {
      StandingsLists?: Array<{
        round?: string;
        DriverStandings?: Array<{
          position?: string;
          points?: string;
          wins?: string;
          Driver?: {
            code?: string;
            familyName?: string;
          };
        }>;
      }>;
    };
  };
}

interface JolpicaConstructorResponse {
  MRData?: {
    StandingsTable?: {
      StandingsLists?: Array<{
        round?: string;
        ConstructorStandings?: Array<{
          position?: string;
          points?: string;
          wins?: string;
          Constructor?: {
            constructorId?: string;
            name?: string;
          };
        }>;
      }>;
    };
  };
}

async function fetchJsonWithTimeout<T>(url: string): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function getLive2026StandingsSnapshot(): Promise<Live2026StandingsSnapshot> {
  "use cache";
  cacheLife("hours");

  const [wdcJson, wccJson] = await Promise.all([
    fetchJsonWithTimeout<JolpicaDriverResponse>(
      `${JOLPICA_BASE}/${CURRENT_F1_SEASON}/driverStandings.json`
    ),
    fetchJsonWithTimeout<JolpicaConstructorResponse>(
      `${JOLPICA_BASE}/${CURRENT_F1_SEASON}/constructorStandings.json`
    ),
  ]);

  const driverList = wdcJson?.MRData?.StandingsTable?.StandingsLists?.[0];
  const constructorList = wccJson?.MRData?.StandingsTable?.StandingsLists?.[0];

  const rawDrivers = driverList?.DriverStandings ?? [];
  const rawConstructors = constructorList?.ConstructorStandings ?? [];

  if (rawDrivers.length === 0 && rawConstructors.length === 0) {
    return EMPTY_SNAPSHOT;
  }

  const driverPointsByCode: Record<string, number> = {};
  const driverRankByCode: Record<string, number> = {};
  const driverWinsByCode: Record<string, number> = {};

  rawDrivers.forEach((item, idx) => {
    const familyKey = (item.Driver?.familyName ?? "").trim().toLowerCase();
    const code = (
      item.Driver?.code?.trim().toUpperCase() ||
      FAMILY_TO_CODE[familyKey] ||
      ""
    ).toUpperCase();
    if (!code) return;

    const pts = Number(item.points);
    const pos = Number(item.position);
    const wins = Number(item.wins);

    driverPointsByCode[code] = Number.isFinite(pts) ? pts : 0;
    driverRankByCode[code] = Number.isFinite(pos) && pos > 0 ? pos : idx + 1;
    driverWinsByCode[code] = Number.isFinite(wins) ? wins : 0;
  });

  const teamPointsById: Record<string, number> = {};
  const teamRankById: Record<string, number> = {};
  const teamWinsById: Record<string, number> = {};

  rawConstructors.forEach((item, idx) => {
    const localId = resolveLocalTeamIdFromJolpica(
      item.Constructor?.constructorId ?? "",
      item.Constructor?.name
    );
    if (!localId) return;

    const pts = Number(item.points);
    const pos = Number(item.position);
    const wins = Number(item.wins);

    teamPointsById[localId] = Number.isFinite(pts) ? pts : 0;
    teamRankById[localId] = Number.isFinite(pos) && pos > 0 ? pos : idx + 1;
    teamWinsById[localId] = Number.isFinite(wins) ? wins : 0;
  });

  const roundNum = Number(driverList?.round ?? constructorList?.round);

  return {
    available: true,
    round: Number.isFinite(roundNum) && roundNum > 0 ? roundNum : null,
    driverPointsByCode,
    driverRankByCode,
    driverWinsByCode,
    teamPointsById,
    teamRankById,
    teamWinsById,
  };
}
