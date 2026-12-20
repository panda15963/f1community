"use client";

import type { FormEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type {
  LiveStationFilter,
  RadioSubMode,
  useFloatingRadio,
} from "../hooks/useFloatingRadio";
import { formatRadioCountryName } from "../types/liveRadio";

type RadioController = ReturnType<typeof useFloatingRadio>;

interface FloatingRadioPanelProps {
  mode: RadioSubMode;
  radio: RadioController;
}

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatShortTime(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function FloatingRadioPanel({ mode, radio }: FloatingRadioPanelProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  const isModePlaying = radio.playingSource === mode && radio.isPlaying;
  const isModeBuffering = radio.playingSource === mode && radio.isBuffering;

  if (mode === "team") {
    const clip = radio.activeTeamClip;
    const activeSession = radio.teamPayload?.activeSession ?? null;
    const years = radio.teamPayload?.availableYears ?? [2026, 2025, 2024, 2023];
    const effectiveYear = radio.teamYear ?? radio.teamPayload?.year ?? 2025;
    const accent = clip?.teamColor ?? "#E10600";

    return (
      <div className="space-y-2.5">
        {/* F1 Team Radio Now Playing Card (matches Spotify Now Playing card) */}
        <div
          className="overflow-hidden rounded-xl border border-f1-red/35 shadow-sm dark:border-f1-red/50"
          style={{ borderTopWidth: 3, borderTopColor: accent }}
        >
          <div className="flex items-center gap-3 bg-gradient-to-r from-[#fff5f5] via-f1-surface to-[#f8f0f0] p-3 text-f1-text transition-colors dark:from-[#9e0500] dark:via-[#6e0404] dark:to-[#2b0608] dark:text-white">
            <div
              className="relative flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg font-mono text-white shadow-md"
              style={{ backgroundColor: accent }}
            >
              <span className="text-[9px] font-bold opacity-85">
                {clip ? clip.driverCode : "F1"}
              </span>
              <span className="text-lg leading-none font-black tabular-nums">
                {clip ? clip.driverNumber : "--"}
              </span>
              {isModePlaying ? (
                <span className="f1-live-dot absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-[#0b0b10] bg-[#1DB954]" />
              ) : null}
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-sm font-black leading-tight text-f1-text dark:text-white">
                {clip
                  ? clip.driverName
                  : radio.teamLoading
                    ? t.radio.loading
                    : t.radio.noClipsTitle}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-f1-text-secondary dark:text-red-100/80">
                {clip
                  ? `${clip.teamName} · ${formatShortTime(clip.date)}`
                  : activeSession
                    ? `${activeSession.meetingName} · ${activeSession.sessionName}`
                    : "OpenF1 Team Radio"}
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-f1-red/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-red dark:bg-black/35 dark:text-red-100">
                  {isModePlaying
                    ? "ON AIR"
                    : isModeBuffering
                      ? "LOADING"
                      : "TEAM RADIO"}
                </span>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => radio.stepForMode("team", -1)}
                    aria-label={t.radio.prevClip}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-f1-text-secondary hover:bg-f1-red/10 hover:text-f1-text dark:text-white/90 dark:hover:bg-white/15"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    disabled={!clip}
                    onClick={() => radio.togglePlayForMode("team")}
                    aria-label={isModePlaying ? t.radio.pause : t.radio.play}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-f1-red text-white shadow-md transition-transform hover:scale-105 active:scale-95 disabled:opacity-40 dark:bg-white dark:text-[#9e0500]"
                  >
                    <svg
                      className={cn("h-4 w-4", !isModePlaying && "ml-0.5")}
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      {isModePlaying ? (
                        <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                      ) : (
                        <path d="M8 5v14l11-7z" />
                      )}
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => radio.stepForMode("team", 1)}
                    aria-label={t.radio.nextClip}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-f1-text-secondary hover:bg-f1-red/10 hover:text-f1-text dark:text-white/90 dark:hover:bg-white/15"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Mini seek bar for Team Radio clip */}
          {radio.playingSource === "team" && radio.duration > 0 ? (
            <div className="flex items-center gap-2 border-t border-f1-border bg-f1-bg-alt px-3 py-1.5">
              <span className="font-mono text-[10px] text-f1-text-muted tabular-nums">
                {formatClock(radio.currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={radio.duration}
                step={0.1}
                value={Math.min(radio.currentTime, radio.duration)}
                onChange={(e) => radio.seek(Number(e.target.value))}
                aria-label="Seek"
                className="h-1 flex-1 cursor-pointer accent-f1-red"
              />
              <span className="font-mono text-[10px] text-f1-text-muted tabular-nums">
                {formatClock(radio.duration)}
              </span>
            </div>
          ) : null}
        </div>

        {/* Season + Session compact selectors */}
        <div className="flex items-center gap-1.5">
          <select
            aria-label={t.radio.seasonLabel}
            value={effectiveYear}
            onChange={(e) => radio.setTeamYear(Number(e.target.value))}
            className="rounded-md border border-f1-border bg-f1-bg-alt px-2 py-1.5 font-mono text-[11px] font-bold text-f1-text"
          >
            {years.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <select
            aria-label={t.radio.sessionLabel}
            value={activeSession?.sessionKey ?? ""}
            disabled={!radio.teamPayload?.sessions.length}
            onChange={(e) => radio.setTeamSessionKey(Number(e.target.value))}
            className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-2 py-1.5 font-mono text-[11px] font-semibold text-f1-text"
          >
            {(radio.teamPayload?.sessions ?? []).map((s) => (
              <option key={s.sessionKey} value={s.sessionKey}>
                {s.meetingName} · {s.sessionName}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={radio.refreshTeam}
            disabled={radio.teamLoading}
            title={t.radio.refresh}
            aria-label={t.radio.refresh}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt text-xs text-f1-text hover:border-f1-red disabled:opacity-50"
          >
            ↻
          </button>
        </div>

        {/* Driver search + quick chips */}
        <input
          type="search"
          value={radio.teamQuery}
          onChange={(e) => radio.setTeamQuery(e.target.value)}
          placeholder={t.radio.searchPlaceholder}
          className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />

        {radio.teamPayload && radio.teamPayload.drivers.length > 0 ? (
          <div className="flex gap-1 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => radio.setTeamDriverFilter("all")}
              className={cn(
                "shrink-0 cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold transition-colors",
                radio.teamDriverFilter === "all"
                  ? "border-f1-red bg-f1-red text-white"
                  : "border-f1-border bg-f1-bg-alt text-f1-text-secondary"
              )}
            >
              {t.radio.allDrivers}
            </button>
            {radio.teamPayload.drivers.map((d) => (
              <button
                key={d.driverNumber}
                type="button"
                onClick={() => radio.setTeamDriverFilter(d.driverNumber)}
                className={cn(
                  "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold transition-colors",
                  radio.teamDriverFilter === d.driverNumber
                    ? "border-f1-text bg-f1-text text-f1-bg"
                    : "border-f1-border bg-f1-bg-alt text-f1-text-secondary"
                )}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: d.teamColor }}
                />
                {d.code}
              </button>
            ))}
          </div>
        ) : null}

        {radio.audioError ? (
          <p className="rounded bg-f1-red/10 px-2.5 py-1.5 text-[11px] font-medium text-f1-red">
            {radio.audioError}
          </p>
        ) : null}

        {/* Scrollable Team Radio Clips */}
        <div className="f1-scrollbar-spotify max-h-52 space-y-1.5 overflow-y-auto pr-1">
          {radio.teamLoading && radio.filteredTeamClips.length === 0 ? (
            <p className="py-5 text-center font-mono text-[11px] text-f1-text-muted">
              {t.radio.loading}
            </p>
          ) : radio.filteredTeamClips.length === 0 ? (
            <p className="py-5 text-center text-xs text-f1-text-muted">
              {t.radio.noClipsTitle}
            </p>
          ) : (
            radio.filteredTeamClips.map((item) => {
              const isSelected = clip?.id === item.id;
              const isRowPlaying = isSelected && isModePlaying;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (isRowPlaying) {
                      radio.togglePlayForMode("team");
                    } else {
                      void radio.playTeamClip(item);
                    }
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors",
                    isSelected
                      ? "border-f1-red bg-f1-red/10 text-f1-text"
                      : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-7 w-1 shrink-0 rounded-full"
                      style={{ backgroundColor: item.teamColor }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="shrink-0 rounded px-1 py-0.5 font-mono text-[9px] font-black text-white"
                          style={{ backgroundColor: item.teamColor }}
                        >
                          #{item.driverNumber} {item.driverCode}
                        </span>
                        <span className="truncate font-display text-xs font-bold text-f1-text">
                          {item.driverName}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[10px] text-f1-text-muted">
                        {item.teamName} · {formatShortTime(item.date)}
                      </div>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 font-mono text-[10px] font-bold",
                      isRowPlaying ? "text-f1-red" : "text-f1-text-muted"
                    )}
                  >
                    {isRowPlaying ? "ON AIR" : "PLAY"}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // LIVE GENERAL RADIO PANEL
  const station = radio.activeLiveStation ?? radio.visibleLiveStations[0] ?? null;

  const liveChips: Array<{ id: LiveStationFilter; label: string }> = [
    { id: "featured", label: isKo ? "추천" : "Top" },
    { id: "kr", label: isKo ? "한국" : "KR" },
    { id: "favorites", label: `★ ${radio.favorites.length}` },
    { id: "kpop", label: "K-Pop" },
    { id: "pop", label: "Pop" },
    { id: "lofi", label: "Lo-Fi" },
    { id: "jazz", label: "Jazz" },
    { id: "rock", label: "Rock" },
    { id: "electronic", label: "EDM" },
    { id: "news", label: isKo ? "뉴스" : "News" },
  ];

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    radio.submitLiveSearch();
  };

  return (
    <div className="space-y-2.5">
      {/* Live Radio Now Playing Card (matches Spotify Now Playing card) */}
      <div className="overflow-hidden rounded-xl border border-f1-red/35 shadow-sm dark:border-f1-red/50">
        <div className="flex items-center gap-3 bg-gradient-to-r from-[#fff5f5] via-f1-surface to-[#f8f0f0] p-3 text-f1-text transition-colors dark:from-[#9e0500] dark:via-[#6e0404] dark:to-[#2b0608] dark:text-white">
          <div className="relative flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-f1-red/40 bg-[#0b0b10] font-mono text-white shadow-md">
            <span className="text-[9px] font-bold text-f1-red">LIVE</span>
            <span className="text-sm leading-none font-black uppercase">
              {station?.countryCode?.slice(0, 3) ?? "FM"}
            </span>
            {isModePlaying ? (
              <span className="f1-live-dot absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-[#0b0b10] bg-[#1DB954]" />
            ) : null}
          </div>

          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-sm font-black leading-tight text-f1-text dark:text-white">
              {station?.name ?? t.radio.liveNoStations}
            </div>
            <div className="mt-0.5 truncate text-[11px] text-f1-text-secondary dark:text-red-100/80">
              {station
                ? `${station.country} · ${station.codec}${station.bitrate > 0 ? ` ${station.bitrate}k` : ""}`
                : "Internet Radio"}
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-f1-red/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-red dark:bg-black/35 dark:text-red-100">
                {isModePlaying
                  ? "ON AIR"
                  : isModeBuffering
                    ? "BUFFER"
                    : "FM / WEB"}
              </span>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => radio.stepForMode("live", -1)}
                  aria-label="Previous station"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-f1-text-secondary hover:bg-f1-red/10 hover:text-f1-text dark:text-white/90 dark:hover:bg-white/15"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                  </svg>
                </button>
                <button
                  type="button"
                  disabled={!station}
                  onClick={() => radio.togglePlayForMode("live")}
                  aria-label={isModePlaying ? "Stop" : "Play"}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-f1-red text-white shadow-md transition-transform hover:scale-105 active:scale-95 disabled:opacity-40 dark:bg-white dark:text-[#9e0500]"
                >
                  <svg
                    className={cn(
                      "h-4 w-4",
                      !(isModePlaying || isModeBuffering) && "ml-0.5"
                    )}
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    {isModePlaying || isModeBuffering ? (
                      <rect x="6" y="6" width="12" height="12" rx="1.5" />
                    ) : (
                      <path d="M8 5v14l11-7z" />
                    )}
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => radio.stepForMode("live", 1)}
                  aria-label="Next station"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-f1-text-secondary hover:bg-f1-red/10 hover:text-f1-text dark:text-white/90 dark:hover:bg-white/15"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Country Selector + Station Search */}
      <form onSubmit={handleSearch} className="flex items-center gap-1.5">
        <select
          aria-label={isKo ? "국가 선택" : "Select country"}
          value={radio.liveCountry}
          onChange={(e) => radio.setLiveCountry(e.target.value)}
          className="max-w-[120px] shrink-0 rounded-md border border-f1-border bg-f1-bg-alt px-2 py-1.5 font-display text-[11px] font-bold text-f1-text focus:border-f1-red focus:outline-none"
        >
          <option value="ALL">
            {formatRadioCountryName("ALL", locale)}
          </option>
          {radio.liveCountries.map((c) => (
            <option key={c.code} value={c.code}>
              {formatRadioCountryName(c.code, locale, c.stationCount)}
            </option>
          ))}
        </select>
        <input
          type="search"
          value={radio.liveQuery}
          onChange={(e) => {
            radio.setLiveQuery(e.target.value);
            if (!e.target.value.trim()) radio.clearLiveSearch();
          }}
          placeholder={t.radio.liveSearchPlaceholder}
          className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 cursor-pointer rounded-md bg-f1-red px-2.5 py-1.5 font-display text-[11px] font-bold text-white uppercase hover:bg-f1-red-hover"
        >
          {isKo ? "검색" : "Go"}
        </button>
      </form>

      {/* Genre Chips */}
      <div className="flex gap-1 overflow-x-auto pb-0.5">
        {liveChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => radio.setLiveFilter(chip.id)}
            className={cn(
              "shrink-0 cursor-pointer rounded-full border px-2.5 py-0.5 font-display text-[11px] font-bold transition-colors",
              radio.liveFilter === chip.id
                ? "border-f1-red bg-f1-red text-white"
                : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {radio.audioError ? (
        <div className="flex items-center justify-between gap-2 rounded bg-f1-red/10 px-2.5 py-1.5 text-[11px] font-medium text-f1-red">
          <span className="truncate">{radio.audioError}</span>
          <button
            type="button"
            onClick={() => radio.stepForMode("live", 1)}
            className="shrink-0 cursor-pointer font-mono font-bold underline"
          >
            {isKo ? "다음" : "Next"}
          </button>
        </div>
      ) : null}

      {/* Scrollable Station List */}
      <div className="f1-scrollbar-spotify max-h-52 space-y-1.5 overflow-y-auto pr-1">
        {radio.liveLoading && radio.liveFilter !== "favorites" ? (
          <p className="py-5 text-center font-mono text-[11px] text-f1-text-muted">
            {t.radio.loading}
          </p>
        ) : radio.visibleLiveStations.length === 0 ? (
          <p className="py-5 text-center text-xs text-f1-text-muted">
            {t.radio.liveNoStations}
          </p>
        ) : (
          radio.visibleLiveStations.map((item) => {
            const isSelected = station?.id === item.id;
            const isRowLive = isSelected && (isModePlaying || isModeBuffering);
            const isFav = radio.favoriteIds.has(item.id);
            return (
              <div
                key={item.id}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors",
                  isSelected
                    ? "border-f1-red bg-f1-red/10 text-f1-text"
                    : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (isRowLive) {
                      radio.stopAudio();
                    } else {
                      void radio.playLiveStation(item);
                    }
                  }}
                  className="min-w-0 flex-1 cursor-pointer text-left"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-display text-xs font-bold text-f1-text">
                      {item.name}
                    </span>
                    {isRowLive ? (
                      <span className="shrink-0 rounded bg-f1-red px-1 py-0.2 font-mono text-[8px] font-black text-white uppercase">
                        LIVE
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[10px] text-f1-text-muted">
                    {item.country} · {item.codec}
                    {item.bitrate > 0 ? ` ${item.bitrate}k` : ""}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => radio.toggleFavorite(item)}
                  aria-label="Toggle favorite"
                  className={cn(
                    "flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-xs",
                    isFav
                      ? "text-amber-500"
                      : "text-f1-text-muted hover:text-f1-text"
                  )}
                >
                  {isFav ? "★" : "☆"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
