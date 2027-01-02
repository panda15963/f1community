import { NextResponse, type NextRequest } from "next/server";
import { SEED_DRIVERS, TEAM_COLOR_MAP } from "@/lib/data/f1SeedData";
import { enforceRateLimit } from "@/lib/security/guards";

export interface LiveTimingRow {
  position: number;
  driverNumber: number;
  code: string;
  name: string;
  teamId: string;
  teamName: string;
  teamColor: string;
  gapToLeader: string;
  interval: string;
  tyre: "SOFT" | "MEDIUM" | "HARD" | "INTERMEDIATE" | "WET";
  tyreAge: number;
  pits: number;
  lastLap: string;
  sectors: Array<"purple" | "green" | "yellow">;
  overrideActive: boolean;
}

export interface LiveRaceControlMsg {
  time: string;
  flag: "GREEN" | "YELLOW" | "SC" | "VSC" | "RED" | "BLUE" | "INFO";
  message: string;
}

export interface LiveTimingPayload {
  mode: "openf1" | "simulation";
  fetchedAt: string;
  session: {
    name: string;
    circuit: string;
    country: string;
    lap: number;
    totalLaps: number;
    trackStatus: "GREEN" | "YELLOW" | "VSC" | "SC" | "RED";
    airTempC: number;
    trackTempC: number;
    humidityPct: number;
    rainRiskPct: number;
  };
  tower: LiveTimingRow[];
  raceControl: LiveRaceControlMsg[];
}

async function fetchOpenF1<T>(path: string, timeoutMs = 3500): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`https://api.openf1.org/v1${path}`, {
      signal: controller.signal,
      next: { revalidate: 15 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function buildSimulatedLivePayload(): LiveTimingPayload {
  const compounds: Array<LiveTimingRow["tyre"]> = [
    "MEDIUM",
    "MEDIUM",
    "HARD",
    "MEDIUM",
    "SOFT",
    "HARD",
  ];
  const baseMs = 91_420;
  let cumGap = 0;

  const tower: LiveTimingRow[] = SEED_DRIVERS.slice(0, 22).map((d, idx) => {
    const intervalSec = idx === 0 ? 0 : Number((0.45 + ((idx * 37) % 19) * 0.12).toFixed(3));
    cumGap = Number((cumGap + intervalSec).toFixed(3));
    const lapMs = baseMs + idx * 95 + ((idx * 17) % 180);
    const mins = Math.floor(lapMs / 60000);
    const secs = ((lapMs % 60000) / 1000).toFixed(3).padStart(6, "0");

    const s1: "purple" | "green" | "yellow" =
      idx === 0 ? "purple" : idx % 3 === 0 ? "green" : "yellow";
    const s2: "purple" | "green" | "yellow" =
      idx === 2 ? "purple" : idx % 2 === 0 ? "green" : "yellow";
    const s3: "purple" | "green" | "yellow" =
      idx === 1 ? "purple" : idx % 4 === 0 ? "green" : "yellow";

    return {
      position: idx + 1,
      driverNumber: d.number,
      code: d.code,
      name: d.name,
      teamId: d.teamId,
      teamName: d.teamName,
      teamColor: TEAM_COLOR_MAP[d.teamId] ?? "#E10600",
      gapToLeader: idx === 0 ? "LEADER" : `+${cumGap.toFixed(3)}s`,
      interval: idx === 0 ? "—" : `+${intervalSec.toFixed(3)}s`,
      tyre: compounds[idx % compounds.length],
      tyreAge: 6 + ((idx * 3) % 14),
      pits: idx % 5 === 0 ? 2 : 1,
      lastLap: `${mins}:${secs}`,
      sectors: [s1, s2, s3],
      overrideActive: idx > 0 && intervalSec < 1.0,
    };
  });

  return {
    mode: "simulation",
    fetchedAt: new Date().toISOString(),
    session: {
      name: "Grand Prix Race · Watch Party Mode",
      circuit: "Bahrain International Circuit",
      country: "Bahrain",
      lap: 38,
      totalLaps: 57,
      trackStatus: "GREEN",
      airTempC: 24,
      trackTempC: 31,
      humidityPct: 48,
      rainRiskPct: 5,
    },
    tower,
    raceControl: [
      { time: "LAP 38", flag: "GREEN", message: "GREEN LIGHT — ACTIVE AERO X-MODE ENABLED ON STRAIGHTS" },
      { time: "LAP 36", flag: "INFO", message: "OVERRIDE MODE DETECTED: P2 WITHIN 1.0s OF LEADER AT DETECTION 2" },
      { time: "LAP 34", flag: "INFO", message: "NOTED: CAR 44 — TRACK LIMITS TURN 4 (2ND STRIKE)" },
      { time: "LAP 29", flag: "VSC", message: "VIRTUAL SAFETY CAR ENDING — GREEN TRACK" },
      { time: "LAP 27", flag: "YELLOW", message: "YELLOW IN SECTOR 2 — DEBRIS CLEARED AT TURN 10" },
    ],
  };
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "f1-live-timing", 60, 60_000);
  if (rateLimited) return rateLimited;
  interface OpenF1Session {
    session_key?: number;
    session_name?: string;
    circuit_short_name?: string;
    country_name?: string;
    date_start?: string;
    date_end?: string;
  }
  interface OpenF1Position {
    driver_number?: number;
    position?: number;
    date?: string;
  }
  interface OpenF1Interval {
    driver_number?: number;
    gap_to_leader?: number | string | null;
    interval?: number | string | null;
    date?: string;
  }
  interface OpenF1Stint {
    driver_number?: number;
    compound?: string;
    stint_number?: number;
    tyre_age_at_start?: number;
    lap_start?: number;
    lap_end?: number;
  }
  interface OpenF1RaceControl {
    date?: string;
    flag?: string;
    message?: string;
    lap_number?: number;
  }
  interface OpenF1Weather {
    air_temperature?: number;
    track_temperature?: number;
    humidity?: number;
    rainfall?: number;
  }

  const sessions = await fetchOpenF1<OpenF1Session[]>(
    "/sessions?session_key=latest"
  );
  const latest = sessions?.[0];

  // Only treat OpenF1 as live if the session is currently ongoing (within +/- 4h of now)
  const now = Date.now();
  const startMs = latest?.date_start ? Date.parse(latest.date_start) : 0;
  const endMs = latest?.date_end ? Date.parse(latest.date_end) : 0;
  const isOngoing =
    Boolean(latest?.session_key) &&
    startMs > 0 &&
    now >= startMs - 30 * 60_000 &&
    now <= (endMs > 0 ? endMs + 45 * 60_000 : startMs + 4 * 3600_000);

  if (!isOngoing || !latest?.session_key) {
    return NextResponse.json(buildSimulatedLivePayload());
  }

  const key = latest.session_key;
  const [positions, intervals, stints, rc, weather] = await Promise.all([
    fetchOpenF1<OpenF1Position[]>(`/position?session_key=${key}`),
    fetchOpenF1<OpenF1Interval[]>(`/intervals?session_key=${key}`),
    fetchOpenF1<OpenF1Stint[]>(`/stints?session_key=${key}`),
    fetchOpenF1<OpenF1RaceControl[]>(`/race_control?session_key=${key}`),
    fetchOpenF1<OpenF1Weather[]>(`/weather?session_key=${key}`),
  ]);

  if (!positions || positions.length === 0) {
    return NextResponse.json(buildSimulatedLivePayload());
  }

  const latestPosByNum = new Map<number, number>();
  for (const p of positions) {
    if (p.driver_number && p.position) {
      latestPosByNum.set(p.driver_number, p.position);
    }
  }

  const latestIntByNum = new Map<number, OpenF1Interval>();
  for (const iv of intervals ?? []) {
    if (iv.driver_number) latestIntByNum.set(iv.driver_number, iv);
  }

  const latestStintByNum = new Map<number, { compound: string; pits: number; age: number }>();
  for (const st of stints ?? []) {
    if (!st.driver_number) continue;
    const prev = latestStintByNum.get(st.driver_number);
    const stintNum = st.stint_number ?? 1;
    if (!prev || stintNum >= prev.pits + 1) {
      latestStintByNum.set(st.driver_number, {
        compound: (st.compound ?? "MEDIUM").toUpperCase(),
        pits: Math.max(0, stintNum - 1),
        age: Math.max(
          1,
          (st.tyre_age_at_start ?? 0) +
            Math.max(0, (st.lap_end ?? st.lap_start ?? 1) - (st.lap_start ?? 1))
        ),
      });
    }
  }

  const driverByNum = new Map(SEED_DRIVERS.map((d) => [d.number, d]));
  const tower: LiveTimingRow[] = Array.from(latestPosByNum.entries())
    .sort((a, b) => a[1] - b[1])
    .slice(0, 22)
    .map(([num, pos]) => {
      const seed = driverByNum.get(num);
      const iv = latestIntByNum.get(num);
      const stint = latestStintByNum.get(num);
      const rawCompound = stint?.compound ?? "MEDIUM";
      const tyre: LiveTimingRow["tyre"] =
        rawCompound === "SOFT" ||
        rawCompound === "MEDIUM" ||
        rawCompound === "HARD" ||
        rawCompound === "INTERMEDIATE" ||
        rawCompound === "WET"
          ? rawCompound
          : "MEDIUM";
      const intNum =
        typeof iv?.interval === "number" ? iv.interval : Number(iv?.interval);
      return {
        position: pos,
        driverNumber: num,
        code: seed?.code ?? `#${num}`,
        name: seed?.name ?? `Driver #${num}`,
        teamId: seed?.teamId ?? "mclaren",
        teamName: seed?.teamName ?? "F1 Team",
        teamColor: seed ? (TEAM_COLOR_MAP[seed.teamId] ?? "#E10600") : "#E10600",
        gapToLeader:
          pos === 1
            ? "LEADER"
            : iv?.gap_to_leader != null
              ? `+${iv.gap_to_leader}s`
              : "—",
        interval:
          pos === 1
            ? "—"
            : iv?.interval != null
              ? `+${iv.interval}s`
              : "—",
        tyre,
        tyreAge: stint?.age ?? 1,
        pits: stint?.pits ?? 0,
        lastLap: "LIVE",
        sectors: ["green", "green", "yellow"],
        overrideActive: pos > 1 && Number.isFinite(intNum) && intNum < 1.0,
      };
    });

  const latestWeather = weather?.[weather.length - 1];
  const recentRc = (rc ?? [])
    .slice(-8)
    .reverse()
    .map((m): LiveRaceControlMsg => {
      const f = (m.flag ?? "").toUpperCase();
      const flag: LiveRaceControlMsg["flag"] = f.includes("RED")
        ? "RED"
        : f.includes("YELLOW")
          ? "YELLOW"
          : f.includes("GREEN")
            ? "GREEN"
            : f.includes("BLUE")
              ? "BLUE"
              : (m.message ?? "").toUpperCase().includes("VIRTUAL")
                ? "VSC"
                : (m.message ?? "").toUpperCase().includes("SAFETY CAR")
                  ? "SC"
                  : "INFO";
      return {
        time: m.lap_number ? `LAP ${m.lap_number}` : "LIVE",
        flag,
        message: m.message ?? "Track update",
      };
    });

  const topFlag = recentRc[0]?.flag;
  const trackStatus: LiveTimingPayload["session"]["trackStatus"] =
    topFlag === "RED" || topFlag === "SC" || topFlag === "VSC" || topFlag === "YELLOW"
      ? topFlag
      : "GREEN";

  return NextResponse.json({
    mode: "openf1",
    fetchedAt: new Date().toISOString(),
    session: {
      name: latest.session_name ?? "Live Session",
      circuit: latest.circuit_short_name ?? "Grand Prix",
      country: latest.country_name ?? "",
      lap: recentRc[0]?.time.startsWith("LAP ")
        ? Number(recentRc[0].time.replace("LAP ", "")) || 1
        : 1,
      totalLaps: 57,
      trackStatus,
      airTempC: Math.round(latestWeather?.air_temperature ?? 23),
      trackTempC: Math.round(latestWeather?.track_temperature ?? 32),
      humidityPct: Math.round(latestWeather?.humidity ?? 45),
      rainRiskPct: latestWeather?.rainfall ? 90 : 10,
    },
    tower,
    raceControl: recentRc,
  } satisfies LiveTimingPayload);
}
