export interface LiveF1Snapshot {
  source: "openf1+jolpica" | "jolpica" | "openf1" | "fallback";
  fetchedAt: string;
  latestSession: {
    sessionName: string;
    meetingName: string;
    countryName: string;
    dateStart: string;
  } | null;
  topDrivers: {
    position: number;
    code: string;
    name: string;
    team: string;
    points: number;
  }[];
}

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 4000
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 300 },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface OpenF1Session {
  session_name?: string;
  country_name?: string;
  circuit_short_name?: string;
  date_start?: string;
}

interface JolpicaStandingsResponse {
  MRData?: {
    StandingsTable?: {
      StandingsLists?: {
        DriverStandings?: {
          position?: string;
          points?: string;
          Driver?: {
            code?: string;
            givenName?: string;
            familyName?: string;
          };
          Constructors?: { name?: string }[];
        }[];
      }[];
    };
  };
}

export async function fetchLiveF1Snapshot(): Promise<LiveF1Snapshot> {
  const [openF1Sessions, jolpicaData] = await Promise.all([
    fetchJsonWithTimeout<OpenF1Session[]>(
      "https://api.openf1.org/v1/sessions?session_key=latest"
    ),
    fetchJsonWithTimeout<JolpicaStandingsResponse>(
      "https://api.jolpi.ca/ergast/f1/current/driverStandings.json"
    ),
  ]);

  const rawSession = openF1Sessions?.[0];
  const latestSession = rawSession?.session_name
    ? {
        sessionName: rawSession.session_name,
        meetingName: rawSession.circuit_short_name ?? "Grand Prix",
        countryName: rawSession.country_name ?? "",
        dateStart: rawSession.date_start ?? new Date().toISOString(),
      }
    : null;

  const standingsList =
    jolpicaData?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings ??
    [];

  const topDrivers = standingsList.slice(0, 5).map((item, idx) => ({
    position: Number(item.position ?? idx + 1),
    code: item.Driver?.code ?? "DRV",
    name: `${item.Driver?.givenName ?? ""} ${item.Driver?.familyName ?? ""}`.trim(),
    team: item.Constructors?.[0]?.name ?? "F1 Team",
    points: Number(item.points ?? 0),
  }));

  let source: LiveF1Snapshot["source"] = "fallback";
  if (latestSession && topDrivers.length > 0) source = "openf1+jolpica";
  else if (topDrivers.length > 0) source = "jolpica";
  else if (latestSession) source = "openf1";

  return {
    source,
    fetchedAt: new Date().toISOString(),
    latestSession,
    topDrivers,
  };
}
