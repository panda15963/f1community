"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import {
  buildStationStreamCandidates,
  CURATED_LIVE_STATIONS,
  WORLD_RADIO_COUNTRIES,
  type LiveRadioPayload,
  type LiveRadioStation,
  type RadioCountryEntry,
  type RadioGenreFilter,
} from "../types/liveRadio";
import type {
  TeamRadioClip,
  TeamRadioPayload,
} from "../types/teamRadio";

export type RadioSubMode = "team" | "live";
export type LiveStationFilter = RadioGenreFilter | "favorites";

const FAVORITES_KEY = "f1community.liveRadioFavorites.v1";
const favoriteListeners = new Set<() => void>();
let cachedFavRaw: string | null = null;
let cachedFavList: LiveRadioStation[] = [];
const EMPTY_FAVS: LiveRadioStation[] = [];

function subscribeFavs(cb: () => void) {
  favoriteListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === FAVORITES_KEY) cb();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    favoriteListeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getFavSnapshot(): LiveRadioStation[] {
  if (typeof window === "undefined") return EMPTY_FAVS;
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (raw === cachedFavRaw) return cachedFavList;
    cachedFavRaw = raw;
    if (!raw) {
      cachedFavList = EMPTY_FAVS;
      return EMPTY_FAVS;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedFavList = Array.isArray(parsed)
      ? (parsed as LiveRadioStation[])
      : EMPTY_FAVS;
    return cachedFavList;
  } catch {
    return EMPTY_FAVS;
  }
}

function writeFavs(next: LiveRadioStation[]) {
  if (typeof window === "undefined") return;
  try {
    const sliced = next.slice(0, 30);
    const raw = JSON.stringify(sliced);
    window.localStorage.setItem(FAVORITES_KEY, raw);
    cachedFavRaw = raw;
    cachedFavList = sliced;
    favoriteListeners.forEach((cb) => cb());
  } catch {
    // Ignore storage errors
  }
}

interface UseFloatingRadioOptions {
  audioRef: RefObject<HTMLAudioElement | null>;
  enabledTeam: boolean;
  enabledLive: boolean;
  onBeforePlay?: () => void;
}

export function useFloatingRadio({
  audioRef,
  enabledTeam,
  enabledLive,
  onBeforePlay,
}: UseFloatingRadioOptions) {
  const activeSourceRef = useRef<RadioSubMode>("team");
  const playAttemptRef = useRef(0);
  const isTryingFallbacksRef = useRef(false);

  // Shared audio playback state
  const [playingSource, setPlayingSource] = useState<RadioSubMode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Team Radio state (lazy-fetched when user visits F1 Team Radio tab)
  const [teamPayload, setTeamPayload] = useState<TeamRadioPayload | null>(null);
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamYear, setTeamYear] = useState<number | null>(null);
  const [teamSessionKey, setTeamSessionKey] = useState<number | null>(null);
  const [teamDriverFilter, setTeamDriverFilter] = useState<number | "all">(
    "all"
  );
  const [teamQuery, setTeamQuery] = useState("");
  const [activeTeamClipId, setActiveTeamClipId] = useState<string | null>(null);
  const [teamReloadTick, setTeamReloadTick] = useState(0);

  // Live Radio state (lazy-fetched when user visits Live Radio tab)
  const favorites = useSyncExternalStore(
    subscribeFavs,
    getFavSnapshot,
    () => EMPTY_FAVS
  );
  const [liveFilter, setLiveFilter] = useState<LiveStationFilter>("featured");
  const [liveCountry, setLiveCountry] = useState<string>("ALL");
  const [liveCountries, setLiveCountries] = useState<RadioCountryEntry[]>(() =>
    WORLD_RADIO_COUNTRIES.filter((c) => c.code !== "ALL").map((c) => ({
      code: c.code,
      stationCount: 0,
    }))
  );
  const [liveQuery, setLiveQuery] = useState("");
  const [liveSubmittedQuery, setLiveSubmittedQuery] = useState("");
  const [liveStations, setLiveStations] = useState<LiveRadioStation[]>(
    CURATED_LIVE_STATIONS
  );
  const [liveLoading, setLiveLoading] = useState(false);
  const [activeLiveStation, setActiveLiveStation] =
    useState<LiveRadioStation | null>(CURATED_LIVE_STATIONS[0] ?? null);
  const [liveReloadTick, setLiveReloadTick] = useState(0);

  // Fetch OpenF1 Team Radio only after user activates team tab
  useEffect(() => {
    if (!enabledTeam) return;
    const controller = new AbortController();

    async function load() {
      setTeamLoading(true);
      try {
        const params = new URLSearchParams();
        if (teamYear) params.set("year", String(teamYear));
        if (teamSessionKey) params.set("session_key", String(teamSessionKey));
        const qs = params.toString();
        const res = await fetch(`/api/f1/team-radio${qs ? `?${qs}` : ""}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as TeamRadioPayload;
        if (!controller.signal.aborted) {
          setTeamPayload(data);
        }
      } catch {
        // Keep previous state on abort/transient failure
      } finally {
        if (!controller.signal.aborted) {
          setTeamLoading(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [enabledTeam, teamYear, teamSessionKey, teamReloadTick]);

  // Fetch full worldwide country list once when live tab activates
  useEffect(() => {
    if (!enabledLive) return;
    const controller = new AbortController();

    async function loadCountries() {
      try {
        const res = await fetch("/api/radio/countries", {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { countries?: RadioCountryEntry[] };
        if (
          !controller.signal.aborted &&
          Array.isArray(data.countries) &&
          data.countries.length > 0
        ) {
          setLiveCountries(data.countries);
        }
      } catch {
        // Keep default countries on abort/offline
      }
    }

    void loadCountries();
    return () => controller.abort();
  }, [enabledLive]);

  // Fetch Live Radio stations only after user activates live tab
  useEffect(() => {
    if (!enabledLive || liveFilter === "favorites") return;
    const controller = new AbortController();

    async function load() {
      setLiveLoading(true);
      try {
        const params = new URLSearchParams({ genre: liveFilter });
        if (liveCountry && liveCountry !== "ALL") {
          params.set("country", liveCountry);
        }
        if (liveSubmittedQuery.trim()) {
          params.set("q", liveSubmittedQuery.trim());
        }
        const res = await fetch(`/api/radio/stations?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as LiveRadioPayload;
        if (!controller.signal.aborted) {
          setLiveStations(data.stations);
          if (data.stations.length > 0 && activeSourceRef.current !== "live") {
            setActiveLiveStation(data.stations[0]);
          }
        }
      } catch {
        if (!controller.signal.aborted) {
          setLiveStations(CURATED_LIVE_STATIONS);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLiveLoading(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [enabledLive, liveFilter, liveCountry, liveSubmittedQuery, liveReloadTick]);

  const filteredTeamClips = useMemo(() => {
    const q = teamQuery.trim().toLowerCase();
    return (teamPayload?.clips ?? []).filter((clip) => {
      if (teamDriverFilter !== "all" && clip.driverNumber !== teamDriverFilter) {
        return false;
      }
      if (!q) return true;
      return (
        clip.driverName.toLowerCase().includes(q) ||
        clip.driverCode.toLowerCase().includes(q) ||
        clip.teamName.toLowerCase().includes(q) ||
        String(clip.driverNumber).includes(q)
      );
    });
  }, [teamPayload, teamDriverFilter, teamQuery]);

  const activeTeamClip: TeamRadioClip | null = useMemo(() => {
    if (!filteredTeamClips.length) return null;
    if (activeTeamClipId) {
      const found = filteredTeamClips.find((c) => c.id === activeTeamClipId);
      if (found) return found;
    }
    return filteredTeamClips[0];
  }, [filteredTeamClips, activeTeamClipId]);

  const visibleLiveStations = useMemo(() => {
    if (liveFilter === "favorites") {
      const q = liveSubmittedQuery.trim().toLowerCase();
      if (!q) return favorites;
      return favorites.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.country.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return liveStations;
  }, [liveFilter, favorites, liveStations, liveSubmittedQuery]);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((s) => s.id)),
    [favorites]
  );

  const stopAudio = useCallback(() => {
    playAttemptRef.current += 1;
    isTryingFallbacksRef.current = false;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setIsPlaying(false);
    setIsBuffering(false);
    setPlayingSource(null);
  }, [audioRef]);

  const playTeamClip = useCallback(
    async (clip: TeamRadioClip) => {
      const audio = audioRef.current;
      if (!audio) return;

      onBeforePlay?.();
      setAudioError(null);
      activeSourceRef.current = "team";
      setPlayingSource("team");
      setActiveTeamClipId(clip.id);
      setIsBuffering(true);

      if (audio.src !== clip.recordingUrl) {
        audio.src = clip.recordingUrl;
        audio.load();
        setCurrentTime(0);
        setDuration(0);
      }

      try {
        await audio.play();
        setIsPlaying(true);
        setIsBuffering(false);
      } catch {
        setIsPlaying(false);
        setIsBuffering(false);
        setAudioError("Could not play this F1 team radio clip.");
      }
    },
    [audioRef, onBeforePlay]
  );

  const playLiveStation = useCallback(
    async (station: LiveRadioStation) => {
      const audio = audioRef.current;
      if (!audio) return;

      const attemptId = ++playAttemptRef.current;
      onBeforePlay?.();
      setAudioError(null);
      activeSourceRef.current = "live";
      setPlayingSource("live");
      setActiveLiveStation(station);
      setIsBuffering(true);

      const candidates = buildStationStreamCandidates(station);
      isTryingFallbacksRef.current = true;

      for (const candidateUrl of candidates) {
        if (playAttemptRef.current !== attemptId) {
          return;
        }
        try {
          audio.pause();
          audio.src = candidateUrl;
          await audio.play();
          if (playAttemptRef.current !== attemptId) {
            return;
          }
          isTryingFallbacksRef.current = false;
          setIsPlaying(true);
          setIsBuffering(false);
          setAudioError(null);
          return;
        } catch {
          // Try next mirror or same-origin proxy fallback
        }
      }

      if (playAttemptRef.current !== attemptId) return;
      isTryingFallbacksRef.current = false;
      setIsPlaying(false);
      setIsBuffering(false);
      setAudioError(`Unable to connect to "${station.name}".`);
    },
    [audioRef, onBeforePlay]
  );

  const togglePlayForMode = useCallback(
    (mode: RadioSubMode) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (mode === "team") {
        if (!activeTeamClip) return;
        if (playingSource === "team" && isPlaying) {
          audio.pause();
          setIsPlaying(false);
          return;
        }
        void playTeamClip(activeTeamClip);
      } else {
        const target = activeLiveStation ?? visibleLiveStations[0];
        if (!target) return;
        if (playingSource === "live" && (isPlaying || isBuffering)) {
          stopAudio();
          return;
        }
        void playLiveStation(target);
      }
    },
    [
      audioRef,
      activeTeamClip,
      activeLiveStation,
      visibleLiveStations,
      playingSource,
      isPlaying,
      isBuffering,
      playTeamClip,
      playLiveStation,
      stopAudio,
    ]
  );

  const stepForMode = useCallback(
    (mode: RadioSubMode, direction: -1 | 1) => {
      if (mode === "team") {
        if (filteredTeamClips.length === 0) return;
        const idx = activeTeamClip
          ? filteredTeamClips.findIndex((c) => c.id === activeTeamClip.id)
          : 0;
        const nextIdx =
          (idx + direction + filteredTeamClips.length) %
          filteredTeamClips.length;
        const next = filteredTeamClips[nextIdx];
        if (next) void playTeamClip(next);
      } else {
        if (visibleLiveStations.length === 0) return;
        const idx = activeLiveStation
          ? visibleLiveStations.findIndex((s) => s.id === activeLiveStation.id)
          : 0;
        const nextIdx =
          (idx + direction + visibleLiveStations.length) %
          visibleLiveStations.length;
        const next = visibleLiveStations[nextIdx];
        if (next) void playLiveStation(next);
      }
    },
    [
      filteredTeamClips,
      activeTeamClip,
      visibleLiveStations,
      activeLiveStation,
      playTeamClip,
      playLiveStation,
    ]
  );

  const seek = useCallback(
    (seconds: number) => {
      setCurrentTime(seconds);
      if (audioRef.current && Number.isFinite(seconds)) {
        audioRef.current.currentTime = seconds;
      }
    },
    [audioRef]
  );

  const toggleFavorite = useCallback(
    (station: LiveRadioStation) => {
      if (favoriteIds.has(station.id)) {
        writeFavs(favorites.filter((s) => s.id !== station.id));
      } else {
        writeFavs([station, ...favorites]);
      }
    },
    [favoriteIds, favorites]
  );

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    setIsBuffering(false);
    if (activeSourceRef.current === "team" && filteredTeamClips.length > 1) {
      const idx = activeTeamClip
        ? filteredTeamClips.findIndex((c) => c.id === activeTeamClip.id)
        : -1;
      if (idx >= 0 && idx + 1 < filteredTeamClips.length) {
        void playTeamClip(filteredTeamClips[idx + 1]);
      }
    }
  }, [filteredTeamClips, activeTeamClip, playTeamClip]);

  return {
    playingSource,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    audioError,
    setAudioError,
    setCurrentTime,
    setDuration,
    setIsPlaying,
    setIsBuffering,
    isTryingFallbacksRef,
    handleEnded,
    stopAudio,
    seek,
    togglePlayForMode,
    stepForMode,
    // Team radio
    teamPayload,
    teamLoading,
    teamYear,
    setTeamYear: (yr: number) => {
      setTeamYear(yr);
      setTeamSessionKey(null);
      setTeamDriverFilter("all");
      setActiveTeamClipId(null);
    },
    setTeamSessionKey: (key: number) => {
      setTeamSessionKey(key);
      setTeamDriverFilter("all");
      setActiveTeamClipId(null);
    },
    teamDriverFilter,
    setTeamDriverFilter,
    teamQuery,
    setTeamQuery,
    filteredTeamClips,
    activeTeamClip,
    playTeamClip,
    refreshTeam: () => setTeamReloadTick((n) => n + 1),
    // Live radio
    liveFilter,
    setLiveFilter: (filter: LiveStationFilter) => {
      setLiveFilter(filter);
      if (filter === "kr") {
        setLiveCountry("KR");
      } else if (filter === "featured" && liveCountry === "KR") {
        setLiveCountry("ALL");
      }
      if (filter !== "favorites") {
        setLiveQuery("");
        setLiveSubmittedQuery("");
      }
    },
    liveCountry,
    liveCountries,
    setLiveCountry: (country: string) => {
      setLiveCountry(country);
      if (liveFilter === "favorites") {
        setLiveFilter("featured");
      }
    },
    liveQuery,
    setLiveQuery,
    submitLiveSearch: () => setLiveSubmittedQuery(liveQuery.trim()),
    clearLiveSearch: () => {
      setLiveQuery("");
      setLiveSubmittedQuery("");
    },
    visibleLiveStations,
    liveLoading,
    activeLiveStation,
    playLiveStation,
    favorites,
    favoriteIds,
    toggleFavorite,
    refreshLive: () => setLiveReloadTick((n) => n + 1),
  };
}
