"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Button } from "@/components/common/Button";
import { F1Logo } from "@/components/common/F1Logo";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { FloatingRadioPanel } from "@/features/radio/components/FloatingRadioPanel";
import { useFloatingRadio } from "@/features/radio/hooks/useFloatingRadio";
import { useDebounce } from "@/hooks/useDebounce";
import { ROUTES } from "@/lib/constants/routes";
import {
  F1_CURATED_SPOTIFY_PRESETS,
  parseSpotifyInput,
  type SpotifyEmbedItem,
} from "@/lib/spotify/spotifyUtils";
import { useSpotifySdk } from "@/lib/spotify/useSpotifySdk";
import {
  openInAppAuthBrowser,
  supportsNativeInAppOAuth,
} from "@/features/auth/services/authService";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useSpotifyStore } from "@/stores/spotifyStore";
import { useUiStore } from "@/stores/uiStore";

interface SpotifyEmbedController {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  destroy?: () => void;
  addListener: (
    event: string,
    cb: (event: { data?: { isPaused?: boolean } }) => void
  ) => void;
}

interface SpotifyIframeApi {
  createController: (
    element: HTMLElement,
    options: { uri: string; width: string | number; height: number },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void;
    __spotifyIframeApi?: SpotifyIframeApi;
  }
}

type AudioMode = "spotify" | "team" | "live";
type PickerTab = "curated" | "custom" | "account";
type CatalogFilter = "all" | "track" | "playlist" | "show";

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
    ? "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-f1-text-secondary transition-colors hover:bg-f1-red/10 hover:text-f1-text dark:text-white/90 dark:hover:bg-white/15 dark:hover:text-white"
    : "inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-f1-text-secondary transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white";
  const playCls = isCard
    ? "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-f1-red text-white shadow-md transition-transform hover:scale-105 active:scale-95 dark:bg-white dark:text-[#9e0500]"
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

  const hasMobileBottomNav =
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/login") &&
    !pathname.startsWith("/signup") &&
    !pathname.startsWith("/forgot-password") &&
    !pathname.startsWith("/reset-password") &&
    !pathname.startsWith("/auth/") &&
    !pathname.startsWith("/offline");
  const { openAuthModal } = useUiStore();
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

  const containerRef = useRef<HTMLDivElement>(null);
  const embedHostRef = useRef<HTMLDivElement>(null);
  const radioAudioRef = useRef<HTMLAudioElement | null>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);
  const loadedUriRef = useRef<string>(activeItem.uri);
  const embedUnlockedRef = useRef(false);
  const unlockCheckTimerRef = useRef<number | null>(null);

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

  const catalogLoading =
    catalogLoadedKey !== `${catalogFilter}|${debouncedQuery.trim()}`;

  const [embedIsPlaying, setEmbedIsPlaying] = useState(false);
  const [embedReady, setEmbedReady] = useState(false);
  const [showUnlockHint, setShowUnlockHint] = useState(false);
  const [customUrl, setCustomUrl] = useState("");
  const [customError, setCustomError] = useState<string | null>(null);
  const [oauthNotice, setOauthNotice] = useState<string | null>(null);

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

  // Mount official Spotify Embed iFrame API once into an imperative child slot
  useEffect(() => {
    const host = embedHostRef.current;
    if (!host) return;

    let cancelled = false;
    let mountedController: SpotifyEmbedController | null = null;

    const applyPlaybackState = (isPaused: boolean) => {
      const nowPlaying = !isPaused;
      setEmbedIsPlaying(nowPlaying);
      if (nowPlaying) {
        embedUnlockedRef.current = true;
        setShowUnlockHint(false);
      }
    };

    const handleWindowMessage = (event: MessageEvent) => {
      if (event.origin !== "https://open.spotify.com") return;
      const raw = event.data as
        | {
            type?: string;
            payload?: { isPaused?: boolean };
            data?: { isPaused?: boolean };
          }
        | undefined;
      if (raw?.type !== "playback_update") return;
      const paused = raw.payload?.isPaused ?? raw.data?.isPaused;
      if (typeof paused === "boolean") applyPlaybackState(paused);
    };
    window.addEventListener("message", handleWindowMessage);

    const sanitizeEmbedIframe = () => {
      const iframeEl = embedHostRef.current?.querySelector("iframe");
      if (!iframeEl) return;
      // Block `encrypted-media` on Embed iframe to prevent Windows HDCP monitor flicker on track switches
      const desiredAllow =
        "autoplay; clipboard-write; encrypted-media 'none'";
      if (iframeEl.getAttribute("allow") !== desiredAllow) {
        iframeEl.setAttribute("allow", desiredAllow);
      }
      if (!iframeEl.dataset.allowApplied) {
        const rawSrc = iframeEl.getAttribute("src");
        if (rawSrc) {
          iframeEl.dataset.allowApplied = "1";
          try {
            const nextUrl = new URL(rawSrc);
            nextUrl.searchParams.set("utm_source", "generator");
            iframeEl.src = nextUrl.toString();
          } catch {
            iframeEl.src = rawSrc;
          }
        }
      }
    };

    const iframeObserver = new MutationObserver(sanitizeEmbedIframe);
    iframeObserver.observe(host, { childList: true, subtree: true });

    const mountController = (api: SpotifyIframeApi) => {
      if (cancelled || !embedHostRef.current || mountedController) return;
      const slot = document.createElement("div");
      embedHostRef.current.replaceChildren(slot);

      api.createController(
        slot,
        { uri: loadedUriRef.current, width: "100%", height: 80 },
        (controller) => {
          if (cancelled) {
            controller.destroy?.();
            return;
          }
          mountedController = controller;
          controllerRef.current = controller;
          setEmbedReady(true);
          sanitizeEmbedIframe();

          controller.addListener("playback_update", (event) => {
            if (typeof event.data?.isPaused === "boolean") {
              applyPlaybackState(event.data.isPaused);
            }
          });
        }
      );

      sanitizeEmbedIframe();
    };

    if (window.__spotifyIframeApi) {
      mountController(window.__spotifyIframeApi);
    } else {
      const prevCallback = window.onSpotifyIframeApiReady;
      window.onSpotifyIframeApiReady = (api) => {
        window.__spotifyIframeApi = api;
        prevCallback?.(api);
        mountController(api);
      };

      if (!document.getElementById("spotify-iframe-api")) {
        const script = document.createElement("script");
        script.id = "spotify-iframe-api";
        script.src = "https://open.spotify.com/embed/iframe-api/v1";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      iframeObserver.disconnect();
      window.removeEventListener("message", handleWindowMessage);
      if (unlockCheckTimerRef.current) {
        window.clearTimeout(unlockCheckTimerRef.current);
      }
      mountedController?.destroy?.();
      if (controllerRef.current === mountedController) {
        controllerRef.current = null;
      }
      host.replaceChildren();
    };
  }, []);

  // Keep Embed or SDK synced when activeItem changes
  useEffect(() => {
    if (loadedUriRef.current === activeItem.uri) return;
    loadedUriRef.current = activeItem.uri;

    if (sdkReady) {
      controllerRef.current?.pause();
      void playUriViaSdk(activeItem.uri);
      return;
    }

    if (controllerRef.current) {
      controllerRef.current.loadUri(activeItem.uri);
      controllerRef.current.play();
    }
  }, [activeItem.uri, sdkReady, playUriViaSdk]);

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

  const scheduleUnlockHint = () => {
    if (embedUnlockedRef.current) return;
    if (unlockCheckTimerRef.current) {
      window.clearTimeout(unlockCheckTimerRef.current);
    }
    unlockCheckTimerRef.current = window.setTimeout(() => {
      if (!embedUnlockedRef.current) setShowUnlockHint(true);
    }, 700);
  };

  const pauseSpotifyForRadio = useCallback(() => {
    controllerRef.current?.pause();
    if (sdkReady && sdkIsPlaying) {
      void toggleSdkPlay(activeItem.uri);
    }
  }, [sdkReady, sdkIsPlaying, toggleSdkPlay, activeItem.uri]);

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
      controllerRef.current?.pause();
      void toggleSdkPlay(activeItem.uri).then((ok) => {
        if (!ok) openPicker();
      });
      return;
    }

    if (!controllerRef.current) {
      openPicker();
      return;
    }
    if (embedIsPlaying) {
      controllerRef.current.pause();
      return;
    }

    if (embedUnlockedRef.current) {
      controllerRef.current.togglePlay();
    } else {
      controllerRef.current.play();
      openPicker();
      scheduleUnlockHint();
    }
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
    const nextItem = queue[((idx === -1 ? 0 : idx) + direction + queue.length) % queue.length];
    if (nextItem) selectItem(nextItem, isPickerOpen);
  };

  const handleBarTogglePlay = () => {
    if (audioMode === "spotify") {
      handleTogglePlay();
    } else {
      radio.togglePlayForMode(audioMode);
    }
  };

  const handleBarStep = (direction: -1 | 1) => {
    if (audioMode === "spotify") {
      handleStep(direction);
    } else {
      radio.stepForMode(audioMode, direction);
    }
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

  const handleCustomSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseSpotifyInput(customUrl);
    if (!parsed) {
      setCustomError(t.spotify.customInvalid);
      return;
    }
    setCustomError(null);
    addCustomItem(parsed);
    setCustomUrl("");
  };

  return (
    <aside
      ref={containerRef}
      aria-label={t.spotify.title}
      className={cn(
        "fixed right-3 md:right-5 md:bottom-5",
        hasMobileBottomNav
          ? "bottom-[calc(4.75rem+max(env(safe-area-inset-bottom),var(--safe-area-inset-bottom,0px)))]"
          : "bottom-[calc(0.75rem+max(env(safe-area-inset-bottom),var(--safe-area-inset-bottom,0px)))]",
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

      {/* Upward Unified Audio Popup (Spotify + F1 Team Radio + Live Radio) */}
      <div
        aria-hidden={!(isPickerOpen && !isCollapsed)}
        className={cn(
          "absolute right-0 bottom-full left-0 mb-2 flex max-h-[calc(100dvh-10.5rem-max(env(safe-area-inset-top),var(--safe-area-inset-top,0px))-max(env(safe-area-inset-bottom),var(--safe-area-inset-bottom,0px)))] flex-col overflow-hidden rounded-tr-2xl rounded-b-xl rounded-tl-md border border-f1-border border-t-2 bg-f1-surface text-f1-text shadow-[0_16px_40px_rgba(15,15,25,0.16)] transition-all sm:left-auto sm:w-[400px] md:max-h-[calc(100dvh-6rem)] dark:border-f1-carbon-border dark:shadow-2xl",
          isRadioMode ? "border-t-f1-red" : "border-t-[#1DB954]",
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
          {/* Top-Level Audio Source Switcher: Spotify | F1 Team Radio | Live Radio */}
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

          {/* Spotify Panel (kept mounted & hidden when in Radio mode to preserve iframe state) */}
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
          <div className="relative mb-3 overflow-hidden rounded-xl border border-f1-red/35 shadow-sm dark:border-f1-red/50">
            <div className="relative z-10 flex items-center gap-3 bg-gradient-to-r from-[#fff5f5] via-f1-surface to-[#f8f0f0] p-3 text-f1-text transition-colors dark:from-[#9e0500] dark:via-[#6e0404] dark:to-[#2b0608] dark:text-white">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-f1-red/40 bg-[#0b0b10] p-2 shadow-md">
                <F1Logo variant="onDark" className="h-auto w-full" />
                {isPlaying ? (
                  <span className="f1-live-dot absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-[#0b0b10] bg-[#1DB954]" />
                ) : null}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-black leading-tight text-f1-text dark:text-white">
                      {displayTitle}
                    </div>
                    {displaySubtitle ? (
                      <div className="mt-0.5 truncate text-xs text-f1-text-secondary dark:text-red-100/80">
                        {displaySubtitle}
                      </div>
                    ) : null}
                  </div>
                  <a
                    href={`https://open.spotify.com/${activeItem.type}/${activeItem.id}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Open in Spotify"
                    aria-label="Open in Spotify"
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#1DB954] transition-opacity hover:opacity-80 dark:text-white"
                  >
                    <SpotifyMark className="h-4 w-4" />
                  </a>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-f1-red/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-red dark:bg-black/35 dark:text-red-100">
                    {isPlaying
                      ? "ON AIR"
                      : sdkReady
                        ? "SDK"
                        : embedReady
                          ? "Preview"
                          : "Loading"}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <TransportControls
                      variant="card"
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

          {/* Tabs */}
          <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
            {(
              [
                { id: "curated", label: t.spotify.tabCurated },
                { id: "custom", label: t.spotify.tabCustom },
                { id: "account", label: t.spotify.tabAccount },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "cursor-pointer rounded-md py-1.5 transition-colors",
                  tab === item.id
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* TAB 1: DYNAMIC F1 RADIO CATALOG */}
          {tab === "curated" ? (
            <div className="space-y-2.5">
              <div className="relative">
                <input
                  type="text"
                  value={catalogQuery}
                  onChange={(e) => setCatalogQuery(e.target.value)}
                  placeholder={t.spotify.searchPlaceholder}
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt py-1.5 pr-7 pl-2.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-[#1DB954] focus:outline-none"
                />
                {catalogQuery ? (
                  <button
                    type="button"
                    onClick={() => setCatalogQuery("")}
                    aria-label={t.spotify.close}
                    className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-[11px] text-f1-text-muted hover:text-f1-text"
                  >
                    ✕
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "all", label: t.spotify.filterAll },
                    { id: "track", label: t.spotify.filterTracks },
                    { id: "playlist", label: t.spotify.filterPlaylists },
                    { id: "show", label: t.spotify.filterPodcasts },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setCatalogFilter(chip.id)}
                    className={cn(
                      "cursor-pointer rounded-full border px-2.5 py-0.5 font-display text-[11px] font-bold transition-colors",
                      catalogFilter === chip.id
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                    )}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="f1-scrollbar-spotify max-h-56 space-y-1.5 overflow-y-auto pr-1.5">
                {catalogLoading && catalogItems.length === 0 ? (
                  <p className="py-4 text-center font-mono text-[11px] text-f1-text-muted">
                    {t.spotify.loadingMore}
                  </p>
                ) : catalogItems.length === 0 ? (
                  <p className="py-4 text-center text-xs text-f1-text-muted">
                    {t.spotify.noResults}
                  </p>
                ) : (
                  catalogItems.map((preset) => {
                    const isSelected =
                      activeItem.id === preset.id &&
                      activeItem.type === preset.type;
                    return (
                      <button
                        key={`${preset.type}:${preset.id}`}
                        type="button"
                        onClick={() => handlePickItem(preset)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                          isSelected
                            ? "border-[#1DB954] bg-[#1DB954]/10 text-f1-text"
                            : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="shrink-0 rounded bg-f1-chip px-1 py-0.5 font-mono text-[9px] font-bold text-f1-text-muted uppercase">
                              {preset.type === "show"
                                ? "POD"
                                : preset.type.slice(0, 5)}
                            </span>
                            <span className="truncate font-display text-xs font-black text-f1-text">
                              {preset.title}
                            </span>
                          </div>
                          {preset.subtitle ? (
                            <div className="mt-0.5 truncate text-[11px] text-f1-text-muted">
                              {preset.subtitle}
                            </div>
                          ) : null}
                        </div>
                        <span
                          className={cn(
                            "shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                            isSelected
                              ? "bg-[#1DB954] text-black"
                              : "text-emerald-700 dark:text-[#1DB954]"
                          )}
                        >
                          {isSelected ? "ON AIR" : "PLAY"}
                        </span>
                      </button>
                    );
                  })
                )}

                {catalogHasMore ? (
                  <button
                    type="button"
                    disabled={catalogLoadingMore || catalogLoading}
                    onClick={() => void handleLoadMoreCatalog()}
                    className="w-full cursor-pointer rounded-lg border border-f1-border bg-f1-surface py-1.5 font-display text-xs font-bold text-f1-text-secondary transition-colors hover:border-f1-red hover:text-f1-text disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {catalogLoadingMore
                      ? t.spotify.loadingMore
                      : `+ ${t.spotify.loadMore}`}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* TAB 2: CUSTOM URL */}
          {tab === "custom" ? (
            <div className="space-y-3">
              <form onSubmit={handleCustomSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder={t.spotify.customPlaceholder}
                  className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-[#1DB954] focus:outline-none"
                />
                <Button type="submit" size="sm" className="uppercase">
                  {t.spotify.customLoad}
                </Button>
              </form>
              {customError ? (
                <p className="text-xs font-medium text-f1-red">{customError}</p>
              ) : null}

              {recentCustom.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                    {t.spotify.recentLinks}
                  </div>
                  <div className="f1-scrollbar-spotify max-h-36 space-y-1.5 overflow-y-auto pr-1.5">
                    {recentCustom.map((item) => (
                      <button
                        key={`${item.type}:${item.id}`}
                        type="button"
                        onClick={() => handlePickItem(item)}
                        className="flex w-full cursor-pointer items-center justify-between rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 text-left text-xs hover:border-[#1DB954]"
                      >
                        <span className="truncate font-mono text-[11px] text-f1-text">
                          {item.type}/{item.id}
                        </span>
                        <span className="font-mono text-[10px] text-emerald-700 dark:text-[#1DB954]">
                          ▶
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* TAB 3: MY SPOTIFY (SITE SIGN-IN GATED + AUTO-CONNECTED) */}
          {tab === "account" ? (
            <div className="space-y-3">
              {!isAuthenticated ? (
                <div className="space-y-3 rounded-lg border border-f1-border bg-f1-bg-alt p-4 text-center">
                  <div className="space-y-1">
                    <div className="font-display text-xs font-black text-f1-text">
                      {t.spotify.signInRequiredTitle}
                    </div>
                    <p className="text-[11px] leading-relaxed text-f1-text-muted">
                      {t.spotify.signInRequiredBody}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      closePicker();
                      openAuthModal("login");
                    }}
                    className="inline-flex w-full cursor-pointer items-center justify-center rounded-md bg-f1-red px-4 py-2 font-display text-xs font-black tracking-wider text-white uppercase transition-colors hover:bg-f1-red-hover"
                  >
                    {t.spotify.signInButton}
                  </button>
                </div>
              ) : (
                <>
                  {oauthNotice ? (
                    <p className="rounded-md border border-f1-red/40 bg-f1-red/10 px-3 py-2 text-[11px] font-medium text-f1-red">
                      {oauthNotice}
                    </p>
                  ) : null}

                  {loadingSession ? (
                    <p className="py-3 text-center text-xs text-f1-text-muted">
                      Loading...
                    </p>
                  ) : session?.connected && session.profile ? (
                    <>
                      <div className="flex items-center justify-between rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs">
                        <div className="min-w-0">
                          <span className="text-[10px] text-f1-text-muted">
                            {t.spotify.connectedAs}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-display font-bold text-f1-text">
                              {session.profile.displayName}
                            </span>
                            {session.profile.isPremium ? (
                              <span className="rounded bg-[#1DB954]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-700 dark:bg-[#1DB954]/20 dark:text-[#1DB954]">
                                PREMIUM
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void disconnect()}
                          className="cursor-pointer rounded border border-f1-border px-2 py-1 text-[11px] font-semibold text-f1-text-secondary hover:border-f1-red hover:text-f1-red"
                        >
                          {t.spotify.disconnectButton}
                        </button>
                      </div>

                      {!session.profile.isPremium ? (
                        <p className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-[11px] text-f1-text-secondary">
                          {t.spotify.sdkPremiumOnly}
                        </p>
                      ) : (
                        <div className="flex items-center justify-between rounded-md border border-[#1DB954]/40 bg-[#1DB954]/10 px-3 py-2 text-[11px]">
                          <span className="font-display font-bold text-emerald-700 dark:text-[#1DB954]">
                            {t.spotify.sdkTitle}:{" "}
                            {sdkReady ? t.spotify.sdkReady : t.spotify.sdkConnecting}
                          </span>
                          {sdkReady ? (
                            <button
                              type="button"
                              onClick={() => void playUriViaSdk(activeItem.uri)}
                              className="cursor-pointer rounded bg-[#1DB954] px-2 py-0.5 font-display text-[10px] font-black text-black uppercase"
                            >
                              {t.spotify.sdkPlaySelected}
                            </button>
                          ) : null}
                        </div>
                      )}

                      <div>
                        <div className="mb-1.5 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                          {t.spotify.myPlaylists}
                        </div>
                        {playlists.length === 0 ? (
                          <p className="text-xs text-f1-text-muted">
                            {t.spotify.noPlaylists}
                          </p>
                        ) : (
                          <div className="f1-scrollbar-spotify max-h-44 space-y-1.5 overflow-y-auto pr-1.5">
                            {playlists.map((pl) => (
                              <button
                                key={pl.id}
                                type="button"
                                onClick={() => handlePickItem(pl)}
                                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-2 text-left text-xs hover:border-[#1DB954]"
                              >
                                <div className="min-w-0">
                                  <div className="truncate font-display font-bold text-f1-text">
                                    {pl.title}
                                  </div>
                                  <div className="truncate text-[10px] text-f1-text-muted">
                                    {pl.subtitle}
                                  </div>
                                </div>
                                <span className="font-mono text-[10px] text-emerald-700 dark:text-[#1DB954]">
                                  ▶
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3 text-xs">
                      {session && !session.configured ? (
                        <p className="leading-relaxed text-f1-text-secondary">
                          {t.spotify.unconfiguredNotice}
                        </p>
                      ) : (
                        <a
                          href="/api/spotify/login"
                          onClick={(event) => {
                            if (!supportsNativeInAppOAuth()) return;
                            event.preventDefault();
                            void (async () => {
                              try {
                                const res = await fetch(
                                  "/api/spotify/login?native=1&format=json",
                                  { cache: "no-store" }
                                );
                                const data = (await res.json()) as {
                                  authorizeUrl?: string;
                                };
                                if (data.authorizeUrl) {
                                  await openInAppAuthBrowser(data.authorizeUrl);
                                }
                              } catch {
                                window.location.replace(
                                  `${window.location.origin}/api/spotify/login`
                                );
                              }
                            })();
                          }}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1DB954] px-4 py-2 font-display text-xs font-black tracking-wider text-black uppercase transition-opacity hover:opacity-90"
                        >
                          {t.spotify.connectButton}
                        </a>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          ) : null}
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
            "relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border bg-f1-surface shadow-[0_8px_24px_rgba(15,15,25,0.16)] transition-all hover:scale-105 dark:bg-f1-carbon dark:shadow-2xl",
            isRadioMode
              ? "border-f1-red/80 text-f1-red"
              : "border-[#1DB954]/80 text-[#1DB954]"
          )}
        >
          {isRadioMode ? (
            <RadioWaveMark className="h-5 w-5" />
          ) : (
            <SpotifyMark className="h-5 w-5" />
          )}
          {barIsPlaying ? (
            <span
              className={cn(
                "f1-live-dot absolute top-1.5 right-1.5 h-2 w-2 rounded-full",
                isRadioMode ? "bg-f1-red" : "bg-[#1DB954]"
              )}
            />
          ) : null}
        </button>
      ) : (
        <div
          className={cn(
            "flex h-11 items-center justify-between gap-2 rounded-tr-2xl rounded-b-xl rounded-tl-md border bg-f1-surface/95 px-2.5 text-f1-text shadow-[0_10px_28px_rgba(15,15,25,0.14)] backdrop-blur-md transition-colors dark:bg-f1-carbon/95 dark:text-white dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]",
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
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded px-1 py-1 text-left transition-colors hover:bg-f1-bg-alt dark:hover:bg-white/5"
          >
            <span
              className={cn(
                "relative flex h-5 w-5 shrink-0 items-center justify-center",
                isRadioMode ? "text-f1-red" : "text-[#1DB954]"
              )}
            >
              {isRadioMode ? (
                <RadioWaveMark className="h-4 w-4" />
              ) : (
                <SpotifyMark className="h-4 w-4" />
              )}
              {barIsPlaying ? (
                <span
                  className={cn(
                    "f1-live-dot absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full",
                    isRadioMode ? "bg-f1-red" : "bg-[#1DB954]"
                  )}
                />
              ) : null}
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
            <TransportControls
              variant="bar"
              accent={isRadioMode ? "radio" : "spotify"}
              isPlaying={barIsPlaying}
              onPrev={() => handleBarStep(-1)}
              onToggle={handleBarTogglePlay}
              onNext={() => handleBarStep(1)}
            />
            <button
              type="button"
              onClick={toggleCollapse}
              title={t.spotify.minimize}
              aria-label={t.spotify.minimize}
              className="ml-0.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-f1-text-muted transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <span className="font-mono text-sm leading-none">−</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
