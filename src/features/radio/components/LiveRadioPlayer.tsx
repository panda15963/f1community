"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import {
  buildStationStreamCandidates,
  CURATED_LIVE_STATIONS,
  formatRadioCountryName,
  WORLD_RADIO_COUNTRIES,
  type LiveRadioPayload,
  type LiveRadioStation,
  type RadioCountryEntry,
  type RadioGenreFilter,
} from "../types/liveRadio";

const FAVORITES_STORAGE_KEY = "f1community.liveRadioFavorites.v1";
const EQUALIZER_BARS = [38, 82, 54, 94, 46, 76, 62, 90, 50, 74, 58, 86];

const favoriteListeners = new Set<() => void>();
let cachedFavoritesRaw: string | null = null;
let cachedFavoritesList: LiveRadioStation[] = [];
const EMPTY_FAVORITES: LiveRadioStation[] = [];

function subscribeFavorites(callback: () => void) {
  favoriteListeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === FAVORITES_STORAGE_KEY) callback();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    favoriteListeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getFavoritesSnapshot(): LiveRadioStation[] {
  if (typeof window === "undefined") return EMPTY_FAVORITES;
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (raw === cachedFavoritesRaw) return cachedFavoritesList;
    cachedFavoritesRaw = raw;
    if (!raw) {
      cachedFavoritesList = EMPTY_FAVORITES;
      return cachedFavoritesList;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedFavoritesList = Array.isArray(parsed)
      ? (parsed as LiveRadioStation[])
      : EMPTY_FAVORITES;
    return cachedFavoritesList;
  } catch {
    return EMPTY_FAVORITES;
  }
}

function saveFavorites(next: LiveRadioStation[]) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next.slice(0, 30));
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, serialized);
    cachedFavoritesRaw = serialized;
    cachedFavoritesList = next.slice(0, 30);
    favoriteListeners.forEach((cb) => cb());
  } catch {
    // Ignore storage quota errors
  }
}

type StationFilterTab = RadioGenreFilter | "favorites";

export function LiveRadioPlayer() {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  const favorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    () => EMPTY_FAVORITES
  );

  const [activeFilter, setActiveFilter] =
    useState<StationFilterTab>("featured");
  const [selectedCountry, setSelectedCountry] = useState<string>("ALL");
  const [countries, setCountries] = useState<RadioCountryEntry[]>(() =>
    WORLD_RADIO_COUNTRIES.filter((c) => c.code !== "ALL").map((c) => ({
      code: c.code,
      stationCount: 0,
    }))
  );
  const [searchDraft, setSearchDraft] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");

  const [stations, setStations] = useState<LiveRadioStation[]>(
    CURATED_LIVE_STATIONS
  );
  const [source, setSource] = useState<"radio-browser" | "curated">("curated");
  const [loading, setLoading] = useState(true);
  const [reloadTick, setReloadTick] = useState(0);

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playAttemptRef = useRef(0);
  const isTryingFallbacksRef = useRef(false);
  const [activeStation, setActiveStation] = useState<LiveRadioStation | null>(
    CURATED_LIVE_STATIONS[0] ?? null
  );
  const [status, setStatus] = useState<"idle" | "buffering" | "playing">(
    "idle"
  );
  const [audioError, setAudioError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/radio/countries", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { countries?: RadioCountryEntry[] } | null) => {
        if (
          !controller.signal.aborted &&
          data?.countries &&
          data.countries.length > 0
        ) {
          setCountries(data.countries);
        }
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (activeFilter === "favorites") return;
    const controller = new AbortController();

    async function loadStations() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("genre", activeFilter);
        if (selectedCountry && selectedCountry !== "ALL") {
          params.set("country", selectedCountry);
        }
        if (submittedQuery.trim()) {
          params.set("q", submittedQuery.trim());
        }

        const res = await fetch(`/api/radio/stations?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = (await res.json()) as LiveRadioPayload;
        if (controller.signal.aborted) return;

        setStations(data.stations);
        setSource(data.source);
        if (data.stations.length > 0) {
          setActiveStation((prev) => prev ?? data.stations[0]);
        }
      } catch {
        if (controller.signal.aborted) return;
        setStations(CURATED_LIVE_STATIONS);
        setSource("curated");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadStations();
    return () => controller.abort();
  }, [activeFilter, selectedCountry, submittedQuery, reloadTick]);

  // Stop live stream cleanly on unmount (e.g. when switching back to F1 Team Radio tab)
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      }
    };
  }, []);

  const visibleStations = useMemo(() => {
    if (activeFilter === "favorites") {
      const q = submittedQuery.trim().toLowerCase();
      if (!q) return favorites;
      return favorites.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.country.toLowerCase().includes(q) ||
          s.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    return stations;
  }, [activeFilter, favorites, stations, submittedQuery]);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((item) => item.id)),
    [favorites]
  );

  const toggleFavorite = (station: LiveRadioStation) => {
    const exists = favoriteIds.has(station.id);
    if (exists) {
      saveFavorites(favorites.filter((item) => item.id !== station.id));
    } else {
      saveFavorites([station, ...favorites]);
    }
  };

  const stopPlayback = useCallback(() => {
    playAttemptRef.current += 1;
    isTryingFallbacksRef.current = false;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setStatus("idle");
  }, []);

  const playStation = useCallback(
    async (station: LiveRadioStation) => {
      const audio = audioRef.current;
      if (!audio) return;

      const attemptId = ++playAttemptRef.current;
      setAudioError(null);
      setActiveStation(station);
      setStatus("buffering");

      const candidates = buildStationStreamCandidates(station);
      isTryingFallbacksRef.current = true;

      for (const candidateUrl of candidates) {
        if (playAttemptRef.current !== attemptId) return;
        try {
          audio.pause();
          audio.src = candidateUrl;
          await audio.play();
          if (playAttemptRef.current !== attemptId) return;
          isTryingFallbacksRef.current = false;
          setStatus("playing");
          setAudioError(null);
          return;
        } catch {
          // Try next mirror or same-origin stream proxy
        }
      }

      if (playAttemptRef.current !== attemptId) return;
      isTryingFallbacksRef.current = false;
      setStatus("idle");
      setAudioError(
        isKo
          ? `"${station.name}" 스트림에 연결하지 못했습니다. 다른 방송국을 선택해 보세요.`
          : `Unable to connect to "${station.name}". Try selecting another station.`
      );
    },
    [isKo]
  );

  const handleTogglePlay = useCallback(
    (station?: LiveRadioStation) => {
      const target = station ?? activeStation ?? visibleStations[0];
      if (!target) return;

      if (activeStation?.id === target.id && status !== "idle") {
        stopPlayback();
        return;
      }
      void playStation(target);
    },
    [activeStation, visibleStations, status, stopPlayback, playStation]
  );

  const handleStepStation = (direction: -1 | 1) => {
    if (visibleStations.length === 0) return;
    const currentIdx = activeStation
      ? visibleStations.findIndex((s) => s.id === activeStation.id)
      : -1;
    const baseIdx = currentIdx >= 0 ? currentIdx : 0;
    const nextIdx =
      (baseIdx + direction + visibleStations.length) % visibleStations.length;
    const nextStation = visibleStations[nextIdx];
    if (nextStation) {
      void playStation(nextStation);
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(searchDraft.trim());
  };

  const filterChips: Array<{ id: StationFilterTab; label: string }> = [
    { id: "featured", label: isKo ? "추천" : "Featured" },
    { id: "kr", label: isKo ? "한국 라디오" : "Korea (KR)" },
    {
      id: "favorites",
      label: isKo
        ? `즐겨찾기 (${favorites.length})`
        : `Favorites (${favorites.length})`,
    },
    { id: "kpop", label: "K-Pop" },
    { id: "pop", label: "Pop" },
    { id: "lofi", label: "Lo-Fi / Chill" },
    { id: "jazz", label: "Jazz" },
    { id: "rock", label: "Rock" },
    { id: "electronic", label: "Electronic" },
    { id: "news", label: isKo ? "뉴스 · 토크" : "News" },
    { id: "classical", label: isKo ? "클래식" : "Classical" },
  ];

  const isPlaying = status === "playing";
  const isBuffering = status === "buffering";
  const currentStation = activeStation ?? visibleStations[0] ?? null;

  return (
    <div className="space-y-6">
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => setStatus("playing")}
        onWaiting={() => setStatus("buffering")}
        onPause={() => setStatus("idle")}
        onError={(e) => {
          if (
            !e.currentTarget.getAttribute("src") ||
            isTryingFallbacksRef.current
          ) {
            return;
          }
          setStatus("idle");
          if (activeStation) {
            setAudioError(
              isKo
                ? `"${activeStation.name}" 방송 스트림이 응답하지 않습니다. 다른 채널을 선택해 주세요.`
                : `"${activeStation.name}" stream is currently offline. Please choose another station.`
            );
          }
        }}
      />

      {/* Live Radio Now-Playing Deck */}
      <div className="overflow-hidden rounded-tr-2xl rounded-br-md rounded-bl-md rounded-tl-sm border border-f1-border border-t-4 border-t-f1-red bg-f1-surface shadow-xs">
        <div className="p-4 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Active Station Info */}
            <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
              <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-f1-red font-mono text-white shadow-xs sm:h-16 sm:w-16">
                <span className="text-[10px] font-bold opacity-85">FM</span>
                <span className="text-lg leading-none font-black uppercase sm:text-xl">
                  {currentStation?.countryCode?.slice(0, 3) ?? "WEB"}
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 font-mono text-[10px] font-black tracking-wider uppercase",
                      isPlaying
                        ? "bg-f1-red text-white"
                        : isBuffering
                          ? "bg-amber-500 text-white"
                          : "bg-f1-bg-alt text-f1-text-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isPlaying
                          ? "f1-live-dot bg-white"
                          : isBuffering
                            ? "animate-ping bg-white"
                            : "bg-f1-text-muted"
                      )}
                    />
                    {isPlaying
                      ? "LIVE ON AIR"
                      : isBuffering
                        ? isKo
                          ? "연결 중..."
                          : "CONNECTING..."
                        : "LIVE RADIO"}
                  </span>

                  {currentStation ? (
                    <span className="font-mono text-[11px] text-f1-text-muted">
                      {currentStation.country} · {currentStation.codec}
                      {currentStation.bitrate > 0
                        ? ` ${currentStation.bitrate}kbps`
                        : ""}
                    </span>
                  ) : null}
                </div>

                <h2 className="mt-1 truncate font-display text-lg font-black tracking-tight text-f1-text sm:text-xl">
                  {currentStation?.name ?? t.radio.liveNoStations}
                </h2>

                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {(currentStation?.tags ?? []).slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] text-f1-text-secondary"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Equalizer + Transport */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
              <div
                aria-hidden="true"
                className="flex h-10 items-end justify-center gap-1 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2"
              >
                {EQUALIZER_BARS.map((height, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      "w-1 rounded-full bg-f1-red transition-all duration-300",
                      isPlaying ? "animate-pulse" : "opacity-40"
                    )}
                    style={{
                      height: `${isPlaying ? height : Math.max(20, Math.round(height * 0.35))}%`,
                      animationDelay: `${idx * 80}ms`,
                    }}
                  />
                ))}
              </div>

              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={visibleStations.length <= 1}
                  onClick={() => handleStepStation(-1)}
                  aria-label={isKo ? "이전 방송국" : "Previous station"}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt text-f1-text transition-colors hover:border-f1-red disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                  </svg>
                </button>

                <button
                  type="button"
                  disabled={!currentStation}
                  onClick={() => handleTogglePlay()}
                  aria-label={
                    status !== "idle"
                      ? isKo
                        ? "재생 정지"
                        : "Stop radio"
                      : isKo
                        ? "라디오 재생"
                        : "Play radio"
                  }
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-f1-red text-white shadow-sm transition-colors hover:bg-f1-red-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {status !== "idle" ? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <rect x="6" y="6" width="12" height="12" rx="1.5" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="ml-0.5 h-5 w-5"
                      aria-hidden="true"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>

                <button
                  type="button"
                  disabled={visibleStations.length <= 1}
                  onClick={() => handleStepStation(1)}
                  aria-label={isKo ? "다음 방송국" : "Next station"}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt text-f1-text transition-colors hover:border-f1-red disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Favorite & Homepage Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-f1-border pt-4">
              {currentStation ? (
                <button
                  type="button"
                  onClick={() => toggleFavorite(currentStation)}
                  className={cn(
                    "cursor-pointer rounded border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors",
                    favoriteIds.has(currentStation.id)
                      ? "border-amber-500 bg-amber-500 text-white"
                      : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                  )}
                >
                  {favoriteIds.has(currentStation.id)
                    ? isKo
                      ? "★ 즐겨찾기됨"
                      : "★ Saved"
                    : isKo
                      ? "☆ 즐겨찾기"
                      : "☆ Save"}
                </button>
              ) : null}

              {currentStation?.homepage ? (
                <a
                  href={currentStation.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] font-semibold text-f1-text-secondary underline-offset-4 hover:text-f1-red hover:underline"
                >
                  WEB ↗
                </a>
              ) : null}
          </div>

          {audioError ? (
            <div className="mt-3 flex flex-col items-start justify-between gap-2 rounded bg-f1-red/10 px-3 py-2 text-xs font-medium text-f1-red sm:flex-row sm:items-center">
              <span>{audioError}</span>
              <button
                type="button"
                onClick={() => handleStepStation(1)}
                className="shrink-0 cursor-pointer rounded bg-f1-red px-2.5 py-1 font-mono text-[11px] font-bold text-white"
              >
                {isKo ? "다음 채널" : "Next Station"}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Genre Chips & Global Station Search */}
      <Card variant="default" className="space-y-4 p-4 sm:p-5">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <select
            aria-label={isKo ? "국가 선택" : "Select country"}
            value={selectedCountry}
            onChange={(e) => {
              setSelectedCountry(e.target.value);
              if (activeFilter === "favorites") setActiveFilter("featured");
            }}
            className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 font-display text-xs font-bold text-f1-text focus:border-f1-red focus:outline-none sm:w-52"
          >
            <option value="ALL">
              {formatRadioCountryName("ALL", locale)}
            </option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {formatRadioCountryName(c.code, locale, c.stationCount)}
              </option>
            ))}
          </select>
          <input
            type="search"
            value={searchDraft}
            onChange={(e) => {
              setSearchDraft(e.target.value);
              if (!e.target.value.trim() && submittedQuery) {
                setSubmittedQuery("");
              }
            }}
            placeholder={t.radio.liveSearchPlaceholder}
            className="w-full flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="flex-1 uppercase sm:flex-none"
            >
              {isKo ? "방송국 검색" : "Search"}
            </Button>
            {activeFilter !== "favorites" ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={loading}
                onClick={() => setReloadTick((prev) => prev + 1)}
                className="uppercase"
              >
                {isKo ? "새로고침" : "Refresh"}
              </Button>
            ) : null}
          </div>
        </form>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {filterChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => {
                setActiveFilter(chip.id);
                if (chip.id !== "favorites") {
                  setSubmittedQuery("");
                  setSearchDraft("");
                }
              }}
              className={cn(
                "shrink-0 cursor-pointer rounded-full px-3 py-1.5 font-display text-xs font-bold tracking-wide transition-colors",
                activeFilter === chip.id
                  ? "bg-f1-red text-white"
                  : "border border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Station Directory Grid */}
      <div className="overflow-hidden rounded-tr-2xl rounded-br-md rounded-bl-md rounded-tl-sm border border-f1-border bg-f1-surface shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {t.radio.liveDirectoryTitle}
            </h3>
            <span className="rounded bg-f1-bg-alt px-2 py-0.5 font-mono text-[11px] font-bold text-f1-text-muted tabular-nums">
              {visibleStations.length}
            </span>
          </div>
          <span className="font-mono text-[10px] tracking-wider text-f1-text-muted uppercase">
            {source === "radio-browser"
              ? "LIVE DIRECTORY · RADIO BROWSER"
              : "CURATED HTTPS STREAMS"}
          </span>
        </div>

        {loading && activeFilter !== "favorites" ? (
          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse rounded-lg bg-f1-bg-alt"
              />
            ))}
          </div>
        ) : visibleStations.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <p className="font-display text-sm font-bold text-f1-text">
              {activeFilter === "favorites"
                ? isKo
                  ? "저장된 즐겨찾기 방송국이 없습니다"
                  : "No favorite radio stations saved yet"
                : t.radio.liveNoStations}
            </p>
            <p className="mt-1.5 text-xs text-f1-text-secondary">
              {activeFilter === "favorites"
                ? isKo
                  ? "방송국 옆 ☆ 버튼을 눌러 자주 듣는 라디오를 저장해 보세요."
                  : "Tap the star button next to any station to save it here."
                : isKo
                  ? "다른 장르나 검색어로 다시 찾아보세요."
                  : "Try another genre filter or station search keyword."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 divide-y divide-f1-border md:grid-cols-2 md:divide-y-0">
            {visibleStations.map((station) => {
              const isCurrent = activeStation?.id === station.id;
              const isStationLive = isCurrent && status !== "idle";
              const isFav = favoriteIds.has(station.id);

              return (
                <div
                  key={station.id}
                  className={cn(
                    "flex items-center justify-between gap-3 border-b border-f1-border px-4 py-3.5 transition-colors md:odd:border-r",
                    isCurrent ? "bg-f1-bg-alt" : "hover:bg-f1-bg-alt/60"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => handleTogglePlay(station)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                        isStationLive
                          ? "border-f1-red bg-f1-red text-white"
                          : "border-f1-border bg-f1-surface text-f1-text hover:border-f1-red"
                      )}
                    >
                      {isStationLive ? (
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        >
                          <rect x="6" y="6" width="12" height="12" rx="1.5" />
                        </svg>
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="ml-0.5 h-3.5 w-3.5"
                          aria-hidden="true"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-display text-sm font-bold text-f1-text">
                          {station.name}
                        </span>
                        {isStationLive ? (
                          <span className="shrink-0 rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white uppercase">
                            LIVE
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-f1-text-muted">
                        <span className="truncate">{station.country}</span>
                        <span>·</span>
                        <span>
                          {station.codec}
                          {station.bitrate > 0 ? ` ${station.bitrate}k` : ""}
                        </span>
                        {station.tags[0] ? (
                          <>
                            <span>·</span>
                            <span className="truncate text-f1-text-secondary">
                              #{station.tags[0]}
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(station)}
                    aria-label={
                      isFav
                        ? isKo
                          ? "즐겨찾기 해제"
                          : "Remove favorite"
                        : isKo
                          ? "즐겨찾기 추가"
                          : "Add favorite"
                    }
                    className={cn(
                      "flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border text-sm transition-colors",
                      isFav
                        ? "border-amber-500 bg-amber-500 text-white"
                        : "border-f1-border bg-f1-surface text-f1-text-muted hover:border-f1-red hover:text-f1-text"
                    )}
                  >
                    {isFav ? "★" : "☆"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
