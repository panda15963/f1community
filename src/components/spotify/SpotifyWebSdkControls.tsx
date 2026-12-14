"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/stores/localeStore";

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

interface SpotifyWebSdkControlsProps {
  accessToken: string;
  isPremium: boolean;
  selectedUri: string;
}

export function SpotifyWebSdkControls({
  accessToken,
  isPremium,
  selectedUri,
}: SpotifyWebSdkControlsProps) {
  const { t } = useI18n();
  const playerRef = useRef<SpotifySdkPlayer | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(true);
  const [trackInfo, setTrackInfo] = useState<{
    name: string;
    artist: string;
  } | null>(null);

  useEffect(() => {
    if (!isPremium || !accessToken) return;

    let mounted = true;

    const initPlayer = () => {
      if (!mounted || !window.Spotify) return;
      const player = new window.Spotify.Player({
        name: "F1 Community Pit-Wall Player",
        getOAuthToken: (cb) => cb(accessToken),
        volume: 0.7,
      });

      player.addListener("ready", (payload) => {
        const data = payload as { device_id?: string };
        if (mounted && data.device_id) {
          setDeviceId(data.device_id);
        }
      });

      player.addListener("player_state_changed", (payload) => {
        const state = payload as SpotifyPlaybackState | null;
        if (!mounted || !state) return;
        setIsPaused(state.paused);
        const track = state.track_window?.current_track;
        if (track?.name) {
          setTrackInfo({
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
      window.onSpotifyWebPlaybackSDKReady = initPlayer;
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
    };
  }, [accessToken, isPremium]);

  if (!isPremium) {
    return (
      <p className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-[11px] text-f1-text-secondary">
        {t.spotify.sdkPremiumOnly}
      </p>
    );
  }

  const handlePlaySelectedUri = async () => {
    if (!deviceId) return;
    const isTrack = selectedUri.startsWith("spotify:track:");
    const body = isTrack
      ? { uris: [selectedUri] }
      : { context_uri: selectedUri };

    await fetch(
      `https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(deviceId)}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );
  };

  return (
    <div className="rounded-lg border border-[#1DB954]/40 bg-f1-bg-alt p-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display font-bold tracking-wider text-[#1DB954] uppercase">
          {t.spotify.sdkTitle}
        </span>
        <span className="font-mono text-[10px] text-f1-text-muted">
          {deviceId ? t.spotify.sdkReady : t.spotify.sdkConnecting}
        </span>
      </div>

      {trackInfo ? (
        <div className="mt-2 truncate">
          <div className="truncate font-display font-bold text-f1-text">
            {trackInfo.name}
          </div>
          <div className="truncate text-[11px] text-f1-text-secondary">
            {trackInfo.artist}
          </div>
        </div>
      ) : null}

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!deviceId}
            onClick={() => void playerRef.current?.previousTrack()}
            className="cursor-pointer rounded border border-f1-border bg-f1-surface px-2 py-1 font-mono text-xs text-f1-text hover:border-[#1DB954] disabled:opacity-40"
            aria-label="Previous"
          >
            &laquo;
          </button>
          <button
            type="button"
            disabled={!deviceId}
            onClick={() => void playerRef.current?.togglePlay()}
            className="cursor-pointer rounded bg-[#1DB954] px-3 py-1 font-display text-xs font-bold text-black hover:opacity-90 disabled:opacity-40"
          >
            {isPaused ? "▶" : "❚❚"}
          </button>
          <button
            type="button"
            disabled={!deviceId}
            onClick={() => void playerRef.current?.nextTrack()}
            className="cursor-pointer rounded border border-f1-border bg-f1-surface px-2 py-1 font-mono text-xs text-f1-text hover:border-[#1DB954] disabled:opacity-40"
            aria-label="Next"
          >
            &raquo;
          </button>
        </div>

        <button
          type="button"
          disabled={!deviceId}
          onClick={() => void handlePlaySelectedUri()}
          className="cursor-pointer rounded border border-[#1DB954]/60 px-2.5 py-1 font-display text-[11px] font-bold text-[#1DB954] hover:bg-[#1DB954] hover:text-black disabled:opacity-40"
        >
          {t.spotify.sdkPlaySelected}
        </button>
      </div>
    </div>
  );
}
