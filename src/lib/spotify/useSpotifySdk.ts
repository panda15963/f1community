"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SpotifyEmbedItem } from "@/lib/spotify/spotifyUtils";

interface SpotifySdkPlayer {
  connect: () => Promise<boolean>;
  disconnect: () => void;
  activateElement?: () => Promise<void>;
  setVolume?: (volume: number) => Promise<void>;
  getCurrentState?: () => Promise<SpotifyPlaybackState | null>;
  togglePlay: () => Promise<void>;
  previousTrack: () => Promise<void>;
  nextTrack: () => Promise<void>;
  addListener: (event: string, cb: (payload: unknown) => void) => void;
}

interface SpotifyPlaybackState {
  paused: boolean;
  track_window?: {
    current_track?: {
      name?: string;
      artists?: { name: string }[];
    };
  };
}

declare global {
  interface Window {
    onSpotifyWebPlaybackSDKReady?: () => void;
    Spotify?: {
      Player: new (options: {
        name: string;
        getOAuthToken: (cb: (token: string) => void) => void;
        volume?: number;
      }) => SpotifySdkPlayer;
    };
  }
}

export interface SpotifySessionData {
  configured: boolean;
  connected: boolean;
  profile: {
    id: string;
    displayName: string;
    isPremium: boolean;
  } | null;
  accessToken: string | null;
}

export interface SdkTrackInfo {
  name: string;
  artist: string;
}

/**
 * Manages Spotify OAuth session, user playlists, and persistent Web Playback SDK
 * across dropdown toggles and route navigations.
 */
export function useSpotifySdk(enabled = true) {
  const playerRef = useRef<SpotifySdkPlayer | null>(null);
  const accessTokenRef = useRef<string | null>(null);

  const [session, setSession] = useState<SpotifySessionData | null>(null);
  const [playlists, setPlaylists] = useState<SpotifyEmbedItem[]>([]);
  const [hasLoadedSession, setHasLoadedSession] = useState(false);

  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [sdkIsPlaying, setSdkIsPlaying] = useState(false);
  const [sdkTrack, setSdkTrack] = useState<SdkTrackInfo | null>(null);
  const [sdkError, setSdkError] = useState<string | null>(null);
  const [volume, setVolumeState] = useState(0.85);

  const fetchSessionPayload = useCallback(async () => {
    try {
      const res = await fetch("/api/spotify/session");
      if (!res.ok) return null;
      const data = (await res.json()) as SpotifySessionData;
      let nextPlaylists: SpotifyEmbedItem[] = [];

      if (data.connected) {
        const plRes = await fetch("/api/spotify/playlists");
        if (plRes.ok) {
          const plData = (await plRes.json()) as {
            playlists?: SpotifyEmbedItem[];
          };
          nextPlaylists = plData.playlists ?? [];
        }
      }

      return { data, nextPlaylists };
    } catch {
      return null;
    }
  }, []);

  const refreshSession = useCallback(async () => {
    if (!enabled) return;
    setHasLoadedSession(false);
    setSdkError(null);
    const result = await fetchSessionPayload();
    if (result) {
      setSession(result.data);
      accessTokenRef.current = result.data.accessToken;
      setPlaylists(result.nextPlaylists);
    }
    setHasLoadedSession(true);
  }, [enabled, fetchSessionPayload]);

  useEffect(() => {
    if (!enabled) {
      accessTokenRef.current = null;
      return;
    }

    let active = true;
    void fetchSessionPayload().then((result) => {
      if (!active) return;
      if (result) {
        setSession(result.data);
        accessTokenRef.current = result.data.accessToken;
        setPlaylists(result.nextPlaylists);
      }
      setHasLoadedSession(true);
    });
    return () => {
      active = false;
    };
  }, [enabled, fetchSessionPayload]);

  // Connect persistent Web Playback SDK for Premium accounts
  // Depend on boolean `hasAccessToken` (not the rotating token string) so 1-hour token refreshes
  // never disconnect an active playback session; `getOAuthToken` always fetches fresh tokens.
  const isPremium = Boolean(
    enabled && session?.connected && session.profile?.isPremium
  );
  const hasAccessToken = Boolean(enabled && session?.accessToken);

  useEffect(() => {
    if (!enabled || !isPremium || !hasAccessToken) {
      playerRef.current?.disconnect();
      playerRef.current = null;
      return;
    }

    let mounted = true;

    const initPlayer = () => {
      if (!mounted || !window.Spotify || playerRef.current) return;

      const player = new window.Spotify.Player({
        name: "F1 Community Pit-Wall Radio",
        getOAuthToken: (cb) => {
          void fetch("/api/spotify/session")
            .then((r) => (r.ok ? (r.json() as Promise<SpotifySessionData>) : null))
            .then((fresh) => {
              const token = fresh?.accessToken ?? accessTokenRef.current;
              if (token) {
                accessTokenRef.current = token;
                cb(token);
              }
            })
            .catch(() => {
              if (accessTokenRef.current) cb(accessTokenRef.current);
            });
        },
        volume: 0.85,
      });

      player.addListener("ready", (payload) => {
        const data = payload as { device_id?: string };
        if (mounted && data.device_id) {
          setDeviceId(data.device_id);
          setSdkError(null);
        }
      });

      player.addListener("not_ready", () => {
        if (mounted) setDeviceId(null);
      });

      const handleSdkError = (label: string) => (payload: unknown) => {
        const msg =
          (payload as { message?: string } | null)?.message ?? label;
        if (mounted) setSdkError(`${label}: ${msg}`);
      };

      player.addListener("initialization_error", handleSdkError("Init Error"));
      player.addListener("authentication_error", handleSdkError("Auth Error"));
      player.addListener("account_error", handleSdkError("Account Error"));
      player.addListener("playback_error", handleSdkError("Playback Error"));
      player.addListener("autoplay_failed", () => {
        if (mounted) {
          setSdkError(
            "Browser blocked autoplay. Click Play again to start audio."
          );
        }
      });

      player.addListener("player_state_changed", (payload) => {
        const state = payload as SpotifyPlaybackState | null;
        if (!mounted || !state) return;
        setSdkIsPlaying(!state.paused);
        if (!state.paused) setSdkError(null);
        const track = state.track_window?.current_track;
        if (track?.name) {
          setSdkTrack({
            name: track.name,
            artist: track.artists?.map((a) => a.name).join(", ") ?? "",
          });
        }
      });

      void player.connect();
      playerRef.current = player;
    };

    if (window.Spotify) {
      initPlayer();
    } else {
      const prevReady = window.onSpotifyWebPlaybackSDKReady;
      window.onSpotifyWebPlaybackSDKReady = () => {
        prevReady?.();
        initPlayer();
      };
      if (!document.getElementById("spotify-web-playback-sdk")) {
        const script = document.createElement("script");
        script.id = "spotify-web-playback-sdk";
        script.src = "https://sdk.scdn.co/spotify-player.js";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      mounted = false;
      playerRef.current?.disconnect();
      playerRef.current = null;
      setDeviceId(null);
    };
  }, [enabled, isPremium, hasAccessToken]);

  const setSdkVolume = useCallback(async (nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(clamped);
    try {
      await playerRef.current?.setVolume?.(clamped);
    } catch {
      // Ignore SDK volume errors
    }
  }, []);

  const playUriViaSdk = useCallback(
    async (uri: string): Promise<boolean> => {
      if (!deviceId || !accessTokenRef.current) return false;
      setSdkError(null);

      // Required by Chrome/Safari/Edge inside user click gesture to unlock audio
      try {
        await playerRef.current?.activateElement?.();
        await playerRef.current?.setVolume?.(volume);
      } catch {
        // Continue to API call
      }

      const isSingleItem =
        uri.startsWith("spotify:track:") || uri.startsWith("spotify:episode:");
      const body = isSingleItem ? { uris: [uri] } : { context_uri: uri };

      const wait = (ms: number) =>
        new Promise<void>((resolve) => {
          window.setTimeout(resolve, ms);
        });

      const sendPlay = (targetDeviceId: string) =>
        fetch(
          `https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(targetDeviceId)}`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${accessTokenRef.current}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          }
        );

      const transferToDevice = (targetDeviceId: string) =>
        fetch("https://api.spotify.com/v1/me/player", {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${accessTokenRef.current}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ device_ids: [targetDeviceId], play: false }),
        });

      let targetDeviceId = deviceId;
      let res = await sendPlay(targetDeviceId);

      // Spotify Connect often needs a transfer + short propagation delay before
      // a newly registered Web Playback SDK device accepts /me/player/play.
      if (res.status === 404 || res.status === 403) {
        await transferToDevice(targetDeviceId);
        await wait(500);
        res = await sendPlay(targetDeviceId);
      }

      // If still 404, query /me/player/devices to find our registered browser device
      // (or retry once more after propagation delay).
      if (res.status === 404) {
        try {
          const devicesRes = await fetch(
            "https://api.spotify.com/v1/me/player/devices",
            {
              headers: {
                Authorization: `Bearer ${accessTokenRef.current}`,
              },
            }
          );
          if (devicesRes.ok) {
            const devicesData = (await devicesRes.json()) as {
              devices?: Array<{
                id?: string;
                name?: string;
                is_active?: boolean;
              }>;
            };
            const matched =
              devicesData.devices?.find(
                (d) => d.id === targetDeviceId || d.name === "F1 Community Pit-Wall Radio"
              ) ?? devicesData.devices?.find((d) => d.is_active && d.id);
            if (matched?.id) {
              targetDeviceId = matched.id;
              if (matched.id !== deviceId) {
                setDeviceId(matched.id);
              }
              await transferToDevice(targetDeviceId);
              await wait(600);
              res = await sendPlay(targetDeviceId);
            }
          }
        } catch {
          // Fall through to error handling
        }
      }

      if (res.ok) {
        setSdkIsPlaying(true);
        setSdkError(null);
        return true;
      }

      // If device is still missing (stale WebSocket after tab sleep/HMR), reconnect SDK
      if (res.status === 404 && playerRef.current) {
        setDeviceId(null);
        playerRef.current.disconnect();
        void playerRef.current.connect();
        setSdkError(
          "Spotify 기기 연결이 만료되어 재연결 중입니다. 잠시 후 재생 버튼을 다시 눌러주세요."
        );
        setSdkIsPlaying(false);
        return false;
      }

      try {
        const errBody = (await res.json()) as {
          error?: { message?: string };
        };
        setSdkError(
          errBody.error?.message ??
            `Spotify playback failed (HTTP ${res.status}).`
        );
      } catch {
        setSdkError(`Spotify playback failed (HTTP ${res.status}).`);
      }
      setSdkIsPlaying(false);
      return false;
    },
    [deviceId, volume]
  );

  const toggleSdkPlay = useCallback(
    async (fallbackUri: string): Promise<boolean> => {
      if (!playerRef.current) return false;
      try {
        await playerRef.current.activateElement?.();
      } catch {
        // Ignore
      }
      try {
        const currentState = await playerRef.current.getCurrentState?.();
        if (!currentState && fallbackUri) {
          return playUriViaSdk(fallbackUri);
        }
        await playerRef.current.togglePlay();
        if (currentState) {
          setSdkIsPlaying(currentState.paused);
        }
        return true;
      } catch {
        return playUriViaSdk(fallbackUri);
      }
    },
    [playUriViaSdk]
  );

  const prevSdkTrack = useCallback(async () => {
    try {
      await playerRef.current?.activateElement?.();
      await playerRef.current?.previousTrack();
    } catch {
      // Ignore
    }
  }, []);

  const nextSdkTrack = useCallback(async () => {
    try {
      await playerRef.current?.activateElement?.();
      await playerRef.current?.nextTrack();
    } catch {
      // Ignore
    }
  }, []);

  const disconnect = useCallback(async () => {
    playerRef.current?.disconnect();
    playerRef.current = null;
    setDeviceId(null);
    setSdkTrack(null);
    setSdkIsPlaying(false);
    setSdkError(null);
    await fetch("/api/spotify/session", { method: "DELETE" });
    setSession((prev) =>
      prev
        ? { ...prev, connected: false, profile: null, accessToken: null }
        : null
    );
    setPlaylists([]);
  }, []);

  return {
    session: enabled ? session : null,
    playlists: enabled ? playlists : [],
    loadingSession: enabled && !hasLoadedSession,
    sdkReady: Boolean(enabled && isPremium && deviceId),
    sdkIsPlaying: enabled ? sdkIsPlaying : false,
    sdkTrack: enabled ? sdkTrack : null,
    sdkError: enabled ? sdkError : null,
    volume,
    setSdkVolume,
    playUriViaSdk,
    toggleSdkPlay,
    prevSdkTrack,
    nextSdkTrack,
    disconnect,
    refreshSession,
  };
}
