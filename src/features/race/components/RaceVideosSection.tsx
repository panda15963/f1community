"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type {
  RaceVideoItem,
  RaceVideoSearchLinks,
} from "@/app/api/f1/videos/route";
import { Card } from "@/components/common/Card";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type { Race } from "../types/race";

interface RaceVideosApiResponse {
  configured: boolean;
  videos: RaceVideoItem[];
  liveVideos: RaceVideoItem[];
  searchLinks: RaceVideoSearchLinks;
}

interface RaceVideosSectionProps {
  race: Race;
}

function buildFallbackSearchLinks(
  season: number,
  raceName: string
): RaceVideoSearchLinks {
  const yt = (q: string) =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
  return {
    highlights: yt(`Formula 1 ${season} ${raceName} Race Highlights`),
    qualifying: yt(`Formula 1 ${season} ${raceName} Qualifying Highlights`),
    onboard: yt(`Formula 1 ${season} ${raceName} Onboard Team Radio`),
    classic: yt(`Formula 1 ${season} ${raceName} Full Review Classic`),
    officialLive: "https://www.youtube.com/@Formula1/streams",
  };
}

export function RaceVideosSection({ race }: RaceVideosSectionProps) {
  const { locale, isKoreaRegion } = useI18n();
  const isKo = locale === "ko";
  const isUpcomingOrLive = race.status !== "completed";

  const fallbackLinks = useMemo(
    () => buildFallbackSearchLinks(race.season, race.name),
    [race.season, race.name]
  );

  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);
  const [videos, setVideos] = useState<RaceVideoItem[]>([]);
  const [liveVideos, setLiveVideos] = useState<RaceVideoItem[]>([]);
  const [searchLinks, setSearchLinks] =
    useState<RaceVideoSearchLinks>(fallbackLinks);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      season: String(race.season),
      raceName: race.name,
      ...(isUpcomingOrLive ? { live: "1" } : {}),
    });

    fetch(`/api/f1/videos?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<RaceVideosApiResponse>) : null))
      .then((data) => {
        if (!data || controller.signal.aborted) return;
        setConfigured(Boolean(data.configured));
        setVideos(data.videos ?? []);
        setLiveVideos(data.liveVideos ?? []);
        if (data.searchLinks) setSearchLinks(data.searchLinks);
        const firstId =
          data.liveVideos?.[0]?.videoId ?? data.videos?.[0]?.videoId ?? null;
        setSelectedVideoId(firstId);
      })
      .catch(() => {
        // Keep fallback search links cleanly
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [race.season, race.name, isUpcomingOrLive]);

  const allVideos = useMemo(
    () => [...liveVideos, ...videos],
    [liveVideos, videos]
  );

  const activeVideo =
    allVideos.find((v) => v.videoId === selectedVideoId) ??
    allVideos[0] ??
    null;

  const quickWatchCards = [
    {
      id: "highlights",
      icon: "🎬",
      titleKo: "공식 레이스 하이라이트",
      titleEn: "Official Race Highlights",
      subtitleKo: `${race.season} ${race.name} 결선 요약`,
      subtitleEn: `${race.season} ${race.name} race summary`,
      href: searchLinks.highlights,
    },
    {
      id: "qualifying",
      icon: "⏱️",
      titleKo: "예선 · 폴 랩 하이라이트",
      titleEn: "Qualifying & Pole Lap",
      subtitleKo: "Q1–Q3 예선 및 피렐리 폴 포지션 랩",
      subtitleEn: "Q1–Q3 shootout & pole position lap",
      href: searchLinks.qualifying,
    },
    {
      id: "onboard",
      icon: "🎥",
      titleKo: "온보드 & 베스트 팀 무전",
      titleEn: "Onboards & Best Team Radio",
      subtitleKo: "드라이버 시점 온보드 · 결정적 추월",
      subtitleEn: "Driver-eye onboard & top radio clips",
      href: searchLinks.onboard,
    },
    {
      id: "classic",
      icon: "📼",
      titleKo: "클래식 리뷰 · 전체 정리",
      titleEn: "Classic Review & Archive",
      subtitleKo: `${race.season} 시즌 아카이브 & 분석 영상`,
      subtitleEn: `${race.season} archival review & analysis`,
      href: searchLinks.classic,
    },
  ];

  return (
    <Card variant="default" className="space-y-5 p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-f1-border pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
              {isKo ? "OFFICIAL VIDEO HUB" : "OFFICIAL VIDEO HUB"}
            </span>
            {liveVideos.length > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-f1-red px-2 py-0.5 font-mono text-[10px] font-black text-white uppercase">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                LIVE NOW
              </span>
            ) : null}
          </div>
          <h2 className="mt-1 font-display text-lg font-black text-f1-text">
            {isKo
              ? `${race.season} ${race.name} 영상 & 공식 중계`
              : `${race.season} ${race.name} Videos & Official Watch`}
          </h2>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {isKo
              ? "Formula 1 공식 YouTube 하이라이트·온보드 영상과 지역별 합법 공식 생중계 채널을 바로 연결합니다."
              : "Watch official Formula 1 YouTube highlights, qualifying & onboards, plus regional official live broadcast links."}
          </p>
        </div>

        <a
          href={searchLinks.highlights}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-f1-red/50 bg-f1-red/10 px-3 py-1.5 font-display text-xs font-black text-f1-red uppercase transition-colors hover:bg-f1-red hover:text-white"
        >
          <span>▶</span>
          <span>{isKo ? "YouTube 공식 검색" : "Search on YouTube"}</span>
        </a>
      </div>

      {/* Official Live Broadcast & Second-Screen Bar (shown for upcoming/live races or active YT live) */}
      {isUpcomingOrLive || liveVideos.length > 0 ? (
        <div className="rounded-xl border border-f1-red/35 bg-f1-bg-alt p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-red uppercase">
                {isKo
                  ? "📡 공식 생중계 & 라이브 프리쇼 안내"
                  : "📡 OFFICIAL LIVE BROADCAST & PRE-SHOW"}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-f1-text-secondary">
                {isKo
                  ? "실제 경기 풀 생중계는 공식 중계권사(한국: 쿠팡플레이 / 글로벌: F1 TV)에서 시청할 수 있으며, @Formula1 공식 YouTube에서는 프리쇼·포스트쇼·기자회견 라이브를 무료 제공합니다."
                  : "Live race broadcasts are available via official rights holders (F1 TV / Coupang Play KR), while @Formula1 YouTube streams free Pre-Show, Post-Show & Press Conferences."}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {isKoreaRegion ? (
                <a
                  href="https://www.coupangplay.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-f1-red px-3 py-1.5 font-display text-xs font-black text-white uppercase transition-colors hover:bg-f1-red-hover"
                >
                  <span>📺</span>
                  <span>{isKo ? "쿠팡플레이 중계" : "Coupang Play KR"}</span>
                </a>
              ) : null}
              <a
                href="https://f1tv.formula1.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-display text-xs font-bold text-f1-text uppercase hover:border-f1-red hover:text-f1-red"
              >
                <span>🏁</span>
                <span>F1 TV</span>
              </a>
              <a
                href={searchLinks.officialLive}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-display text-xs font-bold text-f1-text uppercase hover:border-f1-red hover:text-f1-red"
              >
                <span>▶</span>
                <span>@Formula1 Live</span>
              </a>
              <Link
                href={ROUTES.radio}
                className="inline-flex items-center gap-1.5 rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-display text-xs font-bold text-f1-text uppercase hover:border-f1-red hover:text-f1-red"
              >
                <span>📻</span>
                <span>{isKo ? "라이브 팀 무전" : "Team Radio"}</span>
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* Embedded YouTube Player + Selectable Playlist (when YOUTUBE_API_KEY returns results) */}
      {loading ? (
        <div className="h-44 animate-pulse rounded-xl border border-f1-border bg-f1-bg-alt" />
      ) : activeVideo ? (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-f1-border bg-black">
            <div className="relative aspect-video w-full">
              <iframe
                key={activeVideo.videoId}
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeVideo.videoId)}?rel=0`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 bg-f1-bg-alt px-4 py-2.5 text-xs">
              <div className="min-w-0 flex-1">
                <div className="truncate font-display font-bold text-f1-text">
                  {activeVideo.isLive ? "🔴 [LIVE] " : ""}
                  {activeVideo.title}
                </div>
                <div className="font-mono text-[10px] text-f1-text-muted">
                  {activeVideo.channelTitle}
                </div>
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${encodeURIComponent(activeVideo.videoId)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded border border-f1-border bg-f1-surface px-2.5 py-1 font-display text-[11px] font-bold text-f1-text hover:border-f1-red hover:text-f1-red"
              >
                {isKo ? "YouTube에서 보기 ↗" : "Watch on YouTube ↗"}
              </a>
            </div>
          </div>

          {allVideos.length > 1 ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {allVideos.map((vid) => {
                const isSelected = vid.videoId === activeVideo.videoId;
                return (
                  <button
                    key={vid.videoId}
                    type="button"
                    onClick={() => setSelectedVideoId(vid.videoId)}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border p-2 text-left transition-colors",
                      isSelected
                        ? "border-f1-red bg-f1-red/10"
                        : "border-f1-border bg-f1-bg-alt hover:border-f1-red/50"
                    )}
                  >
                    <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded bg-zinc-900">
                      <Image
                        src={vid.thumbnail}
                        alt={vid.title}
                        fill
                        sizes="96px"
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="line-clamp-2 text-xs font-bold text-f1-text">
                        {vid.isLive ? "🔴 " : ""}
                        {vid.title}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[10px] text-f1-text-muted">
                        {vid.channelTitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : null}

          <p className="text-[11px] text-f1-text-muted">
            {isKo
              ? "※ 일부 F1 공식 하이라이트 영상은 FOM 저작권 정책상 외부 임베드가 제한될 수 있습니다. 재생이 제한된 경우 우측 상단 'YouTube에서 보기 ↗'를 눌러 바로 시청하세요."
              : "Note: Some official Formula 1 clips restrict external playback by FOM policy. Use 'Watch on YouTube ↗' if embed playback is blocked."}
          </p>
        </div>
      ) : null}

      {/* Always-available Official YouTube Watch Shortcuts (works for all 1950–2026 races even without API key) */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {quickWatchCards.map((card) => (
          <a
            key={card.id}
            href={card.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-3 rounded-lg border border-f1-border bg-f1-bg-alt p-3.5 transition-colors hover:border-f1-red hover:bg-f1-surface-hover"
          >
            <span className="mt-0.5 text-lg leading-none" aria-hidden="true">
              {card.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-display text-xs font-black text-f1-text group-hover:text-f1-red">
                  {isKo ? card.titleKo : card.titleEn}
                </span>
                <span className="text-xs text-f1-text-muted group-hover:text-f1-red">
                  ↗
                </span>
              </div>
              <p className="mt-0.5 line-clamp-1 text-[11px] text-f1-text-muted">
                {isKo ? card.subtitleKo : card.subtitleEn}
              </p>
            </div>
          </a>
        ))}
      </div>

      {!loading && !configured ? (
        <p className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-[11px] text-f1-text-muted">
          {isKo
            ? "ℹ️ 환경변수에 무료 Google YouTube Data API v3 키(YOUTUBE_API_KEY)를 추가하면, 이 화면에서 해당 경기의 @Formula1 공식 썸네일·임베드 플레이어·라이브 프리쇼가 자동으로 불러와집니다."
            : "ℹ️ Add a free Google YouTube Data API v3 key (YOUTUBE_API_KEY) to automatically load official @Formula1 thumbnails, in-page embeds, and live show detection here."}
        </p>
      ) : null}
    </Card>
  );
}
