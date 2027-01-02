import { NextResponse, type NextRequest } from "next/server";
import { env, hasYouTubeEnv } from "@/config/env";
import { enforceRateLimit } from "@/lib/security/guards";

/** Official Formula 1 YouTube channel ID (@Formula1) */
const F1_OFFICIAL_CHANNEL_ID = "UCB_qr75-ydFVKSF9Dmo6izg";
const VIDEOS_TTL_MS = 60 * 60 * 1000; // 1 hour
const LIVE_TTL_MS = 2 * 60 * 1000; // 2 minutes

export interface RaceVideoItem {
  videoId: string;
  title: string;
  thumbnail: string;
  channelTitle: string;
  publishedAt: string;
  isLive: boolean;
}

export interface RaceVideoSearchLinks {
  highlights: string;
  qualifying: string;
  onboard: string;
  classic: string;
  officialLive: string;
}

interface YouTubeSearchItem {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    channelTitle?: string;
    publishedAt?: string;
    liveBroadcastContent?: string;
    thumbnails?: {
      high?: { url?: string };
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
}

interface CacheEntry {
  videos: RaceVideoItem[];
  liveVideos: RaceVideoItem[];
  expiresAt: number;
}

declare global {
  var __f1VideoCache: Map<string, CacheEntry> | undefined;
}

function getCache(): Map<string, CacheEntry> {
  if (!globalThis.__f1VideoCache) {
    globalThis.__f1VideoCache = new Map();
  }
  return globalThis.__f1VideoCache;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

const VALID_YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts a balanced JSON object starting at the first '{' after marker.
 * Avoids greedy regex truncation on large YouTube ytInitialData payloads.
 */
function extractJsonObjectAfter(html: string, marker: string): unknown | null {
  const markerIdx = html.indexOf(marker);
  if (markerIdx === -1) return null;
  const start = html.indexOf("{", markerIdx + marker.length);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < html.length; i += 1) {
    const ch = html[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(start, i + 1)) as unknown;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function readYtText(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const rec = node as {
    simpleText?: unknown;
    runs?: Array<{ text?: unknown }>;
  };
  if (typeof rec.simpleText === "string") return rec.simpleText.trim();
  if (Array.isArray(rec.runs)) {
    return rec.runs
      .map((r) => (typeof r?.text === "string" ? r.text : ""))
      .join("")
      .trim();
  }
  return "";
}

function collectVideoRenderers(
  node: unknown,
  out: RaceVideoItem[],
  seen: Set<string>,
  maxCount = 10
): void {
  if (!node || typeof node !== "object" || out.length >= maxCount) return;

  if (Array.isArray(node)) {
    for (const item of node) {
      if (out.length >= maxCount) break;
      collectVideoRenderers(item, out, seen, maxCount);
    }
    return;
  }

  const rec = node as Record<string, unknown>;
  if (rec.videoRenderer && typeof rec.videoRenderer === "object") {
    const vr = rec.videoRenderer as Record<string, unknown>;
    const videoId = typeof vr.videoId === "string" ? vr.videoId.trim() : "";
    if (VALID_YT_ID_RE.test(videoId) && !seen.has(videoId)) {
      const title = decodeHtmlEntities(readYtText(vr.title));
      const channelTitle = decodeHtmlEntities(
        readYtText(vr.ownerText) ||
          readYtText(vr.longBylineText) ||
          "YouTube"
      );
      const thumbs = (
        vr.thumbnail as { thumbnails?: Array<{ url?: string }> } | undefined
      )?.thumbnails;
      const thumbUrl =
        thumbs?.[thumbs.length - 1]?.url ??
        `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

      if (title) {
        seen.add(videoId);
        out.push({
          videoId,
          title,
          thumbnail: thumbUrl,
          channelTitle,
          publishedAt: "",
          isLive: false,
        });
      }
    }
    return;
  }

  for (const val of Object.values(rec)) {
    if (out.length >= maxCount) break;
    if (val && typeof val === "object") {
      collectVideoRenderers(val, out, seen, maxCount);
    }
  }
}

/**
 * Verifies that a YouTube video actually allows third-party iframe playback
 * via YouTube's official public oEmbed endpoint (returns 200 OK only for public embeddable videos,
 * avoiding false positives from localized error strings inside embed HTML JS bundles).
 */
async function isVideoEmbedPlayable(videoId: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
      {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        },
        cache: "no-store",
      }
    );
    if (res.status === 401 || res.status === 403 || res.status === 404) {
      return false;
    }
    return res.ok;
  } catch {
    return true;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Zero-API-key fallback that resolves real embeddable YouTube video IDs
 * directly from YouTube search results + official oEmbed playability checks.
 */
async function searchYouTubeWithoutKey(
  query: string,
  maxCandidates = 12
): Promise<RaceVideoItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=en&gl=US`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        // Bypass EU/region cookie consent interstitial so YouTube always returns ytInitialData
        Cookie: "CONSENT=PENDING+999; SOCS=CAESEwgDEgk0ODE3Nzk3MjQaAmVuIAEaBgiA_LyaBg",
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const html = await res.text();

    const parsed =
      extractJsonObjectAfter(html, "var ytInitialData =") ??
      extractJsonObjectAfter(html, 'window["ytInitialData"] =') ??
      extractJsonObjectAfter(html, "ytInitialData =");

    if (!parsed) return [];

    const candidates: RaceVideoItem[] = [];
    collectVideoRenderers(parsed, candidates, new Set<string>(), maxCandidates);
    return candidates;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function resolveEmbeddableAccidentVideos(
  query: string
): Promise<RaceVideoItem[]> {
  let candidates: RaceVideoItem[] = [];

  if (hasYouTubeEnv()) {
    candidates = await queryYouTubeSearch({
      q: query,
      maxResults: "6",
      order: "relevance",
      videoEmbeddable: "true",
    });
  }

  if (candidates.length === 0) {
    candidates = await searchYouTubeWithoutKey(query, 12);
  }

  if (candidates.length === 0) return [];

  // Deprioritize official FORMULA 1 channel since it frequently disables third-party iframe embedding
  const ordered = [...candidates].sort((a, b) => {
    const aOfficial =
      /^(formula\s*1|f1)$/i.test(a.channelTitle.trim()) ? 1 : 0;
    const bOfficial =
      /^(formula\s*1|f1)$/i.test(b.channelTitle.trim()) ? 1 : 0;
    return aOfficial - bOfficial;
  });

  // Check top 8 candidates in parallel via oEmbed for genuine inline iframe playability
  const topBatch = ordered.slice(0, 8);
  const checks = await Promise.all(
    topBatch.map(async (item) => ({
      item,
      playable: await isVideoEmbedPlayable(item.videoId),
    }))
  );

  const playable = checks.filter((c) => c.playable).map((c) => c.item);
  return (playable.length > 0 ? playable : topBatch).slice(0, 3);
}

function buildFallbackAccidentQueries(
  query: string,
  docQuery: string,
  circuitHint: string,
  yearHint: string
): string[] {
  const list: string[] = [query];
  if (docQuery && docQuery !== query) list.push(docQuery);
  if (yearHint && circuitHint) {
    list.push(`F1 ${yearHint} ${circuitHint} race`);
  }
  if (circuitHint) {
    list.push(`Formula 1 ${circuitHint} crash safety history`);
  }
  if (yearHint) {
    list.push(`Formula 1 ${yearHint} season highlights`);
  }
  list.push("Formula 1 safety crash evolution halo documentary");
  return Array.from(new Set(list.map((q) => q.trim()).filter(Boolean)));
}

function buildSearchLinks(
  season: number,
  raceName: string
): RaceVideoSearchLinks {
  const cleanName = raceName.trim();
  const ytSearch = (q: string) =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

  return {
    highlights: ytSearch(`Formula 1 ${season} ${cleanName} Race Highlights`),
    qualifying: ytSearch(`Formula 1 ${season} ${cleanName} Qualifying Highlights`),
    onboard: ytSearch(`Formula 1 ${season} ${cleanName} Onboard Team Radio`),
    classic: ytSearch(`Formula 1 ${season} ${cleanName} Full Review Classic`),
    officialLive: "https://www.youtube.com/@Formula1/streams",
  };
}

async function queryYouTubeSearch(params: Record<string, string>): Promise<RaceVideoItem[]> {
  const qs = new URLSearchParams({
    part: "snippet",
    type: "video",
    key: env.youtubeApiKey,
    ...params,
  });

  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${qs.toString()}`,
    { cache: "no-store" }
  );
  if (!res.ok) return [];

  const data = (await res.json()) as { items?: YouTubeSearchItem[] };
  const items = Array.isArray(data.items) ? data.items : [];

  return items
    .map((item): RaceVideoItem | null => {
      const videoId = item.id?.videoId?.trim();
      const title = item.snippet?.title?.trim();
      if (!videoId || !title) return null;
      const thumbnail =
        item.snippet?.thumbnails?.high?.url ??
        item.snippet?.thumbnails?.medium?.url ??
        item.snippet?.thumbnails?.default?.url ??
        `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      return {
        videoId,
        title: decodeHtmlEntities(title),
        thumbnail,
        channelTitle: item.snippet?.channelTitle ?? "FORMULA 1",
        publishedAt: item.snippet?.publishedAt ?? "",
        isLive: item.snippet?.liveBroadcastContent === "live",
      };
    })
    .filter((v): v is RaceVideoItem => v !== null);
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "f1-videos", 60, 60_000);
  if (rateLimited) return rateLimited;

  const { searchParams } = request.nextUrl;
  const mode = searchParams.get("mode");

  if (mode === "accident") {
    const rawQuery = (searchParams.get("q") ?? "").trim().slice(0, 140);
    const query = rawQuery || "Formula 1 crash safety history";
    const docQuery = (searchParams.get("docQ") ?? "").trim().slice(0, 140);
    const circuitHint = (searchParams.get("circuit") ?? "").trim().slice(0, 60);
    const yearHint = (searchParams.get("year") ?? "").trim().slice(0, 8);
    const altMode = searchParams.get("alt") === "1";

    const accCacheKey = `accident:${altMode ? "alt:" : ""}${query.toLowerCase()}`;
    const accCache = getCache();
    const cachedAcc = accCache.get(accCacheKey);
    if (cachedAcc && cachedAcc.expiresAt > Date.now() && cachedAcc.videos.length > 0) {
      return NextResponse.json(
        {
          configured: true,
          query,
          videos: cachedAcc.videos,
        },
        {
          headers: {
            "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        }
      );
    }

    try {
      const queries = buildFallbackAccidentQueries(
        query,
        docQuery,
        circuitHint,
        yearHint
      );
      const orderedQueries = (
        altMode && queries.length > 1
          ? [...queries.slice(1), queries[0]]
          : queries
      ).slice(0, 3);

      const startedAt = Date.now();
      let videos: RaceVideoItem[] = [];
      let matchedQuery = query;
      for (const candidateQuery of orderedQueries) {
        if (Date.now() - startedAt > 7500) break;
        const found = await resolveEmbeddableAccidentVideos(candidateQuery);
        if (found.length > 0) {
          videos = found;
          matchedQuery = candidateQuery;
          break;
        }
      }

      if (videos.length > 0) {
        if (accCache.size >= 200) {
          const oldestKey = accCache.keys().next().value;
          if (oldestKey !== undefined) accCache.delete(oldestKey);
        }
        accCache.set(accCacheKey, {
          videos,
          liveVideos: [],
          expiresAt: Date.now() + 24 * 60 * 60 * 1000,
        });
      }

      return NextResponse.json(
        {
          configured: true,
          query: matchedQuery,
          videos,
        },
        {
          headers: {
            "Cache-Control":
              videos.length > 0
                ? "public, s-maxage=86400, stale-while-revalidate=604800"
                : "no-store",
          },
        }
      );
    } catch {
      return NextResponse.json(
        {
          configured: true,
          query,
          videos: [] as RaceVideoItem[],
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  const rawSeason = Number(searchParams.get("season") ?? "2026");
  const season =
    Number.isInteger(rawSeason) && rawSeason >= 1950 && rawSeason <= 2030
      ? rawSeason
      : 2026;
  const rawName = (searchParams.get("raceName") ?? "").trim().slice(0, 80);
  const raceName = rawName || "Grand Prix";
  const includeLive = searchParams.get("live") === "1";

  const searchLinks = buildSearchLinks(season, raceName);

  if (!hasYouTubeEnv()) {
    return NextResponse.json(
      {
        configured: false,
        season,
        raceName,
        videos: [] as RaceVideoItem[],
        liveVideos: [] as RaceVideoItem[],
        searchLinks,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  }

  const cacheKey = `${season}:${raceName.toLowerCase()}:${includeLive ? "live" : "vod"}`;
  const cache = getCache();
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(
      {
        configured: true,
        season,
        raceName,
        videos: cached.videos,
        liveVideos: cached.liveVideos,
        searchLinks,
      },
      {
        headers: {
          "Cache-Control": includeLive
            ? "public, s-maxage=120, stale-while-revalidate=300"
            : "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  }

  try {
    // 1. Search official @Formula1 channel first
    let videos = await queryYouTubeSearch({
      channelId: F1_OFFICIAL_CHANNEL_ID,
      q: `${season} ${raceName}`,
      maxResults: "6",
      order: "relevance",
    });

    // 2. For classic pre-2015 races with few official uploads, broaden query with Formula 1 prefix
    if (videos.length === 0) {
      videos = await queryYouTubeSearch({
        q: `Formula 1 ${season} ${raceName} highlights`,
        maxResults: "6",
        order: "relevance",
      });
    }

    // 3. Optionally check if @Formula1 official YouTube channel is currently live (Pre-Show / Post-Show / Press Conf)
    const liveVideos = includeLive
      ? await queryYouTubeSearch({
          channelId: F1_OFFICIAL_CHANNEL_ID,
          eventType: "live",
          maxResults: "2",
        })
      : [];

    if (cache.size >= 200) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey !== undefined) cache.delete(oldestKey);
    }
    cache.set(cacheKey, {
      videos,
      liveVideos,
      expiresAt: Date.now() + (includeLive ? LIVE_TTL_MS : VIDEOS_TTL_MS),
    });

    return NextResponse.json(
      {
        configured: true,
        season,
        raceName,
        videos,
        liveVideos,
        searchLinks,
      },
      {
        headers: {
          "Cache-Control": includeLive
            ? "public, s-maxage=120, stale-while-revalidate=300"
            : "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        configured: true,
        season,
        raceName,
        videos: [] as RaceVideoItem[],
        liveVideos: [] as RaceVideoItem[],
        searchLinks,
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
