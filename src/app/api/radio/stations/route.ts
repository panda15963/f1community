import { NextResponse, type NextRequest } from "next/server";
import {
  CURATED_LIVE_STATIONS,
  type LiveRadioPayload,
  type LiveRadioStation,
  type RadioGenreFilter,
} from "@/features/radio/types/liveRadio";
import { logger } from "@/lib/logger";
import { fetchRadioBrowserJson } from "@/lib/radio/radioBrowser";
import { enforceRateLimit } from "@/lib/security/guards";

const VALID_GENRES: RadioGenreFilter[] = [
  "featured",
  "kr",
  "pop",
  "kpop",
  "lofi",
  "jazz",
  "rock",
  "electronic",
  "news",
  "classical",
];

const PLAYABLE_CODECS = new Set(["MP3", "AAC", "AAC+", "OGG"]);

interface RadioBrowserStationRaw {
  stationuuid?: string;
  name?: string;
  url_resolved?: string;
  url?: string;
  homepage?: string;
  favicon?: string;
  country?: string;
  countrycode?: string;
  tags?: string;
  codec?: string;
  bitrate?: number;
  votes?: number;
  hls?: number;
  lastcheckok?: number;
}

async function fetchFromRadioBrowser(
  queryString: string
): Promise<RadioBrowserStationRaw[] | null> {
  const data = await fetchRadioBrowserJson<RadioBrowserStationRaw[]>(
    `/json/stations/search?${queryString}`,
    5500,
    300
  );
  return Array.isArray(data) ? data : null;
}

function normalizeStations(
  rawList: RadioBrowserStationRaw[]
): LiveRadioStation[] {
  const seenUrls = new Set<string>();
  const stations: LiveRadioStation[] = [];

  for (const item of rawList) {
    const streamUrl = (item.url_resolved || item.url || "").trim();
    const codec = (item.codec || "").toUpperCase().trim();

    if (
      (!streamUrl.startsWith("https://") && !streamUrl.startsWith("http://")) ||
      item.hls === 1 ||
      item.lastcheckok === 0 ||
      (codec && !PLAYABLE_CODECS.has(codec))
    ) {
      continue;
    }

    if (seenUrls.has(streamUrl)) continue;
    seenUrls.add(streamUrl);

    const name = (item.name || "").replace(/\s+/g, " ").trim();
    if (!name) continue;

    const tags = (item.tags || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 4);

    const favicon =
      typeof item.favicon === "string" && item.favicon.startsWith("https://")
        ? item.favicon
        : null;

    const homepage =
      typeof item.homepage === "string" && item.homepage.startsWith("https://")
        ? item.homepage
        : null;

    stations.push({
      id: item.stationuuid || streamUrl,
      name,
      streamUrl,
      homepage,
      favicon,
      country: item.country?.trim() || "Global",
      countryCode: item.countrycode?.trim().toUpperCase() || "INT",
      tags,
      codec: codec || "MP3",
      bitrate: typeof item.bitrate === "number" ? item.bitrate : 128,
      votes: typeof item.votes === "number" ? item.votes : 0,
    });
  }

  // Prefer HTTPS streams first for fastest direct browser playback, then HTTP (played via proxy)
  stations.sort((a, b) => {
    const aHttps = a.streamUrl.startsWith("https://") ? 1 : 0;
    const bHttps = b.streamUrl.startsWith("https://") ? 1 : 0;
    if (aHttps !== bHttps) return bHttps - aHttps;
    return b.votes - a.votes;
  });

  return stations.slice(0, 45);
}

function filterCuratedFallback(
  genre: RadioGenreFilter,
  query: string
): LiveRadioStation[] {
  const q = query.trim().toLowerCase();
  return CURATED_LIVE_STATIONS.filter((station) => {
    if (q) {
      return (
        station.name.toLowerCase().includes(q) ||
        station.country.toLowerCase().includes(q) ||
        station.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (genre === "featured" || genre === "kr") return true;
    return station.tags.some((t) => t.toLowerCase().includes(genre));
  });
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "radio-stations", 60, 60_000);
  if (rateLimited) return rateLimited;

  const { searchParams } = new URL(request.url);
  const rawGenre = (searchParams.get("genre") || "featured").toLowerCase();
  const genre: RadioGenreFilter = VALID_GENRES.includes(
    rawGenre as RadioGenreFilter
  )
    ? (rawGenre as RadioGenreFilter)
    : "featured";
  const query = (searchParams.get("q") || "").trim().slice(0, 60);
  const rawCountry = (searchParams.get("country") || "ALL")
    .trim()
    .toUpperCase();
  const countryCode = /^[A-Z]{2}$/.test(rawCountry) ? rawCountry : "ALL";

  const params = new URLSearchParams({
    hidebroken: "true",
    order: "votes",
    reverse: "true",
    limit: "80",
  });

  if (query) {
    params.set("name", query);
  }
  if (countryCode !== "ALL") {
    params.set("countrycode", countryCode);
  } else if (genre === "kr") {
    params.set("countrycode", "KR");
  }

  if (!query) {
    if (genre === "kpop") {
      params.set("tag", "kpop");
    } else if (genre === "lofi") {
      params.set("tag", "lofi");
    } else if (genre !== "featured" && genre !== "kr") {
      params.set("tag", genre);
    }
  }

  const rawList = await fetchFromRadioBrowser(params.toString());

  if (!rawList) {
    logger.warn("radio-browser", "stations.fallback_curated", {
      genre,
      countryCode,
      hasQuery: Boolean(query),
    });
    const fallback = filterCuratedFallback(genre, query);
    const payload: LiveRadioPayload = {
      genre,
      query,
      stations: fallback.length > 0 ? fallback : CURATED_LIVE_STATIONS,
      source: "curated",
      fetchedAt: new Date().toISOString(),
    };
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=120" },
    });
  }

  const stations = normalizeStations(rawList);

  const payload: LiveRadioPayload = {
    genre,
    query,
    stations: stations.length > 0 ? stations : CURATED_LIVE_STATIONS,
    source: stations.length > 0 ? "radio-browser" : "curated",
    fetchedAt: new Date().toISOString(),
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
