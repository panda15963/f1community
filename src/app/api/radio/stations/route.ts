import { NextResponse, type NextRequest } from "next/server";
import {
  CURATED_LIVE_STATIONS,
  type LiveRadioPayload,
  type LiveRadioStation,
  type RadioGenreFilter,
} from "@/features/radio/types/liveRadio";
import { logger } from "@/lib/logger";

const RADIO_BROWSER_MIRRORS = [
  "https://de1.api.radio-browser.info",
  "https://fi1.api.radio-browser.info",
  "https://nl1.api.radio-browser.info",
];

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
  queryString: string,
  timeoutMs = 5500
): Promise<RadioBrowserStationRaw[] | null> {
  for (const baseUrl of RADIO_BROWSER_MIRRORS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(
        `${baseUrl}/json/stations/search?${queryString}`,
        {
          signal: controller.signal,
          headers: {
            Accept: "application/json",
            "User-Agent": "F1CommunityWebRadio/1.0",
          },
          next: { revalidate: 300 },
        }
      );

      if (!response.ok) continue;
      const data = (await response.json()) as RadioBrowserStationRaw[];
      if (Array.isArray(data)) return data;
    } catch {
      // Try next Radio Browser mirror
    } finally {
      clearTimeout(timer);
    }
  }

  return null;
}

function normalizeStations(rawList: RadioBrowserStationRaw[]): LiveRadioStation[] {
  const seenUrls = new Set<string>();
  const stations: LiveRadioStation[] = [];

  for (const item of rawList) {
    const streamUrl = (item.url_resolved || item.url || "").trim();
    const codec = (item.codec || "").toUpperCase().trim();

    if (
      !streamUrl.startsWith("https://") ||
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

  return stations.slice(0, 40);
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
  const { searchParams } = new URL(request.url);
  const rawGenre = (searchParams.get("genre") || "featured").toLowerCase();
  const genre: RadioGenreFilter = VALID_GENRES.includes(
    rawGenre as RadioGenreFilter
  )
    ? (rawGenre as RadioGenreFilter)
    : "featured";
  const query = (searchParams.get("q") || "").trim().slice(0, 60);

  const params = new URLSearchParams({
    hidebroken: "true",
    is_https: "true",
    order: "votes",
    reverse: "true",
    limit: "60",
  });

  if (query) {
    params.set("name", query);
  } else if (genre === "kr") {
    params.set("countrycode", "KR");
  } else if (genre === "kpop") {
    params.set("tag", "kpop");
  } else if (genre === "lofi") {
    params.set("tag", "lofi");
  } else if (genre !== "featured") {
    params.set("tag", genre);
  }

  const rawList = await fetchFromRadioBrowser(params.toString());

  if (!rawList) {
    logger.warn("radio-browser", "stations.fallback_curated", {
      genre,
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

  let stations = normalizeStations(rawList);

  // Merge curated reliable HTTPS channels at the top for "featured" so playback always works smoothly
  if (genre === "featured" && !query) {
    const existingUrls = new Set(stations.map((s) => s.streamUrl));
    const curatedTop = CURATED_LIVE_STATIONS.filter(
      (s) => !existingUrls.has(s.streamUrl)
    );
    stations = [...curatedTop, ...stations].slice(0, 40);
  }

  const payload: LiveRadioPayload = {
    genre,
    query,
    stations,
    source: "radio-browser",
    fetchedAt: new Date().toISOString(),
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
