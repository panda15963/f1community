import { NextResponse, type NextRequest } from "next/server";
import { env, hasSpotifyEnv } from "@/config/env";
import { enforceRateLimit } from "@/lib/security/guards";
import {
  F1_CURATED_SPOTIFY_PRESETS,
  type SpotifyEmbedItem,
} from "@/lib/spotify/spotifyUtils";

export type CatalogFilter = "all" | "track" | "playlist" | "show";

interface CachedAppToken {
  token: string;
  expiresAt: number;
}

interface CachedCatalogEntry {
  items: SpotifyEmbedItem[];
  hasMore: boolean;
  expiresAt: number;
}

declare global {
  var __spotifyAppToken: CachedAppToken | undefined;
  var __spotifyCatalogCache: Map<string, CachedCatalogEntry> | undefined;
}

const CATALOG_CACHE_TTL_MS = 10 * 60 * 1000;

interface SpotifyTrackRaw {
  id?: string;
  name?: string;
  artists?: Array<{ name?: string }>;
  album?: { name?: string };
}

interface SpotifyPlaylistRaw {
  id?: string;
  name?: string;
  owner?: { display_name?: string };
  tracks?: { total?: number };
}

interface SpotifyShowRaw {
  id?: string;
  name?: string;
  publisher?: string;
  total_episodes?: number;
}

interface SpotifySearchResponse {
  tracks?: { items?: Array<SpotifyTrackRaw | null>; total?: number };
  playlists?: { items?: Array<SpotifyPlaylistRaw | null>; total?: number };
  shows?: { items?: Array<SpotifyShowRaw | null>; total?: number };
}

async function getAppAccessToken(): Promise<string | null> {
  if (!hasSpotifyEnv()) return null;

  const cached = globalThis.__spotifyAppToken;
  if (cached && cached.expiresAt > Date.now() + 30_000) {
    return cached.token;
  }

  const basicAuth = Buffer.from(
    `${env.spotifyClientId}:${env.spotifyClientSecret}`
  ).toString("base64");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
    cache: "no-store",
  });

  if (!res.ok) return null;

  const data = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) return null;

  globalThis.__spotifyAppToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
  };
  return data.access_token;
}

function getCatalogCache(): Map<string, CachedCatalogEntry> {
  if (!globalThis.__spotifyCatalogCache) {
    globalThis.__spotifyCatalogCache = new Map();
  }
  return globalThis.__spotifyCatalogCache;
}

function getCuratedFallback(filter: CatalogFilter, q: string): SpotifyEmbedItem[] {
  const lowerQ = q.trim().toLowerCase();
  return F1_CURATED_SPOTIFY_PRESETS.filter((item) => {
    const matchesFilter =
      filter === "all" ||
      item.type === filter ||
      (filter === "track" && item.type === "album");
    if (!matchesFilter) return false;
    if (!lowerQ) return true;
    return (
      item.title.toLowerCase().includes(lowerQ) ||
      (item.subtitle?.toLowerCase().includes(lowerQ) ?? false)
    );
  });
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "spotify-catalog", 60, 60_000);
  if (rateLimited) return rateLimited;

  const { searchParams } = new URL(request.url);
  const rawFilter = searchParams.get("filter") ?? "all";
  const filter: CatalogFilter =
    rawFilter === "track" || rawFilter === "playlist" || rawFilter === "show"
      ? rawFilter
      : "all";

  const q = (searchParams.get("q") ?? "").trim().slice(0, 60);
  const parsedOffset = Number.parseInt(searchParams.get("offset") ?? "0", 10);
  const offset = Number.isFinite(parsedOffset)
    ? Math.max(0, Math.min(parsedOffset, 40))
    : 0;

  const cacheKey = `${filter}|${q.toLowerCase()}|${offset}`;
  const cache = getCatalogCache();
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(
      {
        items: cached.items,
        hasMore: cached.hasMore,
        nextOffset: offset + (filter === "all" ? 5 : 10),
        source: "spotify",
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300",
        },
      }
    );
  }

  const fallbackItems = offset === 0 ? getCuratedFallback(filter, q) : [];

  const token = await getAppAccessToken();
  if (!token) {
    return NextResponse.json({
      items: fallbackItems,
      hasMore: false,
      nextOffset: offset,
      source: "fallback",
    });
  }

  const searchQuery = q
    ? /\bf1\b|formula\s*1/i.test(q)
      ? q
      : `Formula 1 ${q}`
    : filter === "show"
      ? "Formula 1 F1 podcast"
      : filter === "playlist"
        ? "Formula 1 F1 racing"
        : "Formula 1 F1";

  const types =
    filter === "all" ? "track,playlist,show" : filter;
  const pageSize = filter === "all" ? 5 : 10;

  const params = new URLSearchParams({
    q: searchQuery,
    type: types,
    market: "US",
    limit: String(pageSize),
    offset: String(offset),
  });

  try {
    const res = await fetch(
      `https://api.spotify.com/v1/search?${params.toString()}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json({
        items: fallbackItems,
        hasMore: false,
        nextOffset: offset,
        source: "fallback",
      });
    }

    const data = (await res.json()) as SpotifySearchResponse;
    const dedup = new Map<string, SpotifyEmbedItem>();

    // Pin curated official F1 items at top on first page
    if (offset === 0 && !q) {
      for (const preset of fallbackItems) {
        dedup.set(`${preset.type}:${preset.id}`, preset);
      }
    }

    const tracks = (data.tracks?.items ?? []).filter(
      (item): item is SpotifyTrackRaw => Boolean(item?.id && item?.name)
    );
    const playlists = (data.playlists?.items ?? []).filter(
      (item): item is SpotifyPlaylistRaw => Boolean(item?.id && item?.name)
    );
    const shows = (data.shows?.items ?? []).filter(
      (item): item is SpotifyShowRaw => Boolean(item?.id && item?.name)
    );

    // Interleave nicely when filter === "all"
    const maxLen = Math.max(tracks.length, playlists.length, shows.length);
    for (let i = 0; i < maxLen; i += 1) {
      const tr = tracks[i];
      if (tr?.id && tr.name) {
        const artist =
          tr.artists
            ?.map((a) => a.name)
            .filter(Boolean)
            .join(", ") || "Spotify";
        const key = `track:${tr.id}`;
        if (!dedup.has(key)) {
          dedup.set(key, {
            id: tr.id,
            type: "track",
            title: tr.name,
            subtitle: tr.album?.name ? `${artist} · ${tr.album.name}` : artist,
            uri: `spotify:track:${tr.id}`,
          });
        }
      }

      const pl = playlists[i];
      if (pl?.id && pl.name) {
        const owner = pl.owner?.display_name || "Spotify";
        const count =
          typeof pl.tracks?.total === "number" ? ` · ${pl.tracks.total} tracks` : "";
        const key = `playlist:${pl.id}`;
        if (!dedup.has(key)) {
          dedup.set(key, {
            id: pl.id,
            type: "playlist",
            title: pl.name,
            subtitle: `Playlist · ${owner}${count}`,
            uri: `spotify:playlist:${pl.id}`,
          });
        }
      }

      const sh = shows[i];
      if (sh?.id && sh.name) {
        const publisher = sh.publisher || "Podcast";
        const ep =
          typeof sh.total_episodes === "number"
            ? ` · ${sh.total_episodes} eps`
            : "";
        const key = `show:${sh.id}`;
        if (!dedup.has(key)) {
          dedup.set(key, {
            id: sh.id,
            type: "show",
            title: sh.name,
            subtitle: `Podcast · ${publisher}${ep}`,
            uri: `spotify:show:${sh.id}`,
          });
        }
      }
    }

    const items = Array.from(dedup.values());
    const nextOffset = offset + pageSize;
    const totalAvailable = Math.max(
      data.tracks?.total ?? 0,
      data.playlists?.total ?? 0,
      data.shows?.total ?? 0
    );
    const hasMore = nextOffset < Math.min(totalAvailable, 50) && items.length > 0;

    if (cache.size >= 200) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey !== undefined) cache.delete(oldestKey);
    }
    cache.set(cacheKey, {
      items,
      hasMore,
      expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
    });

    return NextResponse.json(
      {
        items,
        hasMore,
        nextOffset,
        source: "spotify",
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return NextResponse.json({
      items: fallbackItems,
      hasMore: false,
      nextOffset: offset,
      source: "fallback",
    });
  }
}
