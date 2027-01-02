import { NextResponse, type NextRequest } from "next/server";
import type { SeasonRaceAccidentRecord } from "@/features/history/data/accidentMapCoords";
import { enforceRateLimit } from "@/lib/security/guards";

const JOLPICA_BASE = "https://api.jolpi.ca/ergast/f1";
const FIRST_SEASON = 1950;
const LAST_SEASON = 2026;

interface JolpicaRaceResultRow {
  laps?: string;
  status?: string;
  Driver?: {
    driverId?: string;
    givenName?: string;
    familyName?: string;
  };
  Constructor?: {
    name?: string;
  };
}

interface JolpicaRaceItem {
  season?: string;
  round?: string;
  raceName?: string;
  date?: string;
  Circuit?: {
    circuitId?: string;
    circuitName?: string;
    Location?: {
      lat?: string;
      long?: string;
      country?: string;
    };
  };
  Results?: JolpicaRaceResultRow[];
}

interface JolpicaStatusResultsResponse {
  MRData?: {
    RaceTable?: {
      Races?: JolpicaRaceItem[];
    };
  };
}

async function fetchStatusResults(
  season: number,
  statusId: number,
  timeoutMs = 5500
): Promise<JolpicaRaceItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(
      `${JOLPICA_BASE}/${season}/status/${statusId}/results.json?limit=100`,
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
        next: { revalidate: season < 2026 ? 86400 : 1800 },
      }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as JolpicaStatusResultsResponse;
    return json.MRData?.RaceTable?.Races ?? [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "f1-accidents", 40, 60_000);
  if (rateLimited) return rateLimited;

  const rawSeason = request.nextUrl.searchParams.get("season");
  const parsed = rawSeason ? Number.parseInt(rawSeason, 10) : NaN;
  if (!Number.isFinite(parsed) || parsed < FIRST_SEASON || parsed > LAST_SEASON) {
    return NextResponse.json(
      { error: "Invalid season parameter (expected 1950–2026)." },
      { status: 400 }
    );
  }

  // Ergast/Jolpica status codes:
  // 3 = Accident, 4 = Collision, 20 = Spun off, 130 = Collision damage (2011+)
  const statusIds = parsed >= 2011 ? [3, 4, 130] : [3, 4, 20];

  const settled = await Promise.allSettled(
    statusIds.map((statusId) => fetchStatusResults(parsed, statusId))
  );

  const dedup = new Map<string, SeasonRaceAccidentRecord>();
  let anySucceeded = false;

  for (const result of settled) {
    if (result.status !== "fulfilled") continue;
    if (result.value.length > 0) anySucceeded = true;

    for (const race of result.value) {
      const round = Number.parseInt(race.round ?? "0", 10) || 0;
      const lat = Number.parseFloat(race.Circuit?.Location?.lat ?? "");
      const lng = Number.parseFloat(race.Circuit?.Location?.long ?? "");
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      const circuitId = race.Circuit?.circuitId ?? "unknown";
      const circuitName = race.Circuit?.circuitName ?? race.raceName ?? "Circuit";
      const country = race.Circuit?.Location?.country ?? "";
      const raceName = race.raceName ?? `Round ${round}`;
      const date = race.date ?? `${parsed}-01-01`;

      for (const row of race.Results ?? []) {
        const driverName =
          `${row.Driver?.givenName ?? ""} ${row.Driver?.familyName ?? ""}`.trim() ||
          "Driver";
        const driverId = row.Driver?.driverId ?? driverName;
        const constructorName = row.Constructor?.name ?? "F1 Team";
        const lap = Number.parseInt(row.laps ?? "0", 10) || 0;
        const status = row.status ?? "Accident";

        const key = `${parsed}-r${round}-${driverId}`;
        if (!dedup.has(key)) {
          dedup.set(key, {
            id: key,
            season: parsed,
            round,
            raceName,
            date,
            circuitId,
            circuitName,
            country,
            lat,
            lng,
            driverName,
            constructorName,
            lap,
            status,
          });
        }
      }
    }
  }

  const records = Array.from(dedup.values()).sort(
    (a, b) => a.round - b.round || a.lap - b.lap || a.driverName.localeCompare(b.driverName)
  );

  return NextResponse.json(
    {
      season: parsed,
      source: anySucceeded ? "jolpica" : "empty",
      count: records.length,
      records,
    },
    {
      headers: {
        "Cache-Control":
          parsed < 2026
            ? "public, s-maxage=86400, stale-while-revalidate=604800"
            : "public, s-maxage=1800, stale-while-revalidate=3600",
      },
    }
  );
}
