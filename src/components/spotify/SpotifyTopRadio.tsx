"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import {
  F1_CURATED_SPOTIFY_PRESETS,
  parseSpotifyInput,
  type SpotifyEmbedItem,
} from "@/lib/spotify/spotifyUtils";
import { useSpotifySdk } from "@/lib/spotify/useSpotifySdk";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useSpotifyStore } from "@/stores/spotifyStore";

interface SpotifyEmbedController {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  destroy?: () => void;
  addListener: (
    event: string,
    cb: (event: { data?: { isPaused?: boolean; isBuffering?: boolean } }) => void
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

type PickerTab = "curated" | "custom" | "account";

export function SpotifyTopRadio() {
  const { t } = useI18n();
  const {
    isCollapsed,
    isPickerOpen,
    activeItem,
    recentCustom,
    toggleCollapse,
    expand,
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
    playUriViaSdk,
    toggleSdkPlay,
    prevSdkTrack,
    nextSdkTrack,
    disconnect,
    refreshSession,
  } = useSpotifySdk();

  const containerRef = useRef<HTMLDivElement>(null);
  const embedHostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);
  const loadedUriRef = useRef<string>(activeItem.uri);

  const [tab, setTab] = useState<PickerTab>("curated");
  const [embedIsPlaying, setEmbedIsPlaying] = useState(false);
  const [embedReady, setEmbedReady] = useState(false);
  const [customUrl, setCustomUrl] = useState("");
  const [customError, setCustomError] = useState<string | null>(null);
  const [oauthNotice, setOauthNotice] = useState<string | null>(null);

  const queue = useMemo(() => {
    const map = new Map<string, SpotifyEmbedItem>();
    [...F1_CURATED_SPOTIFY_PRESETS, ...recentCustom, ...playlists].forEach(
      (item) => {
        map.set(`${item.type}:${item.id}`, item);
      }
    );
    return Array.from(map.values());
  }, [recentCustom, playlists]);

  // Handle OAuth return query (?spotify=connected | error | ...) and clean URL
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

  // Mount official Spotify Embed iFrame API once so playback survives collapse/dropdown/page changes
  useEffect(() => {
    const host = embedHostRef.current;
    if (!host) return;

    let cancelled = false;

    const mountController = (api: SpotifyIframeApi) => {
      if (cancelled || !embedHostRef.current || controllerRef.current) return;
      api.createController(
        embedHostRef.current,
        {
          uri: loadedUriRef.current,
          width: "100%",
          height: 80,
        },
        (controller) => {
          if (cancelled) {
            controller.destroy?.();
            return;
          }
          controllerRef.current = controller;
          setEmbedReady(true);
          controller.addListener("playback_update", (event) => {
            if (typeof event.data?.isPaused === "boolean") {
              setEmbedIsPlaying(!event.data.isPaused);
            }
          });
        }
      );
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
      controllerRef.current?.destroy?.();
      controllerRef.current = null;
    };
  }, []);

  // Keep Embed URI synced when item changes (and auto-play in embed mode when SDK is not active)
  useEffect(() => {
    if (loadedUriRef.current === activeItem.uri) return;
    loadedUriRef.current = activeItem.uri;

    if (sdkReady) {
      controllerRef.current?.pause();
      controllerRef.current?.loadUri(activeItem.uri);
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

  const isPlaying = sdkReady ? sdkIsPlaying : embedIsPlaying;
  const displayTitle = sdkReady && sdkTrack ? sdkTrack.name : activeItem.title;
  const displaySubtitle =
    sdkReady && sdkTrack ? sdkTrack.artist : activeItem.subtitle;

  const handleTogglePlay = () => {
    if (sdkReady) {
      controllerRef.current?.pause();
      void toggleSdkPlay(activeItem.uri);
      return;
    }

    if (controllerRef.current) {
      controllerRef.current.togglePlay();
      setEmbedIsPlaying((prev) => !prev);
    } else {
      togglePicker();
    }
  };

  const handleStep = (direction: -1 | 1) => {
    if (sdkReady && sdkTrack) {
      if (direction === -1) void prevSdkTrack();
      else void nextSdkTrack();
      return;
    }

    if (queue.length === 0) return;
    const currentIndex = queue.findIndex(
      (item) => item.id === activeItem.id && item.type === activeItem.type
    );
    const baseIndex = currentIndex === -1 ? 0 : currentIndex;
    const nextIndex = (baseIndex + direction + queue.length) % queue.length;
    const nextItem = queue[nextIndex];
    if (nextItem) {
      selectItem(nextItem);
    }
  };

  const handlePickItem = (item: SpotifyEmbedItem) => {
    const sameUri = item.uri === activeItem.uri;
    selectItem(item);
    if (sameUri && sdkReady) {
      void playUriViaSdk(item.uri);
    }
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
        "fixed right-3 bottom-20 z-40 md:right-5 md:bottom-5",
        isCollapsed ? "w-auto" : "left-3 sm:left-auto sm:w-[390px]"
      )}
    >
      {/* Upward Playlist Picker & Always-Mounted Spotify Engine */}
      <div
        className={cn(
          "absolute right-0 bottom-full left-0 mb-2 overflow-hidden rounded-tr-2xl rounded-b-xl rounded-tl-md border border-f1-border border-t-2 border-t-[#1DB954] bg-f1-surface text-f1-text shadow-2xl transition-opacity sm:left-auto sm:w-[420px]",
          isPickerOpen && !isCollapsed
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none h-0 border-0 opacity-0 shadow-none"
        )}
      >
        <div className="flex items-center justify-between border-b border-f1-border bg-f1-carbon px-4 py-2.5 text-white">
          <div className="flex items-center gap-2">
            <span className="f1-live-dot h-2 w-2 rounded-full bg-[#1DB954]" />
            <span className="font-display text-xs font-black tracking-wider uppercase">
              {t.spotify.title}
            </span>
            {sdkReady ? (
              <span className="rounded bg-[#1DB954]/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#1DB954]">
                SDK READY
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={closePicker}
            aria-label={t.spotify.close}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4">
          {/* Live Spotify Embed Controller Host (always mounted) */}
          <div className="mb-3 overflow-hidden rounded-lg bg-f1-bg-alt">
            <div ref={embedHostRef} className="min-h-[80px] w-full" />
            {!embedReady ? (
              <div className="px-3 py-2 text-center font-mono text-[11px] text-f1-text-muted">
                Loading Spotify Player...
              </div>
            ) : null}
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

          {/* TAB 1: CURATED F1 RADIO */}
          {tab === "curated" ? (
            <div className="space-y-2">
              {F1_CURATED_SPOTIFY_PRESETS.map((preset) => {
                const isSelected =
                  activeItem.id === preset.id &&
                  activeItem.type === preset.type;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePickItem(preset)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs transition-colors",
                      isSelected
                        ? "border-[#1DB954] bg-[#1DB954]/10 text-f1-text"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-display text-sm font-black text-f1-text">
                        {preset.title}
                      </div>
                      <div className="truncate text-[11px] text-f1-text-muted">
                        {preset.subtitle}
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                        isSelected
                          ? "bg-[#1DB954] text-black"
                          : "text-[#1DB954]"
                      )}
                    >
                      {isSelected ? "ON AIR" : "PLAY"}
                    </span>
                  </button>
                );
              })}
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
                  <div className="max-h-36 space-y-1.5 overflow-y-auto">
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
                        <span className="font-mono text-[10px] text-[#1DB954]">
                          ▶
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* TAB 3: MY SPOTIFY (OAUTH + PERSISTENT SDK) */}
          {tab === "account" ? (
            <div className="space-y-3">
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
                          <span className="rounded bg-[#1DB954]/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#1DB954]">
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
                      <span className="font-display font-bold text-[#1DB954]">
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
                      <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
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
                            <span className="font-mono text-[10px] text-[#1DB954]">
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
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1DB954] px-4 py-2 font-display text-xs font-black tracking-wider text-black uppercase transition-opacity hover:opacity-90"
                    >
                      {t.spotify.connectButton}
                    </a>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom-Right Floating Radio Capsule OR Collapsed Icon FAB */}
      {isCollapsed ? (
        <button
          type="button"
          onClick={expand}
          title={t.spotify.expand}
          aria-label={t.spotify.expand}
          className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#1DB954]/80 bg-f1-carbon text-[#1DB954] shadow-2xl transition-transform hover:scale-105"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.58 14.42c-.18.3-.56.39-.86.21-2.36-1.44-5.33-1.77-8.83-.97-.34.08-.68-.13-.76-.47-.08-.34.13-.68.47-.76 3.83-.88 7.11-.5 9.77 1.13.3.18.39.56.21.86zm1.22-2.72c-.23.37-.71.49-1.08.26-2.7-1.66-6.82-2.14-10.01-1.17-.42.13-.86-.11-.99-.53-.13-.42.11-.86.53-.99 3.65-1.11 8.19-.57 11.29 1.34.37.23.49.72.26 1.09zm.11-2.83C14.67 8.95 9.33 8.77 6.24 9.71c-.5.15-1.02-.13-1.17-.63-.15-.5.13-1.02.63-1.17 3.55-1.08 9.45-.87 13.19 1.35.45.27.6.85.33 1.3-.27.44-.86.59-1.31.31z" />
          </svg>
          {isPlaying ? (
            <span className="f1-live-dot absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#1DB954]" />
          ) : null}
        </button>
      ) : (
        <div
          className={cn(
            "flex h-11 items-center justify-between gap-2 rounded-tr-2xl rounded-b-xl rounded-tl-md border bg-f1-carbon/95 px-2.5 text-white shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors",
            isPickerOpen || isPlaying
              ? "border-[#1DB954]/85"
              : "border-f1-carbon-border hover:border-[#1DB954]/60"
          )}
        >
          {/* Left: Unified Playlist Selector + Live Playing Item */}
          <button
            type="button"
            onClick={togglePicker}
            aria-expanded={isPickerOpen}
            title={t.spotify.chooseList}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded px-1 py-1 text-left transition-colors hover:bg-white/5"
          >
            <span className="relative flex h-5 w-5 shrink-0 items-center justify-center text-[#1DB954]">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.58 14.42c-.18.3-.56.39-.86.21-2.36-1.44-5.33-1.77-8.83-.97-.34.08-.68-.13-.76-.47-.08-.34.13-.68.47-.76 3.83-.88 7.11-.5 9.77 1.13.3.18.39.56.21.86zm1.22-2.72c-.23.37-.71.49-1.08.26-2.7-1.66-6.82-2.14-10.01-1.17-.42.13-.86-.11-.99-.53-.13-.42.11-.86.53-.99 3.65-1.11 8.19-.57 11.29 1.34.37.23.49.72.26 1.09zm.11-2.83C14.67 8.95 9.33 8.77 6.24 9.71c-.5.15-1.02-.13-1.17-.63-.15-.5.13-1.02.63-1.17 3.55-1.08 9.45-.87 13.19 1.35.45.27.6.85.33 1.3-.27.44-.86.59-1.31.31z" />
              </svg>
              {isPlaying ? (
                <span className="f1-live-dot absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-[#1DB954]" />
              ) : null}
            </span>

            <div className="min-w-0 flex-1 leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-display text-xs font-bold text-white">
                  {displayTitle}
                </span>
                {sdkReady ? (
                  <span className="shrink-0 rounded bg-[#1DB954]/20 px-1 py-0.2 font-mono text-[8px] font-bold text-[#1DB954]">
                    SDK
                  </span>
                ) : null}
              </div>
              {displaySubtitle ? (
                <div className="truncate text-[10px] text-zinc-400">
                  {displaySubtitle}
                </div>
              ) : null}
            </div>

            <span className="shrink-0 font-mono text-[10px] text-zinc-400">
              {isPickerOpen ? "▼" : "▲"}
            </span>
          </button>

          {/* Divider */}
          <span className="h-5 w-px shrink-0 bg-f1-carbon-border" />

          {/* Center-Right: Prev · Play/Pause (center) · Next */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              title="Previous"
              aria-label="Previous"
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              title={isPlaying ? "Pause" : "Play"}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#1DB954] text-black transition-transform hover:scale-105 active:scale-95"
            >
              {isPlaying ? (
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                </svg>
              ) : (
                <svg
                  className="ml-0.5 h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleStep(1)}
              title="Next"
              aria-label="Next"
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" />
              </svg>
            </button>

            {/* Collapse to single floating icon */}
            <button
              type="button"
              onClick={toggleCollapse}
              title={t.spotify.minimize}
              aria-label={t.spotify.minimize}
              className="ml-0.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <span className="font-mono text-sm leading-none">−</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
