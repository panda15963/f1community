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
