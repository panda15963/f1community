"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SpotifyEmbedItem } from "@/lib/spotify/spotifyUtils";

interface SpotifySdkPlayer {
  connect: () => Promise<boolean>;
  disconnect: () => void;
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
export function useSpotifySdk() {
  const playerRef = useRef<SpotifySdkPlayer | null>(null);
  const accessTokenRef = useRef<string | null>(null);

  const [session, setSession] = useState<SpotifySessionData | null>(null);
  const [playlists, setPlaylists] = useState<SpotifyEmbedItem[]>([]);
  const [loadingSession, setLoadingSession] = useState(true);

  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [sdkIsPlaying, setSdkIsPlaying] = useState(false);
  const [sdkTrack, setSdkTrack] = useState<SdkTrackInfo | null>(null);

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
    setLoadingSession(true);
    const result = await fetchSessionPayload();
    if (result) {
      setSession(result.data);
      accessTokenRef.current = result.data.accessToken;
      setPlaylists(result.nextPlaylists);
    }
    setLoadingSession(false);
  }, [fetchSessionPayload]);

  useEffect(() => {
    let active = true;
    void fetchSessionPayload().then((result) => {
      if (!active) return;
      if (result) {
        setSession(result.data);
        accessTokenRef.current = result.data.accessToken;
        setPlaylists(result.nextPlaylists);
      }
      setLoadingSession(false);
    });
    return () => {
      active = false;
    };
  }, [fetchSessionPayload]);

  // Connect persistent Web Playback SDK for Premium accounts
  const isPremium = Boolean(session?.connected && session.profile?.isPremium);
  const accessToken = session?.accessToken ?? null;

  useEffect(() => {
    if (!isPremium || !accessToken) {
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
          if (accessTokenRef.current) cb(accessTokenRef.current);
        },
        volume: 0.75,
      });

      player.addListener("ready", (payload) => {
        const data = payload as { device_id?: string };
        if (mounted && data.device_id) {
          setDeviceId(data.device_id);
        }
      });

      player.addListener("not_ready", () => {
        if (mounted) setDeviceId(null);
      });

      player.addListener("player_state_changed", (payload) => {
        const state = payload as SpotifyPlaybackState | null;
        if (!mounted || !state) return;
        setSdkIsPlaying(!state.paused);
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
  }, [isPremium, accessToken]);

  const playUriViaSdk = useCallback(
    async (uri: string): Promise<boolean> => {
      if (!deviceId || !accessTokenRef.current) return false;
      const isTrack = uri.startsWith("spotify:track:");
      const body = isTrack ? { uris: [uri] } : { context_uri: uri };

      const res = await fetch(
        `https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(deviceId)}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${accessTokenRef.current}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      if (res.ok) {
        setSdkIsPlaying(true);
        return true;
      }
      return false;
    },
    [deviceId]
  );

  const toggleSdkPlay = useCallback(
    async (fallbackUri: string) => {
      if (!playerRef.current) return;
      if (!sdkTrack && fallbackUri) {
        await playUriViaSdk(fallbackUri);
        return;
      }
      await playerRef.current.togglePlay();
    },
    [sdkTrack, playUriViaSdk]
  );

  const prevSdkTrack = useCallback(async () => {
    await playerRef.current?.previousTrack();
  }, []);

  const nextSdkTrack = useCallback(async () => {
    await playerRef.current?.nextTrack();
  }, []);

  const disconnect = useCallback(async () => {
    playerRef.current?.disconnect();
    playerRef.current = null;
    setDeviceId(null);
    setSdkTrack(null);
    setSdkIsPlaying(false);
    await fetch("/api/spotify/session", { method: "DELETE" });
    setSession((prev) =>
      prev
        ? { ...prev, connected: false, profile: null, accessToken: null }
        : null
    );
    setPlaylists([]);
  }, []);

  return {
    session,
    playlists,
    loadingSession,
    sdkReady: Boolean(isPremium && deviceId),
    sdkIsPlaying,
    sdkTrack,
    playUriViaSdk,
    toggleSdkPlay,
    prevSdkTrack,
    nextSdkTrack,
    disconnect,
    refreshSession,
  };
}
