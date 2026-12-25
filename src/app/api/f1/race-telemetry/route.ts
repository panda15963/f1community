import { NextResponse, type NextRequest } from "next/server";
import { getCircuitTrackSpec } from "@/features/circuit/constants/trackPaths";
import { enforceRateLimit } from "@/lib/security/guards";

const OPENF1_BASE = "https://api.openf1.org/v1";

export interface DriverStintItem {
  stintNumber: number;
  compound: "SOFT" | "MEDIUM" | "HARD" | "INTERMEDIATE" | "WET" | "UNKNOWN";
  lapStart: number;
  lapEnd: number;
}

export interface DriverTelemetrySummary {
  driverNumber: number;
  code: string;
  name: string;
  teamColor: string;
  stints: DriverStintItem[];
  laps: Array<{ lap: number; duration: number }>;
  bestLap: number | null;
}

export interface RaceWeatherSummary {
  airTemp: number;
  trackTemp: number;
  humidity: number;
  rainfall: boolean;
}

export interface RaceControlEvent {
  lapNumber: number | null;
  category: string;
  flag: string | null;
  message: string;
  date: string;
}

export interface RaceTelemetryResponse {
  circuitId: string;
  source: "openf1" | "unavailable";
  sessionYear?: number;
  sessionName?: string;
  totalLaps?: number;
  weather?: RaceWeatherSummary | null;
  drivers?: DriverTelemetrySummary[];
  raceControl?: RaceControlEvent[];
  reason?: string;
}

async function fetchOpenF1<T>(path: string, timeoutMs = 8000): Promise<T | null> {
  try {
    const res = await fetch(`${OPENF1_BASE}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function normalizeCompound(raw: unknown): DriverStintItem["compound"] {
  const s = String(raw ?? "").toUpperCase();
  if (
    s === "SOFT" ||
    s === "MEDIUM" ||
    s === "HARD" ||
    s === "INTERMEDIATE" ||
    s === "WET"
  ) {
    return s;
  }
  return "UNKNOWN";
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(
    request,
    "f1-race-telemetry",
    30,
    60_000
  );
  if (rateLimited) return rateLimited;

  const circuitId = (request.nextUrl.searchParams.get("circuitId") ?? "")
    .trim()
    .toLowerCase();
  if (!circuitId || !/^[a-z0-9-]+$/.test(circuitId)) {
    return NextResponse.json(
      { circuitId, source: "unavailable", reason: "Invalid circuitId" },
      { status: 400 }
    );
  }

  const spec = getCircuitTrackSpec(circuitId);
  const queryTerm = encodeURIComponent(spec.openf1Location);

  let sessions = await fetchOpenF1<
    Array<{ session_key?: number; year?: number; session_name?: string }>
  >(`/sessions?circuit_short_name=${queryTerm}&session_name=Race`);

  if (!sessions || sessions.length === 0) {
    sessions = await fetchOpenF1<
      Array<{ session_key?: number; year?: number; session_name?: string }>
    >(`/sessions?location=${queryTerm}&session_name=Race`);
  }

  const latestSession = (sessions ?? [])
    .filter((s): s is { session_key: number; year?: number; session_name?: string } =>
      typeof s.session_key === "number"
    )
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))[0];

  if (!latestSession) {
    const payload: RaceTelemetryResponse = {
      circuitId,
      source: "unavailable",
      reason: "No OpenF1 race session recorded for this circuit yet.",
    };
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=3600" },
    });
  }

  const key = latestSession.session_key;

  const [rawDrivers, rawStints, rawLaps, rawWeather, rawRaceControl] =
    await Promise.all([
      fetchOpenF1<
        Array<{
          driver_number?: number;
          name_acronym?: string;
          full_name?: string;
          team_colour?: string;
        }>
      >(`/drivers?session_key=${key}`),
      fetchOpenF1<
        Array<{
          driver_number?: number;
          stint_number?: number;
          compound?: string;
          lap_start?: number;
          lap_end?: number;
        }>
      >(`/stints?session_key=${key}`),
      fetchOpenF1<
        Array<{
          driver_number?: number;
          lap_number?: number;
          lap_duration?: number | null;
        }>
      >(`/laps?session_key=${key}`),
      fetchOpenF1<
        Array<{
          air_temperature?: number;
          track_temperature?: number;
          humidity?: number;
          rainfall?: number;
        }>
      >(`/weather?session_key=${key}`),
      fetchOpenF1<
        Array<{
          lap_number?: number | null;
          category?: string;
          flag?: string | null;
          message?: string;
          date?: string;
        }>
      >(`/race_control?session_key=${key}`),
    ]);

  const driverMeta = new Map<
    number,
    { code: string; name: string; teamColor: string }
  >();
  for (const d of rawDrivers ?? []) {
    if (typeof d.driver_number !== "number") continue;
    const hex = d.team_colour ? `#${d.team_colour.replace(/^#/, "")}` : "#E10600";
    driverMeta.set(d.driver_number, {
      code: d.name_acronym || `#${d.driver_number}`,
      name: d.full_name || d.name_acronym || `Driver #${d.driver_number}`,
      teamColor: hex,
    });
  }

  const stintsByDriver = new Map<number, DriverStintItem[]>();
  let totalLaps = 0;
  for (const s of rawStints ?? []) {
    if (
      typeof s.driver_number !== "number" ||
      typeof s.lap_start !== "number" ||
      typeof s.lap_end !== "number"
    ) {
      continue;
    }
    if (s.lap_end > totalLaps) totalLaps = s.lap_end;
    const list = stintsByDriver.get(s.driver_number) ?? [];
    list.push({
      stintNumber: s.stint_number ?? list.length + 1,
      compound: normalizeCompound(s.compound),
      lapStart: s.lap_start,
      lapEnd: s.lap_end,
    });
    stintsByDriver.set(s.driver_number, list);
  }

  const lapsByDriver = new Map<number, Array<{ lap: number; duration: number }>>();
  for (const l of rawLaps ?? []) {
    if (
      typeof l.driver_number !== "number" ||
      typeof l.lap_number !== "number" ||
      typeof l.lap_duration !== "number" ||
      l.lap_duration < 45 ||
      l.lap_duration > 240
    ) {
      continue;
    }
    if (l.lap_number > totalLaps) totalLaps = l.lap_number;
    const list = lapsByDriver.get(l.driver_number) ?? [];
    list.push({ lap: l.lap_number, duration: Number(l.lap_duration.toFixed(3)) });
    lapsByDriver.set(l.driver_number, list);
  }

  const allDriverNums = Array.from(
    new Set([...stintsByDriver.keys(), ...lapsByDriver.keys()])
  );

  const drivers: DriverTelemetrySummary[] = allDriverNums
    .map((num) => {
      const meta = driverMeta.get(num) ?? {
        code: `#${num}`,
        name: `Driver #${num}`,
        teamColor: "#E10600",
      };
      const stints = (stintsByDriver.get(num) ?? []).sort(
        (a, b) => a.lapStart - b.lapStart
      );
      const laps = (lapsByDriver.get(num) ?? []).sort((a, b) => a.lap - b.lap);
      const bestLap =
        laps.length > 0
          ? Math.min(...laps.map((item) => item.duration))
          : null;
      return {
        driverNumber: num,
        code: meta.code,
        name: meta.name,
        teamColor: meta.teamColor,
        stints,
        laps,
        bestLap,
      };
    })
    .sort((a, b) => {
      const aLaps = a.laps.length;
      const bLaps = b.laps.length;
      if (bLaps !== aLaps) return bLaps - aLaps;
      return (a.bestLap ?? 999) - (b.bestLap ?? 999);
    })
    .slice(0, 14);

  // Weather summary (mid-race snapshot or average)
  let weather: RaceWeatherSummary | null = null;
  if (rawWeather && rawWeather.length > 0) {
    const sample = rawWeather[Math.floor(rawWeather.length / 2)] ?? rawWeather[0];
    const hadRain = rawWeather.some((w) => (w.rainfall ?? 0) > 0);
    weather = {
      airTemp: Math.round((sample.air_temperature ?? 24) * 10) / 10,
      trackTemp: Math.round((sample.track_temperature ?? 34) * 10) / 10,
      humidity: Math.round(sample.humidity ?? 50),
      rainfall: hadRain,
    };
  }

  // Highlight important FIA Race Control messages
  const raceControl: RaceControlEvent[] = (rawRaceControl ?? [])
    .filter((ev) => {
      const msg = (ev.message ?? "").toUpperCase();
      const cat = (ev.category ?? "").toUpperCase();
      return (
        Boolean(ev.flag) ||
        cat.includes("SAFETYCAR") ||
        msg.includes("SAFETY CAR") ||
        msg.includes("RED FLAG") ||
        msg.includes("YELLOW") ||
        msg.includes("DRS") ||
        msg.includes("PENALTY") ||
        msg.includes("CHEQUERED")
      );
    })
    .slice(0, 20)
    .map((ev) => ({
      lapNumber: typeof ev.lap_number === "number" ? ev.lap_number : null,
      category: ev.category ?? "Control",
      flag: ev.flag ?? null,
      message: ev.message ?? "",
      date: ev.date ?? "",
    }));

  const payload: RaceTelemetryResponse = {
    circuitId,
    source: "openf1",
    sessionYear: latestSession.year,
    sessionName: latestSession.session_name ?? "Race",
    totalLaps: totalLaps || 58,
    weather,
    drivers,
    raceControl,
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
