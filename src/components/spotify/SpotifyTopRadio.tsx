"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { F1Logo } from "@/components/common/F1Logo";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { FloatingRadioPanel } from "@/features/radio/components/FloatingRadioPanel";
import { useFloatingRadio } from "@/features/radio/hooks/useFloatingRadio";
import { useDebounce } from "@/hooks/useDebounce";
import { ROUTES } from "@/lib/constants/routes";
import {
  F1_CURATED_SPOTIFY_PRESETS,
  type SpotifyEmbedItem,
} from "@/lib/spotify/spotifyUtils";
import { useSpotifySdk } from "@/lib/spotify/useSpotifySdk";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useSpotifyStore } from "@/stores/spotifyStore";
import { useUiStore } from "@/stores/uiStore";
import {
  SpotifyPickerTabs,
  type CatalogFilter,
  type PickerTab,
} from "./SpotifyPickerTabs";
import { useSpotifyEmbedController } from "./useSpotifyEmbedController";

type AudioMode = "spotify" | "team" | "live";

const SPOTIFY_ICON_PATH =
  "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.58 14.42c-.18.3-.56.39-.86.21-2.36-1.44-5.33-1.77-8.83-.97-.34.08-.68-.13-.76-.47-.08-.34.13-.68.47-.76 3.83-.88 7.11-.5 9.77 1.13.3.18.39.56.21.86zm1.22-2.72c-.23.37-.71.49-1.08.26-2.7-1.66-6.82-2.14-10.01-1.17-.42.13-.86-.11-.99-.53-.13-.42.11-.86.53-.99 3.65-1.11 8.19-.57 11.29 1.34.37.23.49.72.26 1.09zm.11-2.83C14.67 8.95 9.33 8.77 6.24 9.71c-.5.15-1.02-.13-1.17-.63-.15-.5.13-1.02.63-1.17 3.55-1.08 9.45-.87 13.19 1.35.45.27.6.85.33 1.3-.27.44-.86.59-1.31.31z";

function SpotifyMark({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={SPOTIFY_ICON_PATH} />
    </svg>
  );
}

function RadioWaveMark({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
      <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
      <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
      <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />
    </svg>
  );
}

function AudioEqualizer({
  colorClass,
  className,
}: {
  colorClass: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex h-3.5 items-end gap-[2px]", className)}
    >
      <span
        className={cn("f1-eq-bar h-3 w-[2.5px] rounded-full", colorClass)}
        style={{ animationDelay: "0ms" }}
      />
      <span
        className={cn("f1-eq-bar h-3.5 w-[2.5px] rounded-full", colorClass)}
        style={{ animationDelay: "180ms" }}
      />
      <span
        className={cn("f1-eq-bar h-2.5 w-[2.5px] rounded-full", colorClass)}
        style={{ animationDelay: "340ms" }}
      />
    </span>
  );
}

function TransportControls({
  isPlaying,
  onPrev,
  onToggle,
  onNext,
  variant,
  accent = "spotify",
}: {
  isPlaying: boolean;
  onPrev: () => void;
  onToggle: () => void;
  onNext: () => void;
  variant: "card" | "bar";
  accent?: "spotify" | "radio";
}) {
  const isCard = variant === "card";
  const stepCls = isCard
    ? "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-f1-text-secondary transition-colors hover:bg-black/5 hover:text-f1-text dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
    : "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-f1-text-secondary transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white";
  const playCls = isCard
    ? accent === "radio"
      ? "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-f1-red text-white shadow-md transition-transform hover:scale-105 active:scale-95"
      : "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#1DB954] text-black shadow-md transition-transform hover:scale-105 active:scale-95"
    : accent === "radio"
      ? "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-f1-red text-white transition-transform hover:scale-105 active:scale-95"
      : "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#1DB954] text-black transition-transform hover:scale-105 active:scale-95";
  const iconSize = isCard ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <>
      <button type="button" onClick={onPrev} title="Previous" aria-label="Previous" className={stepCls}>
        <svg className={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
        </svg>
      </button>

      <button
        type="button"
        onClick={onToggle}
        title={isPlaying ? "Pause" : "Play"}
        aria-label={isPlaying ? "Pause" : "Play"}
        className={playCls}
      >
        <svg
          className={cn(iconSize, !isPlaying && "ml-0.5")}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          {isPlaying ? (
            <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
          ) : (
            <path d="M8 5v14l11-7z" />
          )}
        </svg>
      </button>

      <button type="button" onClick={onNext} title="Next" aria-label="Next" className={stepCls}>
        <svg className={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" />
        </svg>
      </button>
    </>
  );
}

function dedupeItems(...lists: SpotifyEmbedItem[][]): SpotifyEmbedItem[] {
  const map = new Map<string, SpotifyEmbedItem>();
  for (const list of lists) {
    for (const item of list) map.set(`${item.type}:${item.id}`, item);
  }
  return Array.from(map.values());
}

async function fetchCatalogApi(
  filter: CatalogFilter,
  query: string,
  offset: number,
  signal?: AbortSignal
): Promise<{
  items: SpotifyEmbedItem[];
  hasMore: boolean;
  nextOffset: number;
} | null> {
  const params = new URLSearchParams({ filter, offset: String(offset) });
  if (query.trim()) params.set("q", query.trim());

  const res = await fetch(`/api/spotify/catalog?${params.toString()}`, { signal });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    items?: SpotifyEmbedItem[];
    hasMore?: boolean;
    nextOffset?: number;
  };
  const items = Array.isArray(data.items) ? data.items : [];
  return {
    items,
    hasMore: Boolean(data.hasMore),
    nextOffset: data.nextOffset ?? offset + items.length,
  };
}

export function SpotifyTopRadio() {
  const pathname = usePathname();
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const { isAuthenticated } = useAuth();
  const { openAuthModal } = useUiStore();

  const hasMobileBottomNav =
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/login") &&
    !pathname.startsWith("/signup") &&
    !pathname.startsWith("/forgot-password") &&
    !pathname.startsWith("/reset-password") &&
    !pathname.startsWith("/auth/") &&
    !pathname.startsWith("/offline");

  const {
    isCollapsed,
    isPickerOpen,
    activeItem,
    recentCustom,
    toggleCollapse,
    expand,
    openPicker,
    togglePicker,
    closePicker,
    selectItem,
    addCustomItem,
  } = useSpotifyStore();

  const {
    session,
    playlists,
    loadingSession,
    sdkReady,
    sdkIsPlaying,
    sdkTrack,
    sdkError,
    playUriViaSdk,
    toggleSdkPlay,
    prevSdkTrack,
    nextSdkTrack,
    disconnect,
    refreshSession,
  } = useSpotifySdk(isAuthenticated);

  const {
    embedHostRef,
    embedIsPlaying,
    embedReady,
    showUnlockHint,
    setShowUnlockHint,
    scheduleUnlockHint,
    pauseEmbed,
    toggleEmbedPlay,
  } = useSpotifyEmbedController({
    activeUri: activeItem.uri,
    sdkReady,
    playUriViaSdk,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const radioAudioRef = useRef<HTMLAudioElement | null>(null);
  const [radioMuted, setRadioMuted] = useState(false);

  const toggleRadioMute = () => {
    const audio = radioAudioRef.current;
    if (!audio) return;
    const next = !radioMuted;
    audio.muted = next;
    setRadioMuted(next);
  };

  const [audioMode, setAudioMode] = useState<AudioMode>("spotify");
  const [tab, setTab] = useState<PickerTab>("curated");
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>("all");
  const [catalogQuery, setCatalogQuery] = useState("");
  const debouncedQuery = useDebounce(catalogQuery, 350);
  const [catalogItems, setCatalogItems] = useState<SpotifyEmbedItem[]>(
    F1_CURATED_SPOTIFY_PRESETS
  );
  const [catalogNextOffset, setCatalogNextOffset] = useState(0);
  const [catalogHasMore, setCatalogHasMore] = useState(true);
  const [catalogLoadedKey, setCatalogLoadedKey] = useState("");
  const [catalogLoadingMore, setCatalogLoadingMore] = useState(false);
  const [oauthNotice, setOauthNotice] = useState<string | null>(null);

  const catalogLoading =
    catalogLoadedKey !== `${catalogFilter}|${debouncedQuery.trim()}`;

  const handleLoadMoreCatalog = useCallback(async () => {
    setCatalogLoadingMore(true);
    try {
      const data = await fetchCatalogApi(
        catalogFilter,
        debouncedQuery,
        catalogNextOffset
      );
      if (data) {
        setCatalogItems((prev) => dedupeItems(prev, data.items));
        setCatalogHasMore(data.hasMore);
        setCatalogNextOffset(data.nextOffset);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setCatalogLoadingMore(false);
    }
  }, [catalogFilter, debouncedQuery, catalogNextOffset]);

  useEffect(() => {
    const controller = new AbortController();
    const key = `${catalogFilter}|${debouncedQuery.trim()}`;

    fetchCatalogApi(catalogFilter, debouncedQuery, 0, controller.signal)
      .then((data) => {
        if (data) {
          setCatalogItems(data.items);
          setCatalogHasMore(data.hasMore);
          setCatalogNextOffset(data.nextOffset);
        }
        setCatalogLoadedKey(key);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setCatalogLoadedKey(key);
      });

    return () => controller.abort();
  }, [catalogFilter, debouncedQuery]);

  const queue = useMemo(
    () =>
      dedupeItems(
        F1_CURATED_SPOTIFY_PRESETS,
        catalogItems,
        recentCustom,
        playlists
      ),
    [catalogItems, recentCustom, playlists]
  );

  // Handle OAuth return query (?spotify=connected | error | ...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const status = url.searchParams.get("spotify");
    if (!status) return;

    url.searchParams.delete("spotify");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);

    queueMicrotask(() => {
      setTab("account");
      if (status === "connected") {
        setOauthNotice(null);
        void refreshSession();
      } else if (status === "unconfigured") {
        setOauthNotice(t.spotify.unconfiguredNotice);
      } else {
        setOauthNotice(
          `Spotify OAuth failed (${status}). Check Redirect URI and User Management in Spotify Developer Dashboard.`
        );
      }
    });
  }, [refreshSession, t.spotify.unconfiguredNotice]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!isPickerOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closePicker();
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePicker();
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isPickerOpen, closePicker]);

  const pauseSpotifyForRadio = useCallback(() => {
    pauseEmbed();
    if (sdkReady && sdkIsPlaying) {
      void toggleSdkPlay(activeItem.uri);
    }
  }, [pauseEmbed, sdkReady, sdkIsPlaying, toggleSdkPlay, activeItem.uri]);

  const radio = useFloatingRadio({
    audioRef: radioAudioRef,
    enabledTeam: audioMode === "team",
    enabledLive: audioMode === "live",
    onBeforePlay: pauseSpotifyForRadio,
  });

  const isPlaying = sdkReady ? sdkIsPlaying : embedIsPlaying;
  const displayTitle = sdkReady && sdkTrack ? sdkTrack.name : activeItem.title;
  const displaySubtitle =
    sdkReady && sdkTrack ? sdkTrack.artist : activeItem.subtitle;

  const isRadioMode = audioMode !== "spotify";
  const barIsPlaying =
    audioMode === "spotify"
      ? isPlaying
      : radio.playingSource === audioMode && radio.isPlaying;

  const barTitle =
    audioMode === "spotify"
      ? displayTitle
      : audioMode === "team"
        ? radio.activeTeamClip
          ? `#${radio.activeTeamClip.driverNumber} ${radio.activeTeamClip.driverCode} · ${radio.activeTeamClip.driverName}`
          : t.radio.tabTeam
        : radio.activeLiveStation?.name ?? t.radio.tabLive;

  const barSubtitle =
    audioMode === "spotify"
      ? displaySubtitle
      : audioMode === "team"
        ? radio.activeTeamClip?.teamName ?? "OpenF1 Team Radio"
        : radio.activeLiveStation
          ? `${radio.activeLiveStation.country} · ${radio.activeLiveStation.codec}`
          : "Live FM / Web Radio";

  const handleTogglePlay = () => {
    radio.stopAudio();
    if (sdkReady) {
      pauseEmbed();
      void toggleSdkPlay(activeItem.uri).then((ok) => {
        if (!ok) openPicker();
      });
      return;
    }
    toggleEmbedPlay(openPicker);
  };

  const handleStep = (direction: -1 | 1) => {
    radio.stopAudio();
    if (sdkReady && sdkTrack) {
      void (direction === -1 ? prevSdkTrack() : nextSdkTrack());
      return;
    }
    if (queue.length === 0) return;
    const idx = queue.findIndex(
      (item) => item.id === activeItem.id && item.type === activeItem.type
    );
    const nextItem =
      queue[((idx === -1 ? 0 : idx) + direction + queue.length) % queue.length];
    if (nextItem) selectItem(nextItem, isPickerOpen);
  };

  const handlePickItem = (item: SpotifyEmbedItem) => {
    radio.stopAudio();
    const sameUri = item.uri === activeItem.uri;
    selectItem(item, true);
    if (sdkReady) {
      if (sameUri) void playUriViaSdk(item.uri);
      return;
    }
    if (sameUri) {
      handleTogglePlay();
      return;
    }
    scheduleUnlockHint();
  };

  return (
    <aside
      ref={containerRef}
      aria-label={t.spotify.title}
      className={cn(
        "fixed right-3 md:right-5 md:bottom-5",
        hasMobileBottomNav
          ? "bottom-[calc(4.75rem+var(--f1-safe-bottom))]"
          : "bottom-[calc(0.75rem+var(--f1-safe-bottom))]",
        isPickerOpen && !isCollapsed ? "z-[42]" : "z-[39]",
        isCollapsed ? "w-auto" : "left-3 sm:left-auto sm:w-[400px]"
      )}
    >
      {/* Persistent shared HTML5 Audio for F1 Team Radio & Live General Radio */}
      <audio
        ref={radioAudioRef}
        preload="none"
        onTimeUpdate={(e) => radio.setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => radio.setDuration(e.currentTarget.duration || 0)}
        onPlaying={() => {
          radio.setIsPlaying(true);
          radio.setIsBuffering(false);
        }}
        onWaiting={() => radio.setIsBuffering(true)}
        onPause={() => {
          radio.setIsPlaying(false);
          radio.setIsBuffering(false);
        }}
        onEnded={radio.handleEnded}
        onError={(e) => {
          if (
            !e.currentTarget.getAttribute("src") ||
            radio.isTryingFallbacksRef.current
          ) {
            return;
          }
          radio.setIsPlaying(false);
          radio.setIsBuffering(false);
          radio.setAudioError(
            isKo
              ? "오디오 스트림을 재생할 수 없습니다. 다른 항목을 선택해 주세요."
              : "Audio stream could not be played. Try another channel."
          );
        }}
      />

      {/* Upward Unified Audio Popup */}
      <div
        aria-hidden={!(isPickerOpen && !isCollapsed)}
        className={cn(
          "absolute right-0 bottom-full left-0 mb-2.5 flex max-h-[calc(100dvh-10.5rem-var(--f1-safe-top)-var(--f1-safe-bottom))] flex-col overflow-hidden rounded-2xl border border-f1-border bg-f1-surface/98 text-f1-text shadow-[0_20px_50px_rgba(15,15,25,0.2)] backdrop-blur-xl transition-all sm:left-auto sm:w-[400px] md:max-h-[calc(100dvh-6rem)] dark:border-f1-carbon-border dark:bg-f1-carbon/98 dark:shadow-[0_24px_56px_rgba(0,0,0,0.6)]",
          isRadioMode
            ? "border-t-2 border-t-f1-red"
            : "border-t-2 border-t-[#1DB954]",
          isPickerOpen && !isCollapsed
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -z-10 translate-y-2 opacity-0 shadow-none"
        )}
      >
        {/* Popup Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-f1-border bg-f1-bg-alt px-4 py-2.5 text-f1-text transition-colors dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-white">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "f1-live-dot h-2 w-2 rounded-full",
                isRadioMode ? "bg-f1-red" : "bg-[#1DB954]"
              )}
            />
            <span className="font-display text-xs font-black tracking-wider uppercase">
              {isRadioMode
                ? audioMode === "team"
                  ? t.radio.tabTeam
                  : t.radio.tabLive
                : t.spotify.title}
            </span>
            {!isRadioMode && sdkReady ? (
              <span className="rounded bg-[#1DB954]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-700 dark:bg-[#1DB954]/20 dark:text-[#1DB954]">
                SDK READY
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-1">
            {isRadioMode ? (
              <Link
                href={ROUTES.radio}
                onClick={closePicker}
                title={isKo ? "전체 화면으로 보기" : "Open full Radio page"}
                aria-label={isKo ? "전체 화면으로 보기" : "Open full Radio page"}
                className="inline-flex h-7 w-7 items-center justify-center rounded font-mono text-xs text-f1-text-muted transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                ↗
              </Link>
            ) : null}
            <button
              type="button"
              onClick={closePicker}
              aria-label={t.spotify.close}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-f1-text-muted transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {/* Audio Source Switcher */}
          <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-[11px] font-black tracking-wide uppercase">
            <button
              type="button"
              onClick={() => setAudioMode("spotify")}
              className={cn(
                "inline-flex cursor-pointer items-center justify-center gap-1 rounded-md py-1.5 transition-colors",
                audioMode === "spotify"
                  ? "bg-[#1DB954] text-black"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              <SpotifyMark className="h-3.5 w-3.5 shrink-0" />
              <span>Spotify</span>
            </button>
            <button
              type="button"
              onClick={() => setAudioMode("team")}
              className={cn(
                "inline-flex cursor-pointer items-center justify-center gap-1 rounded-md py-1.5 transition-colors",
                audioMode === "team"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              <RadioWaveMark className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{isKo ? "F1 무전" : "F1 Radio"}</span>
            </button>
            <button
              type="button"
              onClick={() => setAudioMode("live")}
              className={cn(
                "inline-flex cursor-pointer items-center justify-center gap-1 rounded-md py-1.5 transition-colors",
                audioMode === "live"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              <RadioWaveMark className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{isKo ? "일반 라디오" : "Live FM"}</span>
            </button>
          </div>

          {audioMode !== "spotify" ? (
            <FloatingRadioPanel mode={audioMode} radio={radio} />
          ) : null}

          {/* Spotify Panel (kept mounted to preserve Embed iframe playback state) */}
          <div className={cn(audioMode !== "spotify" && "hidden")}>
            {showUnlockHint && !sdkReady ? (
              <div className="mb-2.5 flex items-center justify-between gap-2 rounded-md border border-[#1DB954]/50 bg-[#1DB954]/12 px-3 py-2 text-[11px] font-semibold text-emerald-700 dark:text-[#1DB954]">
                <span>🔊 {t.spotify.audioUnlockHint}</span>
                <button
                  type="button"
                  onClick={() => setShowUnlockHint(false)}
                  className="cursor-pointer opacity-75 hover:opacity-100"
                  aria-label={t.spotify.close}
                >
                  ✕
                </button>
              </div>
            ) : null}

            {sdkError ? (
              <div className="mb-2.5 rounded-md border border-f1-red/40 bg-f1-red/10 px-3 py-2 text-[11px] font-medium text-f1-red">
                {sdkError}
              </div>
            ) : null}

            {/* Custom Now Playing Card + Background Embed Engine */}
            <div className="relative mb-3 overflow-hidden rounded-xl border border-[#1DB954]/35 shadow-sm dark:border-[#1DB954]/40">
              <div className="relative z-10 flex items-center gap-3.5 bg-gradient-to-br from-[#edf9f1] via-f1-surface to-f1-bg-alt p-3.5 text-f1-text transition-colors dark:from-[#0f291b] dark:via-[#141a18] dark:to-[#15151e] dark:text-white">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#1DB954]/40 bg-[#0b100e] p-2.5 shadow-md">
                  <F1Logo variant="onDark" className="h-auto w-full opacity-95" />
                  {isPlaying ? (
                    <span className="absolute right-1.5 bottom-1.5 rounded bg-black/75 px-1 py-0.5">
                      <AudioEqualizer colorClass="bg-[#1DB954]" className="h-3" />
                    </span>
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-display text-sm font-black leading-tight text-f1-text dark:text-white">
                        {displayTitle}
                      </div>
                      {displaySubtitle ? (
                        <div className="mt-0.5 truncate text-xs text-f1-text-secondary dark:text-zinc-300">
                          {displaySubtitle}
                        </div>
                      ) : null}
                    </div>
                    <a
                      href={`https://open.spotify.com/${activeItem.type}/${activeItem.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open in Spotify"
                      aria-label="Open in Spotify"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1DB954]/12 text-[#1DB954] transition-opacity hover:opacity-80"
                    >
                      <SpotifyMark className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1DB954]/35 bg-[#1DB954]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-[#1DB954]">
                      {isPlaying ? (
                        <span className="f1-live-dot h-1.5 w-1.5 rounded-full bg-[#1DB954]" />
                      ) : null}
                      <span>
                        {isPlaying
                          ? "ON AIR"
                          : sdkReady
                            ? "SDK"
                            : embedReady
                              ? "Preview"
                              : "Loading"}
                      </span>
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <TransportControls
                        variant="card"
                        accent="spotify"
                        isPlaying={isPlaying}
                        onPrev={() => handleStep(-1)}
                        onToggle={handleTogglePlay}
                        onNext={() => handleStep(1)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div
                aria-hidden={!(showUnlockHint && !sdkReady)}
                className={cn(
                  showUnlockHint && !sdkReady
                    ? "relative z-10 border-t border-f1-border bg-f1-bg-alt dark:border-f1-carbon-border"
                    : "pointer-events-none absolute inset-0 z-0 opacity-0"
                )}
              >
                <div ref={embedHostRef} className="min-h-[80px] w-full" />
              </div>
            </div>

            <SpotifyPickerTabs
              tab={tab}
              onChangeTab={setTab}
              activeItem={activeItem}
              recentCustom={recentCustom}
              catalogQuery={catalogQuery}
              onChangeCatalogQuery={setCatalogQuery}
              catalogFilter={catalogFilter}
              onChangeCatalogFilter={setCatalogFilter}
              catalogItems={catalogItems}
              catalogLoading={catalogLoading}
              catalogHasMore={catalogHasMore}
              catalogLoadingMore={catalogLoadingMore}
              onLoadMoreCatalog={handleLoadMoreCatalog}
              onPickItem={handlePickItem}
              onAddCustomItem={addCustomItem}
              isAuthenticated={isAuthenticated}
              onOpenSignIn={() => {
                closePicker();
                openAuthModal("login");
              }}
              oauthNotice={oauthNotice}
              loadingSession={loadingSession}
              session={session}
              sdkReady={sdkReady}
              playlists={playlists}
              onPlayUriViaSdk={playUriViaSdk}
              onDisconnect={disconnect}
            />
          </div>
        </div>
      </div>

      {/* Bottom-Right Floating Unified Audio Capsule OR Collapsed Icon FAB */}
      {isCollapsed ? (
        <button
          type="button"
          onClick={expand}
          title={t.spotify.expand}
          aria-label={t.spotify.expand}
          className={cn(
            "relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border bg-f1-surface/95 shadow-[0_10px_28px_rgba(15,15,25,0.18)] backdrop-blur-xl transition-all hover:scale-105 active:scale-95 dark:bg-f1-carbon/95 dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]",
            isRadioMode
              ? "border-f1-red/80 text-f1-red"
              : "border-[#1DB954]/80 text-[#1DB954]"
          )}
        >
          {barIsPlaying ? (
            <AudioEqualizer
              colorClass={isRadioMode ? "bg-f1-red" : "bg-[#1DB954]"}
              className="h-4"
            />
          ) : isRadioMode ? (
            <RadioWaveMark className="h-5 w-5" />
          ) : (
            <SpotifyMark className="h-5 w-5" />
          )}
          {barIsPlaying ? (
            <span
              className={cn(
                "f1-live-dot absolute top-1 right-1 h-2 w-2 rounded-full",
                isRadioMode ? "bg-f1-red" : "bg-[#1DB954]"
              )}
            />
          ) : null}
        </button>
      ) : (
        <div
          className={cn(
            "flex h-12 items-center justify-between gap-2 rounded-2xl border bg-f1-surface/95 px-3 text-f1-text shadow-[0_12px_32px_rgba(15,15,25,0.16)] backdrop-blur-xl transition-colors dark:bg-f1-carbon/95 dark:text-white dark:shadow-[0_14px_36px_rgba(0,0,0,0.5)]",
            isPickerOpen || barIsPlaying
              ? isRadioMode
                ? "border-f1-red/85"
                : "border-[#1DB954]/85"
              : isRadioMode
                ? "border-f1-border hover:border-f1-red/60 dark:border-f1-carbon-border"
                : "border-f1-border hover:border-[#1DB954]/60 dark:border-f1-carbon-border"
          )}
        >
          <button
            type="button"
            onClick={togglePicker}
            aria-expanded={isPickerOpen}
            title={t.spotify.chooseList}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-left transition-colors hover:bg-f1-bg-alt dark:hover:bg-white/5"
          >
            <span
              className={cn(
                "relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                isRadioMode
                  ? "bg-f1-red/12 text-f1-red"
                  : "bg-[#1DB954]/12 text-[#1DB954]"
              )}
            >
              {barIsPlaying ? (
                <AudioEqualizer
                  colorClass={isRadioMode ? "bg-f1-red" : "bg-[#1DB954]"}
                />
              ) : isRadioMode ? (
                <RadioWaveMark className="h-4 w-4" />
              ) : (
                <SpotifyMark className="h-4 w-4" />
              )}
            </span>

            <div className="min-w-0 flex-1 leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-display text-xs font-bold text-f1-text dark:text-white">
                  {barTitle}
                </span>
                {!isRadioMode && sdkReady ? (
                  <span className="shrink-0 rounded bg-[#1DB954]/15 px-1 py-0.2 font-mono text-[8px] font-bold text-emerald-700 dark:bg-[#1DB954]/20 dark:text-[#1DB954]">
                    SDK
                  </span>
                ) : isRadioMode ? (
                  <span className="shrink-0 rounded bg-f1-red/15 px-1 py-0.2 font-mono text-[8px] font-bold text-f1-red uppercase">
                    {audioMode === "team" ? "F1" : "FM"}
                  </span>
                ) : null}
              </div>
              {barSubtitle ? (
                <div className="truncate text-[10px] text-f1-text-muted dark:text-zinc-400">
                  {barSubtitle}
                </div>
              ) : null}
            </div>

            <span className="shrink-0 font-mono text-[10px] text-f1-text-muted dark:text-zinc-400">
              {isPickerOpen ? "▼" : "▲"}
            </span>
          </button>

          <span className="h-5 w-px shrink-0 bg-f1-border dark:bg-f1-carbon-border" />

          <div className="flex shrink-0 items-center gap-1">
            {/* Hide duplicate Spotify transport buttons when popup card is already open */}
            {!(isPickerOpen && !isRadioMode) ? (
              <TransportControls
                variant="bar"
                accent={isRadioMode ? "radio" : "spotify"}
                isPlaying={barIsPlaying}
                onPrev={() =>
                  audioMode === "spotify"
                    ? handleStep(-1)
                    : radio.stepForMode(audioMode, -1)
                }
                onToggle={() =>
                  audioMode === "spotify"
                    ? handleTogglePlay()
                    : radio.togglePlayForMode(audioMode)
                }
                onNext={() =>
                  audioMode === "spotify"
                    ? handleStep(1)
                    : radio.stepForMode(audioMode, 1)
                }
              />
            ) : (
              <button
                type="button"
                onClick={closePicker}
                className="cursor-pointer rounded-md px-2 py-1 font-display text-[11px] font-bold text-f1-text-secondary transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {isKo ? "접기" : "Hide"}
              </button>
            )}

            {isRadioMode ? (
              <button
                type="button"
                onClick={toggleRadioMute}
                title={
                  radioMuted
                    ? isKo
                      ? "음소거 해제"
                      : "Unmute"
                    : isKo
                      ? "음소거"
                      : "Mute"
                }
                aria-label={radioMuted ? "Unmute" : "Mute"}
                className={cn(
                  "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-xs transition-colors hover:bg-f1-chip dark:hover:bg-white/10",
                  radioMuted
                    ? "text-f1-red"
                    : "text-f1-text-secondary dark:text-zinc-300"
                )}
              >
                {radioMuted ? "🔇" : "🔊"}
              </button>
            ) : null}

            <button
              type="button"
              onClick={toggleCollapse}
              title={t.spotify.minimize}
              aria-label={t.spotify.minimize}
              className="ml-0.5 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-f1-text-muted transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <span className="font-mono text-sm leading-none">−</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
