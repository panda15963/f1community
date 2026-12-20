import { cacheLife } from "next/cache";
import { getLive2026StandingsSnapshot } from "@/features/standings/services/liveStandingsSync";
import {
  OFFICIAL_2026_DRIVER_NUMBERS_BY_CODE,
  OFFICIAL_2026_DRIVER_PORTRAITS_BY_CODE,
  SEED_DRIVERS,
} from "@/lib/data/f1SeedData";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";
import type { Driver } from "../types/driver";

type DriverRow = Database["public"]["Tables"]["drivers"]["Row"];

interface OpenF1DriverEntry {
  driver_number?: number;
  name_acronym?: string;
  headshot_url?: string | null;
}

interface HeadshotLookup {
  byCode: Record<string, string>;
  byNumber: Record<number, string>;
}

function upgradeHeadshotUrl(url: string): string {
  // OpenF1 returns Formula 1 CDN headshots (e.g. .transform/1col/image.png);
  // 2col gives sharper portraits for large driver cards.
  return url.replace("/1col/", "/2col/");
}

async function fetchOpenF1Headshots(): Promise<HeadshotLookup> {
  "use cache";
  cacheLife("hours");

  const byCode: Record<string, string> = {};
  const byNumber: Record<number, string> = {};

  const queries = [
    "https://api.openf1.org/v1/drivers?session_key=latest",
    "https://api.openf1.org/v1/drivers?session_key=9693",
    "https://api.openf1.org/v1/drivers?session_key=9662",
  ];

  for (const endpoint of queries) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch(endpoint, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) continue;
      const rows = (await res.json()) as OpenF1DriverEntry[];
      if (!Array.isArray(rows)) continue;

      for (const row of rows) {
        const rawUrl = row.headshot_url?.trim();
        if (!rawUrl || !rawUrl.startsWith("https://")) continue;
        const url = upgradeHeadshotUrl(rawUrl);
        if (row.name_acronym) {
          const code = row.name_acronym.trim().toUpperCase();
          if (!byCode[code]) byCode[code] = url;
        }
        if (
          endpoint.includes("session_key=latest") &&
          typeof row.driver_number === "number" &&
          !byNumber[row.driver_number]
        ) {
          byNumber[row.driver_number] = url;
        }
      }

      if (Object.keys(byCode).length >= 22) break;
    } catch {
      // Fallback silently if OpenF1 is temporarily unavailable
    } finally {
      clearTimeout(timeout);
    }
  }

  return { byCode, byNumber };
}

function attachHeadshot(driver: Driver, headshots: HeadshotLookup): Driver {
  const upperCode = driver.code.trim().toUpperCase();
  const official2026Portrait = OFFICIAL_2026_DRIVER_PORTRAITS_BY_CODE[upperCode];
  if (official2026Portrait) {
    return { ...driver, imageUrl: official2026Portrait };
  }
  if (driver.imageUrl) return driver;
  const matched =
    headshots.byCode[upperCode] ?? headshots.byNumber[driver.number];
  return matched ? { ...driver, imageUrl: matched } : driver;
}

function mapDriverRow(row: DriverRow): Driver {
  const officialNumber =
    OFFICIAL_2026_DRIVER_NUMBERS_BY_CODE[row.code.trim().toUpperCase()];
  return {
    id: row.id,
    number: officialNumber ?? row.number,
    code: row.code,
    name: row.name,
    nationality: row.nationality,
    teamId: row.team_id,
    teamName: row.team_name,
    points: row.points,
    imageUrl: row.image_url ?? undefined,
  };
}

export async function getDrivers(): Promise<Driver[]> {
  const [baseDrivers, liveSnapshot] = await Promise.all([
    (async () => {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("drivers")
          .select("*")
          .order("points", { ascending: false });

        if (!error && data && data.length > 0) {
          const fromDb = data.map(mapDriverRow);
          const existingIds = new Set(fromDb.map((d) => d.id));
          const missingFromSeed = SEED_DRIVERS.filter(
            (d) => !existingIds.has(d.id)
          );
          return [...fromDb, ...missingFromSeed];
        }
      }
      return [...SEED_DRIVERS];
    })(),
    getLive2026StandingsSnapshot(),
  ]);

  const needsOpenF1Fallback = baseDrivers.some(
    (d) => !d.imageUrl && !OFFICIAL_2026_DRIVER_PORTRAITS_BY_CODE[d.code.trim().toUpperCase()]
  );
  const headshots: HeadshotLookup = needsOpenF1Fallback
    ? await fetchOpenF1Headshots()
    : { byCode: {}, byNumber: {} };

  const synced = baseDrivers.map((driver) => {
    const withPhoto = attachHeadshot(driver, headshots);
    if (!liveSnapshot.available) return withPhoto;
    const code = withPhoto.code.trim().toUpperCase();
    return {
      ...withPhoto,
      points: liveSnapshot.driverPointsByCode[code] ?? 0,
    };
  });

  if (liveSnapshot.available) {
    return synced.sort((a, b) => {
      const rankA =
        liveSnapshot.driverRankByCode[a.code.trim().toUpperCase()] ?? 999;
      const rankB =
        liveSnapshot.driverRankByCode[b.code.trim().toUpperCase()] ?? 999;
      if (rankA !== rankB) return rankA - rankB;
      if (b.points !== a.points) return b.points - a.points;
      return a.name.localeCompare(b.name);
    });
  }

  return synced.sort((a, b) => b.points - a.points);
}

export async function getDriverById(id: string): Promise<Driver | null> {
  const [driver, liveSnapshot] = await Promise.all([
    (async () => {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("drivers")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (!error && data) {
          return mapDriverRow(data);
        }
      }
      return SEED_DRIVERS.find((d) => d.id === id) ?? null;
    })(),
    getLive2026StandingsSnapshot(),
  ]);

  if (!driver) return null;
  const code = driver.code.trim().toUpperCase();
  const needsOpenF1Fallback =
    !driver.imageUrl && !OFFICIAL_2026_DRIVER_PORTRAITS_BY_CODE[code];
  const headshots: HeadshotLookup = needsOpenF1Fallback
    ? await fetchOpenF1Headshots()
    : { byCode: {}, byNumber: {} };

  const withPhoto = attachHeadshot(driver, headshots);
  if (!liveSnapshot.available) return withPhoto;
  return {
    ...withPhoto,
    points: liveSnapshot.driverPointsByCode[code] ?? 0,
  };
}
