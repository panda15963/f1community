"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type {
  TeamRadioClip,
  TeamRadioPayload,
} from "../types/teamRadio";

const PLAYBACK_RATES = [1, 1.25, 1.5] as const;
const EQUALIZER_BARS = [42, 76, 58, 92, 48, 84, 64, 96, 52, 78, 60, 88, 46, 70];

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatRadioTimestamp(iso: string, locale: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === "ko" ? "ko-KR" : "en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

function formatSessionDate(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

interface TeamRadioConsoleProps {
  embedded?: boolean;
}

export function TeamRadioConsole({ embedded = false }: TeamRadioConsoleProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  const [payload, setPayload] = useState<TeamRadioPayload | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedSessionKey, setSelectedSessionKey] = useState<number | null>(
    null
  );
  const [selectedDriver, setSelectedDriver] = useState<number | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "chronological">(
    "newest"
  );

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] =
    useState<(typeof PLAYBACK_RATES)[number]>(1);
  const [autoPlayNext, setAutoPlayNext] = useState(true);
  const [audioError, setAudioError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRadio() {
      setLoading(true);
      setFetchError(null);

      try {
        const params = new URLSearchParams();
        if (selectedYear) params.set("year", String(selectedYear));
        if (selectedSessionKey) {
          params.set("session_key", String(selectedSessionKey));
        }

        const qs = params.toString();
        const res = await fetch(`/api/f1/team-radio${qs ? `?${qs}` : ""}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = (await res.json()) as TeamRadioPayload;
        if (controller.signal.aborted) return;

        setPayload(data);
        if (data.error) {
          setFetchError(data.error);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setFetchError(
          err instanceof Error
            ? err.message
            : "Failed to load OpenF1 Team Radio."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadRadio();
    return () => controller.abort();
  }, [selectedYear, selectedSessionKey, reloadTick]);

  const clipCountByDriver = useMemo(() => {
    const counts = new Map<number, number>();
    for (const clip of payload?.clips ?? []) {
      counts.set(clip.driverNumber, (counts.get(clip.driverNumber) ?? 0) + 1);
    }
    return counts;
  }, [payload]);

  const filteredClips = useMemo(() => {
    const base = payload?.clips ?? [];
    const q = searchQuery.trim().toLowerCase();

    const filtered = base.filter((clip) => {
      if (selectedDriver !== "all" && clip.driverNumber !== selectedDriver) {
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

    if (sortOrder === "chronological") {
      return [...filtered].reverse();
    }
    return filtered;
  }, [payload, selectedDriver, searchQuery, sortOrder]);

  const activeClip: TeamRadioClip | null = useMemo(() => {
    if (!filteredClips.length) return null;
    if (activeClipId) {
      const found = filteredClips.find((c) => c.id === activeClipId);
      if (found) return found;
    }
    return filteredClips[0];
  }, [filteredClips, activeClipId]);

  const activeIndex = useMemo(() => {
    if (!activeClip) return -1;
    return filteredClips.findIndex((c) => c.id === activeClip.id);
  }, [filteredClips, activeClip]);

  const playClip = useCallback(
    async (clip: TeamRadioClip) => {
      const audio = audioRef.current;
      if (!audio) return;

      setAudioError(null);
      setActiveClipId(clip.id);

      if (audio.src !== clip.recordingUrl) {
        audio.src = clip.recordingUrl;
        audio.load();
        setCurrentTime(0);
        setDuration(0);
      }

      audio.playbackRate = playbackRate;

      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        setAudioError(
          isKo
            ? "브라우저에서 오디오 자동 재생이 차단되었거나 음원을 불러오지 못했습니다. 재생 버튼을 다시 눌러주세요."
            : "Audio playback could not start automatically. Tap play again or open the MP3 directly."
        );
      }
    },
    [playbackRate, isKo]
  );

  const togglePlayPause = useCallback(
    async (targetClip?: TeamRadioClip) => {
      const clip = targetClip ?? activeClip;
      if (!clip) return;
      const audio = audioRef.current;
      if (!audio) return;

      if (activeClip?.id === clip.id && audio.src === clip.recordingUrl) {
        if (isPlaying) {
          audio.pause();
          setIsPlaying(false);
        } else {
          await playClip(clip);
        }
        return;
      }

      await playClip(clip);
    },
    [activeClip, isPlaying, playClip]
  );

  const handleStepClip = useCallback(
    (direction: -1 | 1) => {
      if (filteredClips.length === 0) return;
      const baseIndex = activeIndex >= 0 ? activeIndex : 0;
      const nextIndex =
        (baseIndex + direction + filteredClips.length) % filteredClips.length;
      const nextClip = filteredClips[nextIndex];
      if (nextClip) {
        void playClip(nextClip);
      }
    },
    [filteredClips, activeIndex, playClip]
  );

  const handleCycleRate = () => {
    const idx = PLAYBACK_RATES.indexOf(playbackRate);
    const nextRate = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  const handleSeek = (nextTime: number) => {
    setCurrentTime(nextTime);
    if (audioRef.current && Number.isFinite(nextTime)) {
      audioRef.current.currentTime = nextTime;
    }
  };

  const handleYearChange = (year: number) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setActiveClipId(null);
    setSelectedDriver("all");
    setSelectedSessionKey(null);
    setSelectedYear(year);
  };

  const handleSessionChange = (sessionKey: number) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setActiveClipId(null);
    setSelectedDriver("all");
    setSelectedSessionKey(sessionKey);
  };

  const availableYears = payload?.availableYears ?? [2026, 2025, 2024, 2023];
  const effectiveYear = selectedYear ?? payload?.year ?? 2025;
  const activeSession = payload?.activeSession ?? null;

  return (
    <div className="space-y-6">
      {!embedded ? (
        <PageHeader
          eyebrow={t.radio.eyebrow}
          title={t.radio.title}
          description={t.radio.description}
          actions={
            <Button
              variant="secondary"
              size="sm"
              disabled={loading}
              onClick={() => setReloadTick((prev) => prev + 1)}
              className="w-full uppercase sm:w-auto"
            >
              {loading ? t.radio.loading : t.radio.refresh}
            </Button>
          }
        />
      ) : null}

      {/* Hidden shared HTML5 Audio Element */}
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          e.currentTarget.playbackRate = playbackRate;
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          if (autoPlayNext && filteredClips.length > 1 && activeIndex >= 0) {
            const nextIndex = activeIndex + 1;
            if (nextIndex < filteredClips.length) {
              void playClip(filteredClips[nextIndex]);
            }
          }
        }}
        onError={() => {
          setIsPlaying(false);
          setAudioError(
            isKo
              ? "해당 무전 오디오 파일을 재생할 수 없습니다."
              : "Unable to play this team radio recording."
          );
        }}
      />

      {/* Pit-Wall Broadcast Now-Playing Deck */}
      <div
        className="overflow-hidden rounded-tr-2xl rounded-br-md rounded-bl-md rounded-tl-sm border border-f1-border border-t-4 bg-f1-surface shadow-xs"
        style={{
          borderTopColor: activeClip?.teamColor ?? "#E10600",
        }}
      >
        <div className="p-4 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Active Driver Identity */}
            <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
              <div
                className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg font-mono text-white shadow-xs sm:h-16 sm:w-16"
                style={{
                  backgroundColor: activeClip?.teamColor ?? "#E10600",
                }}
              >
                <span className="text-[10px] font-bold opacity-85">
                  {activeClip ? activeClip.driverCode : "F1"}
                </span>
                <span className="text-xl leading-none font-black tabular-nums sm:text-2xl">
                  {activeClip ? activeClip.driverNumber : "--"}
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 font-mono text-[10px] font-black tracking-wider uppercase",
                      isPlaying
                        ? "bg-f1-red text-white"
                        : "bg-f1-bg-alt text-f1-text-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isPlaying
                          ? "f1-live-dot bg-white"
                          : "bg-f1-text-muted"
                      )}
                    />
                    {isPlaying ? "ON AIR" : "TEAM RADIO"}
                  </span>
                  {activeSession ? (
                    <span className="truncate font-mono text-[11px] text-f1-text-muted">
                      {activeSession.year} {activeSession.meetingName} ·{" "}
                      {activeSession.sessionName}
                    </span>
                  ) : null}
                </div>

                <h2 className="mt-1 truncate font-display text-lg font-black tracking-tight text-f1-text sm:text-xl">
                  {activeClip
                    ? activeClip.driverName
                    : loading
                      ? t.radio.loading
                      : t.radio.noClipsTitle}
                </h2>
                <p className="truncate text-xs text-f1-text-secondary">
                  {activeClip
                    ? `${activeClip.teamName} · ${formatRadioTimestamp(activeClip.date, locale)}`
                    : t.radio.selectHint}
                </p>
              </div>
            </div>

            {/* Waveform Equalizer + Transport Controls */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
              {/* Broadcast Waveform Visualizer */}
              <div
                aria-hidden="true"
                className="flex h-10 items-end justify-center gap-1 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2"
              >
                {EQUALIZER_BARS.map((height, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      "w-1 rounded-full transition-all duration-300",
                      isPlaying ? "animate-pulse" : "opacity-45"
                    )}
                    style={{
                      height: `${isPlaying ? height : Math.max(20, Math.round(height * 0.4))}%`,
                      backgroundColor: activeClip?.teamColor ?? "#E10600",
                      animationDelay: `${idx * 75}ms`,
                    }}
                  />
                ))}
              </div>

              {/* Prev · Play/Pause · Next */}
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={!activeClip || filteredClips.length <= 1}
                  onClick={() => handleStepClip(-1)}
                  aria-label={t.radio.prevClip}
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
                  disabled={!activeClip}
                  onClick={() => void togglePlayPause()}
                  aria-label={isPlaying ? t.radio.pause : t.radio.play}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-f1-red text-white shadow-sm transition-colors hover:bg-f1-red-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isPlaying ? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <rect x="6" y="5" width="4" height="14" rx="1" />
                      <rect x="14" y="5" width="4" height="14" rx="1" />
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
                  disabled={!activeClip || filteredClips.length <= 1}
                  onClick={() => handleStepClip(1)}
                  aria-label={t.radio.nextClip}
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

          {/* Seek Bar & Secondary Audio Controls */}
          <div className="mt-5 space-y-2.5 border-t border-f1-border pt-4">
            <div className="flex items-center gap-3">
              <span className="w-11 shrink-0 font-mono text-[11px] text-f1-text-muted tabular-nums">
                {formatDuration(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={Math.min(currentTime, duration || 1)}
                disabled={!activeClip}
                onChange={(e) => handleSeek(Number(e.target.value))}
                aria-label={isKo ? "재생 위치" : "Playback position"}
                className="h-1.5 flex-1 cursor-pointer accent-f1-red disabled:cursor-not-allowed"
              />
              <span className="w-11 shrink-0 text-right font-mono text-[11px] text-f1-text-muted tabular-nums">
                {formatDuration(duration)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCycleRate}
                  className="cursor-pointer rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1 font-mono text-[11px] font-bold text-f1-text hover:border-f1-red"
                >
                  {playbackRate.toFixed(playbackRate === 1 ? 1 : 2)}x
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPlayNext((prev) => !prev)}
                  className={cn(
                    "cursor-pointer rounded border px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors",
                    autoPlayNext
                      ? "border-f1-red bg-f1-red text-white"
                      : "border-f1-border bg-f1-bg-alt text-f1-text-secondary"
                  )}
                >
                  {t.radio.autoNext}
                </button>
              </div>

              {activeClip ? (
                <a
                  href={activeClip.recordingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] font-semibold text-f1-text-secondary underline-offset-4 hover:text-f1-red hover:underline"
                >
                  MP3 ↗
                </a>
              ) : null}
            </div>

            {audioError ? (
              <p className="rounded bg-f1-red/10 px-3 py-2 text-xs font-medium text-f1-red">
                {audioError}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Filters Card: Season Year, Session Selector, Search, Sort & Driver Chips */}
      <Card variant="default" className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Season Year Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
              {t.radio.seasonLabel}
            </span>
            {availableYears.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => handleYearChange(yr)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 font-mono text-xs font-bold transition-colors",
                  effectiveYear === yr
                    ? "bg-f1-red text-white"
                    : "border border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                )}
              >
                {yr}
              </button>
            ))}
          </div>

          {/* Session Dropdown + Sort + Search */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              aria-label={t.radio.sessionLabel}
              value={activeSession?.sessionKey ?? ""}
              disabled={!payload?.sessions.length}
              onChange={(e) => handleSessionChange(Number(e.target.value))}
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 font-mono text-xs font-semibold text-f1-text sm:w-auto sm:min-w-[240px]"
            >
              {(payload?.sessions ?? []).map((session) => (
                <option key={session.sessionKey} value={session.sessionKey}>
                  {session.meetingName} · {session.sessionName} (
                  {formatSessionDate(session.dateStart)})
                </option>
              ))}
            </select>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.radio.searchPlaceholder}
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-48"
            />

            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) =>
                  prev === "newest" ? "chronological" : "newest"
                )
              }
              className="shrink-0 cursor-pointer rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 font-mono text-xs font-bold text-f1-text hover:border-f1-red"
            >
              {sortOrder === "newest" ? t.radio.sortNewest : t.radio.sortChrono}
            </button>

            {embedded ? (
              <button
                type="button"
                disabled={loading}
                onClick={() => setReloadTick((prev) => prev + 1)}
                className="shrink-0 cursor-pointer rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 font-mono text-xs font-bold text-f1-text hover:border-f1-red disabled:opacity-50"
              >
                {loading ? t.radio.loading : t.radio.refresh}
              </button>
            ) : null}
          </div>
        </div>

        {/* Driver Filter Chips */}
        {payload && payload.drivers.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto border-t border-f1-border pt-3.5 pb-1">
            <button
              type="button"
              onClick={() => setSelectedDriver("all")}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-bold transition-colors",
                selectedDriver === "all"
                  ? "bg-f1-red text-white"
                  : "border border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
              )}
            >
              <span>{t.radio.allDrivers}</span>
              <span className="opacity-80">({payload.clips.length})</span>
            </button>

            {payload.drivers.map((driver) => {
              const count = clipCountByDriver.get(driver.driverNumber) ?? 0;
              const isSelected = selectedDriver === driver.driverNumber;
              return (
                <button
                  key={driver.driverNumber}
                  type="button"
                  onClick={() => setSelectedDriver(driver.driverNumber)}
                  className={cn(
                    "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-bold transition-colors",
                    isSelected
                      ? "bg-f1-text text-f1-bg"
                      : "border border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                  )}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: driver.teamColor }}
                  />
                  <span>
                    #{driver.driverNumber} {driver.code}
                  </span>
                  <span className="text-[10px] opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </Card>

      {/* Error Banner */}
      {fetchError ? (
        <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-f1-red/40 bg-f1-red/10 px-4 py-3 text-xs font-semibold text-f1-red sm:flex-row sm:items-center">
          <span>{fetchError}</span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setReloadTick((prev) => prev + 1)}
          >
            {t.radio.retry}
          </Button>
        </div>
      ) : null}

      {/* Team Radio Transmission List */}
      <div className="overflow-hidden rounded-tr-2xl rounded-br-md rounded-bl-md rounded-tl-sm border border-f1-border bg-f1-surface shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {t.radio.feedTitle}
            </h3>
            <span className="rounded bg-f1-bg-alt px-2 py-0.5 font-mono text-[11px] font-bold text-f1-text-muted tabular-nums">
              {filteredClips.length}
            </span>
          </div>
          <span className="font-mono text-[10px] tracking-wider text-f1-text-muted uppercase">
            SOURCE · OPENF1 API
          </span>
        </div>

        {loading && !payload ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-lg bg-f1-bg-alt"
              />
            ))}
          </div>
        ) : filteredClips.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <p className="font-display text-sm font-bold text-f1-text">
              {t.radio.noClipsTitle}
            </p>
            <p className="mt-1.5 text-xs text-f1-text-secondary">
              {t.radio.noClipsDesc}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-f1-border">
            {filteredClips.map((clip, idx) => {
              const isCurrent = activeClip?.id === clip.id;
              const isRowPlaying = isCurrent && isPlaying;

              return (
                <div
                  key={clip.id}
                  className={cn(
                    "flex items-center justify-between gap-3 px-4 py-3 transition-colors sm:px-5",
                    isCurrent
                      ? "bg-f1-bg-alt"
                      : "hover:bg-f1-bg-alt/60"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => void togglePlayPause(clip)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    {/* Left Team Color Stripe */}
                    <span
                      className="h-10 w-1 shrink-0 rounded-full"
                      style={{ backgroundColor: clip.teamColor }}
                    />

                    {/* Play/Pause Mini Button */}
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                        isRowPlaying
                          ? "border-f1-red bg-f1-red text-white"
                          : "border-f1-border bg-f1-surface text-f1-text hover:border-f1-red"
                      )}
                    >
                      {isRowPlaying ? (
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        >
                          <rect x="6" y="5" width="4" height="14" rx="1" />
                          <rect x="14" y="5" width="4" height="14" rx="1" />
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

                    {/* Driver & Timestamp */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="rounded px-1.5 py-0.5 font-mono text-[10px] font-black text-white"
                          style={{ backgroundColor: clip.teamColor }}
                        >
                          #{clip.driverNumber} {clip.driverCode}
                        </span>
                        <span className="truncate font-display text-sm font-bold text-f1-text">
                          {clip.driverName}
                        </span>
                        {isRowPlaying ? (
                          <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white uppercase">
                            PLAYING
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-f1-text-secondary">
                        <span className="truncate">{clip.teamName}</span>
                        <span className="text-f1-text-muted">·</span>
                        <span className="font-mono text-f1-text-muted">
                          {formatRadioTimestamp(clip.date, locale)}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden font-mono text-[11px] text-f1-text-muted tabular-nums sm:inline">
                      #{String(idx + 1).padStart(2, "0")}
                    </span>
                    <a
                      href={clip.recordingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${clip.driverName} MP3`}
                      className="rounded border border-f1-border px-2 py-1 font-mono text-[10px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-red"
                    >
                      MP3
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
