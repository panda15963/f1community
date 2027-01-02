"use client";

import { useEffect, useState } from "react";
import type { RaceVideoItem } from "@/app/api/f1/videos/route";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type { AccidentMapEvent } from "../data/accidentMapCoords";

interface AccidentVideoResponse {
  configured: boolean;
  query: string;
  videos: RaceVideoItem[];
}

const accidentVideoCache = new Map<string, AccidentVideoResponse>();

interface AccidentSpotVideoCardProps {
  event: AccidentMapEvent;
  circuitNameEn?: string;
}

export function AccidentSpotVideoCard({
  event,
  circuitNameEn = "",
}: AccidentSpotVideoCardProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [payload, setPayload] = useState<AccidentVideoResponse | null>(() => {
    return accidentVideoCache.get(event.videoQuery) ?? null;
  });
  const [loading, setLoading] = useState<boolean>(
    () => !accidentVideoCache.has(event.videoQuery)
  );
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [altAttempt, setAltAttempt] = useState(0);

  useEffect(() => {
    const query = event.videoQuery;
    const docQ = event.videoDocQuery;
    const yearStr = String(event.year);
    const circuit = circuitNameEn.split("(")[0].trim();

    const cacheKey = altAttempt > 0 ? `alt:${query}` : query;
    const cached = accidentVideoCache.get(cacheKey);
    if (cached && cached.videos.length > 0) {
      let active = true;
      queueMicrotask(() => {
        if (!active) return;
        setPayload(cached);
        setSelectedVideoId(cached.videos[0]?.videoId ?? null);
        setLoading(false);
      });
      return () => {
        active = false;
      };
    }

    const controller = new AbortController();
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      setLoading(true);
      setPayload(null);
      setSelectedVideoId(null);
    });

    const fetchVideos = async (useAlt: boolean): Promise<AccidentVideoResponse | null> => {
      const params = new URLSearchParams({
        mode: "accident",
        q: query,
        docQ,
        year: yearStr,
        ...(circuit ? { circuit } : {}),
        ...(useAlt ? { alt: "1" } : {}),
      });
      const res = await fetch(`/api/f1/videos?${params.toString()}`, {
        signal: controller.signal,
      });
      if (!res.ok) return null;
      return (await res.json()) as AccidentVideoResponse;
    };

    void (async () => {
      try {
        let data = await fetchVideos(altAttempt > 0);
        // Automatically retry with broader/alternate query if first lookup returned 0 videos
        if (active && (!data || data.videos.length === 0)) {
          data = await fetchVideos(true);
        }
        if (!active) return;
        if (data && data.videos.length > 0) {
          accidentVideoCache.set(cacheKey, data);
          setPayload(data);
          setSelectedVideoId(data.videos[0]?.videoId ?? null);
        } else {
          setPayload(data);
        }
      } catch {
        // Ignore abort; leave retry button available on offline error
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [event.videoQuery, event.videoDocQuery, event.year, circuitNameEn, altAttempt]);

  const videos = payload?.videos ?? [];
  const activeVideo =
    videos.find((v) => v.videoId === selectedVideoId) ?? videos[0] ?? null;
  const isFatalOrMemorial =
    event.source === "memorial" || event.category === "fatality";

  return (
    <div className="space-y-2.5 border-b border-f1-border bg-f1-bg-alt/70 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
            🎬 {isKo ? "선택 지점 사고 영상" : "INCIDENT VIDEO"}
          </span>
          <span className="break-words whitespace-normal font-mono text-[10px] font-bold text-amber-600 dark:text-amber-300">
            🎯 {isKo ? event.spotNameKo : event.spotNameEn}
          </span>
        </div>
        <span className="font-mono text-[10px] font-bold text-f1-text-muted">
          {event.date}
        </span>
      </div>

      <div className="break-words whitespace-normal font-display text-xs leading-snug font-black text-f1-text">
        {isKo ? event.titleKo : event.titleEn}
      </div>

      {/* Direct Inline 16:9 YouTube Video Player */}
      {loading ? (
        <div className="flex aspect-video w-full animate-pulse flex-col items-center justify-center gap-1.5 rounded-lg border border-f1-border bg-black/80 font-mono text-[11px] text-zinc-300">
          <span>
            🎬{" "}
            {isKo
              ? "관련 사고 영상을 불러오는 중..."
              : "Loading incident video..."}
          </span>
        </div>
      ) : activeVideo ? (
        <div className="overflow-hidden rounded-lg border border-f1-border bg-black">
          <div className="relative aspect-video w-full">
            <iframe
              key={activeVideo.videoId}
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeVideo.videoId)}?rel=0&modestbranding=1`}
              title={activeVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 bg-f1-surface px-3 py-2 text-[11px]">
            <div className="min-w-0 flex-1">
              <div className="break-words whitespace-normal font-display leading-snug font-bold text-f1-text">
                {activeVideo.title}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-f1-text-muted">
                {activeVideo.channelTitle}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAltAttempt((prev) => prev + 1)}
              className="shrink-0 cursor-pointer rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-bold text-f1-text-secondary transition-colors hover:border-f1-red hover:text-f1-red"
            >
              {isKo ? "다른 영상 ↻" : "Other Video ↻"}
            </button>
          </div>

          {videos.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-f1-border bg-f1-bg-alt px-2.5 py-2">
              <span className="font-mono text-[10px] font-bold text-f1-text-muted">
                {isKo ? "다른 각도/영상:" : "Clips:"}
              </span>
              {videos.map((vid, idx) => {
                const isActive = vid.videoId === activeVideo.videoId;
                return (
                  <button
                    key={vid.videoId}
                    type="button"
                    onClick={() => setSelectedVideoId(vid.videoId)}
                    className={cn(
                      "cursor-pointer rounded border px-2 py-0.5 font-mono text-[10px] font-bold transition-colors",
                      isActive
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-border bg-f1-surface text-f1-text-secondary hover:border-f1-red/60 hover:text-f1-text"
                    )}
                  >
                    {isKo ? `영상 ${idx + 1}` : `Clip ${idx + 1}`}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border border-f1-border bg-[#0E111A] p-4 text-center text-white">
          <div className="text-xs font-semibold text-zinc-300">
            {isKo
              ? "영상을 불러오지 못했습니다. 다른 관련 영상을 바로 찾아볼까요?"
              : "Could not load video. Try fetching an alternate clip."}
          </div>
          <button
            type="button"
            onClick={() => setAltAttempt((prev) => prev + 1)}
            className="cursor-pointer rounded-md border border-f1-red bg-f1-red px-3 py-1.5 font-mono text-[11px] font-bold text-white transition-opacity hover:opacity-90"
          >
            {isKo ? "↻ 다른 관련 영상 불러오기" : "↻ Load Another Video"}
          </button>
        </div>
      )}

      {isFatalOrMemorial ? (
        <p className="text-[10px] leading-snug text-f1-text-muted">
          {isKo
            ? "※ 역사적 추모 및 F1 안전 공학 발전 기록 보존 목적의 참고 영상입니다."
            : "※ Archival footage shared respectfully for historical remembrance and F1 safety education."}
        </p>
      ) : null}
    </div>
  );
}
