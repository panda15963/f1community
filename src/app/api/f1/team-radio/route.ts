import { NextResponse, type NextRequest } from "next/server";
import type {
  RadioDriver,
  RadioSession,
  TeamRadioClip,
  TeamRadioPayload,
} from "@/features/radio/types/teamRadio";
import { logger } from "@/lib/logger";
import { enforceRateLimit } from "@/lib/security/guards";

const OPENF1_BASE = "https://api.openf1.org/v1";
const AVAILABLE_YEARS = [2026, 2025, 2024, 2023];

interface OpenF1SessionRaw {
  session_key?: number;
  meeting_key?: number;
  session_name?: string;
  session_type?: string;
  country_name?: string;
  circuit_short_name?: string;
  location?: string;
  year?: number;
  date_start?: string;
}

interface OpenF1DriverRaw {
  driver_number?: number;
  name_acronym?: string;
  full_name?: string;
  broadcast_name?: string;
  team_name?: string;
  team_colour?: string;
  headshot_url?: string | null;
}

interface OpenF1TeamRadioRaw {
  session_key?: number;
  driver_number?: number;
  date?: string;
  recording_url?: string;
}

async function fetchOpenF1<T>(
  path: string,
  timeoutMs = 8000
): Promise<{ data: T | null; status: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${OPENF1_BASE}${path}`, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      return { data: null, status: response.status };
    }

    const data = (await response.json()) as T;
    return { data, status: response.status };
  } catch {
    return { data: null, status: 504 };
  } finally {
    clearTimeout(timer);
  }
}

function normalizeTeamColor(raw?: string | null): string {
  if (!raw) return "#E10600";
  const cleaned = raw.replace(/^#/, "").trim();
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return "#E10600";
}

function mapSessions(rawList: OpenF1SessionRaw[]): RadioSession[] {
  const now = Date.now();
  return rawList
    .filter(
      (item): item is OpenF1SessionRaw & { session_key: number } =>
        typeof item.session_key === "number" && Boolean(item.session_name)
    )
    .map((item) => ({
      sessionKey: item.session_key,
      meetingKey: item.meeting_key ?? 0,
      meetingName:
        item.location ||
        item.circuit_short_name ||
        item.country_name ||
        "Grand Prix",
      sessionName: item.session_name ?? "Session",
      sessionType: item.session_type ?? "Race",
      countryName: item.country_name ?? "",
      circuitShortName: item.circuit_short_name ?? "",
      year: item.year ?? AVAILABLE_YEARS[0],
      dateStart: item.date_start ?? "",
    }))
    // Only include sessions that have already started (or no date) so future empty sessions aren't selected first
    .filter((s) => {
      if (!s.dateStart) return true;
      const ts = Date.parse(s.dateStart);
      return Number.isNaN(ts) || ts <= now + 3600_000;
    })
    .sort((a, b) => Date.parse(b.dateStart || "0") - Date.parse(a.dateStart || "0"));
}

function pickDefaultSession(sessions: RadioSession[]): RadioSession | null {
  if (sessions.length === 0) return null;
  const preferredRace = sessions.find(
    (s) =>
      s.sessionName.toLowerCase() === "race" ||
      s.sessionType.toLowerCase() === "race"
  );
  return preferredRace ?? sessions[0];
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "f1-team-radio", 45, 60_000);
  if (rateLimited) return rateLimited;

  const { searchParams } = new URL(request.url);

  const yearParam = Number(searchParams.get("year"));
  let targetYear = AVAILABLE_YEARS.includes(yearParam)
    ? yearParam
    : AVAILABLE_YEARS[0];

  const sessionKeyParam = Number(searchParams.get("session_key"));
  const requestedSessionKey =
    Number.isInteger(sessionKeyParam) && sessionKeyParam > 0
      ? sessionKeyParam
      : null;

  // 1. Fetch sessions for target year (auto-fallback to previous season if target year has no started sessions yet)
  let sessionsRes = await fetchOpenF1<OpenF1SessionRaw[]>(
    `/sessions?year=${targetYear}`
  );
  let sessions = sessionsRes.data ? mapSessions(sessionsRes.data) : [];

  if (sessions.length === 0 && !searchParams.has("year")) {
    for (const fallbackYear of AVAILABLE_YEARS) {
      if (fallbackYear === targetYear) continue;
      const retryRes = await fetchOpenF1<OpenF1SessionRaw[]>(
        `/sessions?year=${fallbackYear}`
      );
      const retrySessions = retryRes.data ? mapSessions(retryRes.data) : [];
      if (retrySessions.length > 0) {
        targetYear = fallbackYear;
        sessions = retrySessions;
        sessionsRes = retryRes;
        break;
      }
    }
  }

  if (!sessionsRes.data && sessions.length === 0) {
    logger.warn("openf1", "team_radio.sessions_unavailable", {
      year: targetYear,
      status: sessionsRes.status,
    });
    const unavailablePayload: TeamRadioPayload = {
      year: targetYear,
      availableYears: AVAILABLE_YEARS,
      sessions: [],
      activeSession: null,
      drivers: [],
      clips: [],
      fetchedAt: new Date().toISOString(),
      source: "unavailable",
      error:
        sessionsRes.status === 429
          ? "OpenF1 API rate limit reached. Please retry in a few seconds."
          : "Unable to reach OpenF1 Team Radio API right now.",
    };
    return NextResponse.json(unavailablePayload, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const activeSession =
    (requestedSessionKey
      ? sessions.find((s) => s.sessionKey === requestedSessionKey)
      : null) ?? pickDefaultSession(sessions);

  if (!activeSession) {
    const emptyPayload: TeamRadioPayload = {
      year: targetYear,
      availableYears: AVAILABLE_YEARS,
      sessions,
      activeSession: null,
      drivers: [],
      clips: [],
      fetchedAt: new Date().toISOString(),
      source: "openf1",
    };
    return NextResponse.json(emptyPayload, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  }

  // 2. Fetch radio clips & session drivers in parallel
  const [radioRes, driversRes] = await Promise.all([
    fetchOpenF1<OpenF1TeamRadioRaw[]>(
      `/team_radio?session_key=${activeSession.sessionKey}`
    ),
    fetchOpenF1<OpenF1DriverRaw[]>(
      `/drivers?session_key=${activeSession.sessionKey}`
    ),
  ]);

  const driverMap = new Map<number, RadioDriver>();
  for (const raw of driversRes.data ?? []) {
    if (typeof raw.driver_number !== "number") continue;
    if (driverMap.has(raw.driver_number)) continue;

    const code =
      raw.name_acronym?.trim() ||
      raw.broadcast_name?.split(" ").pop()?.slice(0, 3).toUpperCase() ||
      `#${raw.driver_number}`;

    driverMap.set(raw.driver_number, {
      driverNumber: raw.driver_number,
      code,
      fullName: raw.full_name?.trim() || raw.broadcast_name?.trim() || `Driver #${raw.driver_number}`,
      teamName: raw.team_name?.trim() || "Formula 1",
      teamColor: normalizeTeamColor(raw.team_colour),
      headshotUrl:
        typeof raw.headshot_url === "string" &&
        raw.headshot_url.startsWith("https://")
          ? raw.headshot_url
          : null,
    });
  }

  const seenUrls = new Set<string>();
  const clips: TeamRadioClip[] = [];

  for (const raw of radioRes.data ?? []) {
    if (
      typeof raw.driver_number !== "number" ||
      typeof raw.recording_url !== "string" ||
      !raw.recording_url.startsWith("https://")
    ) {
      continue;
    }
    if (seenUrls.has(raw.recording_url)) continue;
    seenUrls.add(raw.recording_url);

    const driver = driverMap.get(raw.driver_number);
    clips.push({
      id: `${activeSession.sessionKey}-${raw.driver_number}-${raw.date ?? clips.length}`,
      sessionKey: activeSession.sessionKey,
      driverNumber: raw.driver_number,
      date: raw.date ?? activeSession.dateStart,
      recordingUrl: raw.recording_url,
      driverCode: driver?.code ?? `#${raw.driver_number}`,
      driverName: driver?.fullName ?? `Driver #${raw.driver_number}`,
      teamName: driver?.teamName ?? "Formula 1",
      teamColor: driver?.teamColor ?? "#E10600",
      headshotUrl: driver?.headshotUrl ?? null,
    });
  }

  // Sort newest first by default
  clips.sort((a, b) => Date.parse(b.date || "0") - Date.parse(a.date || "0"));

  // Build sorted driver list (prioritizing drivers who have radio clips)
  const clipCountByDriver = new Map<number, number>();
  for (const clip of clips) {
    clipCountByDriver.set(
      clip.driverNumber,
      (clipCountByDriver.get(clip.driverNumber) ?? 0) + 1
    );
  }

  const drivers = Array.from(driverMap.values())
    .filter((d) => (clipCountByDriver.get(d.driverNumber) ?? 0) > 0)
    .sort(
      (a, b) =>
        (clipCountByDriver.get(b.driverNumber) ?? 0) -
          (clipCountByDriver.get(a.driverNumber) ?? 0) ||
        a.driverNumber - b.driverNumber
    );

  // Include any drivers present in clips that weren't returned by /drivers
  for (const clip of clips) {
    if (!driverMap.has(clip.driverNumber)) {
      driverMap.set(clip.driverNumber, {
        driverNumber: clip.driverNumber,
        code: clip.driverCode,
        fullName: clip.driverName,
        teamName: clip.teamName,
        teamColor: clip.teamColor,
        headshotUrl: null,
      });
      drivers.push(driverMap.get(clip.driverNumber)!);
    }
  }

  const payload: TeamRadioPayload = {
    year: targetYear,
    availableYears: AVAILABLE_YEARS,
    sessions,
    activeSession,
    drivers,
    clips,
    fetchedAt: new Date().toISOString(),
    source: "openf1",
    ...(radioRes.status === 429
      ? { error: "OpenF1 API rate limit reached. Try refreshing shortly." }
      : {}),
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
