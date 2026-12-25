"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface SpotifyEmbedController {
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

interface UseSpotifyEmbedControllerOptions {
  activeUri: string;
  sdkReady: boolean;
  playUriViaSdk: (uri: string) => Promise<boolean>;
}

/**
 * Manages the official Spotify Embed iFrame API lifecycle, applies the
 * `encrypted-media 'none'` policy to prevent Windows HDCP flicker on track
 * switches, and keeps the Embed synced with SDK playback state.
 */
export function useSpotifyEmbedController({
  activeUri,
  sdkReady,
  playUriViaSdk,
}: UseSpotifyEmbedControllerOptions) {
  const embedHostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);
  const loadedUriRef = useRef<string>(activeUri);
  const embedUnlockedRef = useRef(false);
  const unlockCheckTimerRef = useRef<number | null>(null);

  const [embedIsPlaying, setEmbedIsPlaying] = useState(false);
  const [embedReady, setEmbedReady] = useState(false);
  const [showUnlockHint, setShowUnlockHint] = useState(false);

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
      // Block `encrypted-media` on Embed iframe to prevent Windows HDCP monitor flicker
      const desiredAllow = "autoplay; clipboard-write; encrypted-media 'none'";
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

  useEffect(() => {
    if (loadedUriRef.current === activeUri) return;
    loadedUriRef.current = activeUri;

    if (sdkReady) {
      controllerRef.current?.pause();
      void playUriViaSdk(activeUri);
      return;
    }

    if (controllerRef.current) {
      controllerRef.current.loadUri(activeUri);
      controllerRef.current.play();
    }
  }, [activeUri, sdkReady, playUriViaSdk]);

  const scheduleUnlockHint = useCallback(() => {
    if (embedUnlockedRef.current) return;
    if (unlockCheckTimerRef.current) {
      window.clearTimeout(unlockCheckTimerRef.current);
    }
    unlockCheckTimerRef.current = window.setTimeout(() => {
      if (!embedUnlockedRef.current) setShowUnlockHint(true);
    }, 700);
  }, []);

  const pauseEmbed = useCallback(() => {
    controllerRef.current?.pause();
  }, []);

  const toggleEmbedPlay = useCallback(
    (onNeedsPicker: () => void) => {
      if (!controllerRef.current) {
        onNeedsPicker();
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
        onNeedsPicker();
        scheduleUnlockHint();
      }
    },
    [embedIsPlaying, scheduleUnlockHint]
  );

  return {
    embedHostRef,
    embedIsPlaying,
    embedReady,
    showUnlockHint,
    setShowUnlockHint,
    scheduleUnlockHint,
    pauseEmbed,
    toggleEmbedPlay,
  };
}
