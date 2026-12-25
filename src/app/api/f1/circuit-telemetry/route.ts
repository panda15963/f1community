import { NextResponse, type NextRequest } from "next/server";
import { getCircuitTrackSpec } from "@/features/circuit/constants/trackPaths";
import { logger } from "@/lib/logger";
import { enforceRateLimit } from "@/lib/security/guards";

const OPENF1_BASE = "https://api.openf1.org/v1";

interface OpenF1SessionRaw {
  session_key?: number;
  session_name?: string;
  circuit_short_name?: string;
  location?: string;
  year?: number;
  date_start?: string;
}

interface OpenF1LapRaw {
  driver_number?: number;
  lap_number?: number;
  date_start?: string;
  lap_duration?: number | null;
}

interface OpenF1LocationRaw {
  x?: number;
  y?: number;
  z?: number;
}

export interface TelemetrySpeedSegment {
  d: string;
  color: string;
}

export interface CircuitTelemetryResponse {
  circuitId: string;
  source: "openf1" | "unavailable";
  svgPath?: string;
  speedSegments?: TelemetrySpeedSegment[];
  startX?: number;
  startY?: number;
  sessionYear?: number;
  sessionName?: string;
  driverNumber?: number;
  lapDuration?: number;
  pointCount?: number;
  reason?: string;
}

async function fetchOpenF1Json<T>(
  path: string,
  timeoutMs = 7000
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${OPENF1_BASE}${path}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function speedRatioToColor(ratio: number): string {
  // 0 = slow braking/hairpin (red), 0.5 = mid-speed corner (amber), 1 = full throttle straight (cyan/emerald)
  if (ratio < 0.34) return "#EF4444";
  if (ratio < 0.68) return "#F59E0B";
  return "#10B981";
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(
    request,
    "f1-circuit-telemetry",
    40,
    60_000
  );
  if (rateLimited) return rateLimited;

  const { searchParams } = new URL(request.url);
  const circuitId = (searchParams.get("circuitId") ?? "").trim().toLowerCase();

  if (!circuitId || !/^[a-z0-9-]+$/.test(circuitId)) {
    return NextResponse.json(
      { circuitId, source: "unavailable", reason: "Invalid circuitId" },
      { status: 400 }
    );
  }

  const spec = getCircuitTrackSpec(circuitId);
  const queryTerm = encodeURIComponent(spec.openf1Location);

  // 1. Find the latest Race session at this circuit (try circuit_short_name then location)
  let sessions = await fetchOpenF1Json<OpenF1SessionRaw[]>(
    `/sessions?circuit_short_name=${queryTerm}&session_name=Race`
  );
  if (!sessions || sessions.length === 0) {
    sessions = await fetchOpenF1Json<OpenF1SessionRaw[]>(
      `/sessions?location=${queryTerm}&session_name=Race`
    );
  }

  const validSessions = (sessions ?? [])
    .filter((s): s is OpenF1SessionRaw & { session_key: number } =>
      typeof s.session_key === "number"
    )
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));

  const session = validSessions[0];
  if (!session) {
    const payload: CircuitTelemetryResponse = {
      circuitId,
      source: "unavailable",
      reason: "No OpenF1 telemetry session recorded for this circuit yet.",
    };
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=3600" },
    });
  }

  // 2. Fetch a clean mid-race flying lap (lap 10)
  let laps = await fetchOpenF1Json<OpenF1LapRaw[]>(
    `/laps?session_key=${session.session_key}&lap_number=10`
  );
  if (!laps || laps.length === 0) {
    laps = await fetchOpenF1Json<OpenF1LapRaw[]>(
      `/laps?session_key=${session.session_key}&lap_number=5`
    );
  }

  const cleanLap = (laps ?? [])
    .filter(
      (l): l is OpenF1LapRaw & {
        driver_number: number;
        date_start: string;
        lap_duration: number;
      } =>
        typeof l.driver_number === "number" &&
        typeof l.date_start === "string" &&
        typeof l.lap_duration === "number" &&
        l.lap_duration >= 55 &&
        l.lap_duration <= 150
    )
    .sort((a, b) => a.lap_duration - b.lap_duration)[0];

  if (!cleanLap) {
    const payload: CircuitTelemetryResponse = {
      circuitId,
      source: "unavailable",
      reason: "Could not locate a clean flying lap for telemetry.",
    };
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=3600" },
    });
  }

  const startMs = Date.parse(cleanLap.date_start);
  const endIso = new Date(
    startMs + Math.ceil((cleanLap.lap_duration + 1.5) * 1000)
  ).toISOString();

  // 3. Fetch real 3.7Hz car x,y coordinates for that single lap
  const rawLocs = await fetchOpenF1Json<OpenF1LocationRaw[]>(
    `/location?session_key=${session.session_key}&driver_number=${cleanLap.driver_number}&date>=${encodeURIComponent(cleanLap.date_start)}&date<=${encodeURIComponent(endIso)}`
  );

  const pts = (rawLocs ?? []).filter(
    (p): p is { x: number; y: number } =>
      typeof p.x === "number" &&
      typeof p.y === "number" &&
      (p.x !== 0 || p.y !== 0)
  );

  if (pts.length < 25) {
    logger.warn("openf1", "circuit_telemetry.insufficient_points", {
      circuitId,
      sessionKey: session.session_key,
      count: pts.length,
    });
    const payload: CircuitTelemetryResponse = {
      circuitId,
      source: "unavailable",
      reason: "OpenF1 location telemetry samples were incomplete.",
    };
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=3600" },
    });
  }

  // Downsample to ~120 evenly spaced samples for crisp SVG rendering
  const step = Math.max(1, Math.floor(pts.length / 120));
  const sampled = pts.filter((_, idx) => idx % step === 0);

  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const p of sampled) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    // Flip Y axis so north/up matches standard map orientation
    const ny = -p.y;
    if (ny < minY) minY = ny;
    if (ny > maxY) maxY = ny;
  }

  const w = maxX - minX || 1;
  const h = maxY - minY || 1;
  const viewW = 220;
  const viewH = 130;
  const pad = 16;
  const scale = Math.min((viewW - pad * 2) / w, (viewH - pad * 2) / h);
  const offsetX = (viewW - w * scale) / 2;
  const offsetY = (viewH - h * scale) / 2;

  const norm = sampled.map((p) => ({
    x: Number(((p.x - minX) * scale + offsetX).toFixed(1)),
    y: Number(((-p.y - minY) * scale + offsetY).toFixed(1)),
  }));

  const svgPath =
    norm.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ") +
    " Z";

  // Compute segment speeds (distance between consecutive samples = speed proxy)
  const dists: number[] = [];
  for (let i = 0; i < norm.length - 1; i++) {
    dists.push(Math.hypot(norm[i + 1].x - norm[i].x, norm[i + 1].y - norm[i].y));
  }
  const sortedDists = [...dists].sort((a, b) => a - b);
  const p15 = sortedDists[Math.floor(sortedDists.length * 0.15)] ?? 0.5;
  const p90 = sortedDists[Math.floor(sortedDists.length * 0.9)] ?? 5;
  const span = Math.max(0.1, p90 - p15);

  const speedSegments: TelemetrySpeedSegment[] = [];
  for (let i = 0; i < norm.length - 1; i++) {
    const ratio = Math.min(1, Math.max(0, (dists[i] - p15) / span));
    speedSegments.push({
      d: `M${norm[i].x} ${norm[i].y} L${norm[i + 1].x} ${norm[i + 1].y}`,
      color: speedRatioToColor(ratio),
    });
  }

  const payload: CircuitTelemetryResponse = {
    circuitId,
    source: "openf1",
    svgPath,
    speedSegments,
    startX: norm[0].x,
    startY: norm[0].y,
    sessionYear: session.year,
    sessionName: session.session_name,
    driverNumber: cleanLap.driver_number,
    lapDuration: Number(cleanLap.lap_duration.toFixed(3)),
    pointCount: pts.length,
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
