"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import type { LiveF1Snapshot } from "@/lib/api/f1ExternalApi";
import {
  CURRENT_F1_SEASON,
  NEXT_F1_SEASON,
  NEXT_SEASON_OPENER,
} from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { downloadRaceIcs } from "@/lib/utils/calendarIcs";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/formatDate";
import { useI18n } from "@/stores/localeStore";
import {
  CALENDAR_DECADES,
  F1_CALENDAR_SEASONS,
  FIRST_F1_CALENDAR_SEASON,
  getCalendarDecadeForYear,
  getCalendarSeasonsByDecade,
  getCalendarSummaryByYear,
  LAST_F1_CALENDAR_SEASON,
  type CalendarDecadeDefinition,
  type CalendarDecadeId,
} from "../data/f1CalendarArchive";
import type { SeasonCalendarBundle } from "../services/raceArchiveService";
import type { Race } from "../types/race";
import { RaceCalendarView } from "./RaceCalendarView";
import { RaceCard } from "./RaceCard";
import { RaceCircuitMapPreview } from "./RaceCircuitMapPreview";
import { SeasonRouteMap } from "./SeasonRouteMap";
import { computeSeasonTourSummary } from "../utils/seasonTourStats";

interface RaceScheduleProps {
  upcomingSeasonRaces: Race[];
  archiveSeasonRaces: Race[];
}

type RaceFilter = "all" | "upcoming" | "completed";
type ScheduleViewMode = "calendar" | "list" | "route" | "archive";

const MAX_ROUNDS_BAR = 24;

export function RaceSchedule({
  upcomingSeasonRaces,
  archiveSeasonRaces,
}: RaceScheduleProps) {
  const { t, locale, dateLocale } = useI18n();
  const isKo = locale === "ko";

  const [selectedSeason, setSelectedSeason] = useState<number>(NEXT_F1_SEASON);
  const [selectedDecade, setSelectedDecade] = useState<CalendarDecadeId>(
    getCalendarDecadeForYear(NEXT_F1_SEASON)
  );
  const [showAllDecades, setShowAllDecades] = useState(false);
  const [viewMode, setViewMode] = useState<ScheduleViewMode>("calendar");
  const [filter, setFilter] = useState<RaceFilter>("all");

  const [seasonCache, setSeasonCache] = useState<
    Record<number, SeasonCalendarBundle>
  >({
    [NEXT_F1_SEASON]: {
      season: NEXT_F1_SEASON,
      source: "local",
      races: upcomingSeasonRaces,
    },
    [CURRENT_F1_SEASON]: {
      season: CURRENT_F1_SEASON,
      source: "local",
      races: archiveSeasonRaces,
    },
  });
  const [isLoadingSeason, setIsLoadingSeason] = useState(false);
  const [seasonError, setSeasonError] = useState<string | null>(null);
  const [liveSync, setLiveSync] = useState<LiveF1Snapshot | null>(null);
  const [syncing, setSyncing] = useState(false);
  const fetchAbortRef = useRef<AbortController | null>(null);
  const fetchSeqRef = useRef(0);

  const currentBundle = seasonCache[selectedSeason] ?? {
    season: selectedSeason,
    source: "local" as const,
    races: [],
  };
  const races = currentBundle.races;
  const seasonMeta = getCalendarSummaryByYear(selectedSeason);
  const activeDecadeObj: CalendarDecadeDefinition =
    CALENDAR_DECADES.find((d) => d.id === selectedDecade) ??
    CALENDAR_DECADES[0];

  async function selectSeason(
    nextSeason: number,
    options?: { targetView?: ScheduleViewMode }
  ) {
    fetchAbortRef.current?.abort();
    fetchSeqRef.current += 1;
    const reqId = fetchSeqRef.current;

    setSelectedSeason(nextSeason);
    setSelectedDecade(getCalendarDecadeForYear(nextSeason));
    setShowAllDecades(false);
    setFilter("all");
    setSeasonError(null);
    if (options?.targetView) {
      setViewMode(options.targetView);
    }

    if (seasonCache[nextSeason]) {
      setIsLoadingSeason(false);
      return;
    }

    const controller = new AbortController();
    fetchAbortRef.current = controller;
    setIsLoadingSeason(true);
    try {
      const res = await fetch(`/api/f1/races?season=${nextSeason}`, {
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as SeasonCalendarBundle;
      if (fetchSeqRef.current !== reqId) return;
      setSeasonCache((prev) => ({ ...prev, [nextSeason]: data }));
    } catch {
      if (controller.signal.aborted || fetchSeqRef.current !== reqId) return;
      setSeasonError(t.races.archiveLoadError);
    } finally {
      if (fetchSeqRef.current === reqId) {
        setIsLoadingSeason(false);
      }
    }
  }

  function handleSelectDecade(decade: CalendarDecadeDefinition) {
    setSelectedDecade(decade.id);
    setShowAllDecades(false);
    if (viewMode !== "archive") {
      void selectSeason(decade.endYear);
    }
  }

  const handleSyncLiveApi = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/f1/live");
      if (res.ok) {
        const data = (await res.json()) as LiveF1Snapshot;
        setLiveSync(data);
      }
    } finally {
      setSyncing(false);
    }
  };

  const nextRace = useMemo(
    () =>
      races.find((race) => race.status === "live" || race.status === "upcoming"),
    [races]
  );

  const filteredRaces = useMemo(() => {
    if (filter === "all") return races;
    if (filter === "upcoming") {
      return races.filter((r) => r.status === "upcoming" || r.status === "live");
    }
    return races.filter((r) => r.status === "completed");
  }, [races, filter]);

  const seasonTourSummary = useMemo(
    () => computeSeasonTourSummary(races),
    [races]
  );

  const visibleDecades: CalendarDecadeDefinition[] = showAllDecades
    ? CALENDAR_DECADES
    : [activeDecadeObj];

  const sourceBadgeLabel =
    currentBundle.source === "jolpica"
      ? t.races.sourceJolpica
      : currentBundle.source === "archive"
        ? t.races.sourceArchiveFallback
        : selectedSeason === NEXT_F1_SEASON
          ? t.races.sourceOfficialNext
          : t.races.sourceOfficialCurrent;

  return (
    <div className="space-y-6">
      {/* Page Header & Direct Season Jump (1950–2027) */}
      <div className="flex flex-col gap-4 border-b-2 border-f1-red pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-xs font-bold tracking-[0.16em] text-f1-red uppercase">
              {t.races.eyebrow}
            </span>
            <span className="rounded-full border border-f1-border bg-f1-bg-alt px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              {FIRST_F1_CALENDAR_SEASON}–{LAST_F1_CALENDAR_SEASON} ·{" "}
              {F1_CALENDAR_SEASONS.length} {isKo ? "시즌" : "SEASONS"}
            </span>
            {viewMode !== "archive" ? (
              <span className="rounded-full border border-f1-border bg-f1-bg-alt px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {sourceBadgeLabel}
              </span>
            ) : null}
          </div>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-f1-text sm:text-4xl">
            {viewMode === "archive"
              ? t.races.archivePageTitle
              : `${selectedSeason} ${t.races.title}`}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-f1-text-secondary">
            {t.races.description}
          </p>
        </div>

        {/* Quick 2027/2026 Switch + Direct Year Dropdown + Live Sync */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
            <button
              type="button"
              onClick={() =>
                void selectSeason(NEXT_F1_SEASON, {
                  targetView: viewMode === "archive" ? "calendar" : viewMode,
                })
              }
              className={cn(
                "cursor-pointer rounded-md px-3 py-1 transition-colors",
                selectedSeason === NEXT_F1_SEASON && viewMode !== "archive"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {t.races.seasonTabUpcoming}
            </button>
            <button
              type="button"
              onClick={() =>
                void selectSeason(CURRENT_F1_SEASON, {
                  targetView: viewMode === "archive" ? "calendar" : viewMode,
                })
              }
              className={cn(
                "cursor-pointer rounded-md px-3 py-1 transition-colors",
                selectedSeason === CURRENT_F1_SEASON && viewMode !== "archive"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {t.races.seasonTabArchive}
            </button>
          </div>

          <select
            aria-label={t.races.seasonJumpLabel}
            value={selectedSeason}
            onChange={(e) =>
              void selectSeason(Number(e.target.value), {
                targetView: viewMode === "archive" ? "calendar" : viewMode,
              })
            }
            disabled={isLoadingSeason}
            className="h-9 cursor-pointer rounded-md border border-f1-border bg-f1-surface px-3 font-mono text-xs font-bold text-f1-text transition-colors hover:border-f1-red focus:border-f1-red focus:outline-none disabled:opacity-60"
          >
            {CALENDAR_DECADES.map((decade) => (
              <optgroup
                key={decade.id}
                label={`${isKo ? decade.labelKo : decade.labelEn} (${decade.rangeLabel})`}
              >
                {decade.years.map((year) => (
                  <option key={year} value={year}>
                    {year} {isKo ? "시즌" : "Season"}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <Button
            variant="secondary"
            size="sm"
            disabled={syncing}
            onClick={() => void handleSyncLiveApi()}
            className="uppercase"
          >
            {syncing ? t.detail.liveApiSyncing : t.detail.liveApiSync}
          </Button>
        </div>
      </div>

      {/* 10-Year Era (Decade) Navigation Strip (1950s – 2020s incl. 2027) */}
      <Card variant="default" className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
            <span className="font-display text-xs font-black tracking-[0.14em] text-f1-text uppercase">
              {t.races.decadeSelectorTitle}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowAllDecades((prev) => !prev);
              setViewMode("archive");
            }}
            className={cn(
              "cursor-pointer rounded-md border px-3 py-1 font-display text-[11px] font-bold tracking-wider uppercase transition-colors",
              showAllDecades && viewMode === "archive"
                ? "border-f1-red bg-f1-red text-white"
                : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
            )}
          >
            {showAllDecades && viewMode === "archive"
              ? t.races.viewingAllDecades
              : t.races.viewAllDecades}
          </button>
        </div>

        {/* 8 Decade Buttons */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {CALENDAR_DECADES.map((decade) => {
            const isSelected = !showAllDecades && selectedDecade === decade.id;
            return (
              <button
                key={decade.id}
                type="button"
                onClick={() => handleSelectDecade(decade)}
                className={cn(
                  "flex cursor-pointer flex-col items-start rounded-lg border px-3 py-2 text-left transition-all",
                  isSelected
                    ? "border-f1-red bg-f1-red text-white shadow-sm"
                    : "border-f1-border bg-f1-bg-alt text-f1-text hover:border-f1-red/60 hover:bg-f1-surface-hover"
                )}
              >
                <span className="font-display text-sm font-black tracking-tight">
                  {isKo ? decade.labelKo : decade.labelEn}
                </span>
                <span
                  className={cn(
                    "font-mono text-[10px] tabular-nums",
                    isSelected ? "text-white/85" : "text-f1-text-muted"
                  )}
                >
                  {decade.rangeLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Decade Era Summary & Year Pills */}
        {!showAllDecades ? (
          <div className="mt-4 flex flex-col gap-3 border-t border-f1-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-display text-sm font-black text-f1-text">
                {isKo ? activeDecadeObj.labelKo : activeDecadeObj.labelEn} ·{" "}
                {isKo ? activeDecadeObj.eraNoteKo : activeDecadeObj.eraNoteEn}
              </div>
              <span className="font-mono text-[11px] text-f1-text-muted">
                {activeDecadeObj.years.length} {isKo ? "시즌" : "SEASONS"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                {t.races.pickYearLabel}:
              </span>
              {activeDecadeObj.years.map((year) => {
                const isActiveYear =
                  selectedSeason === year && viewMode !== "archive";
                const isNextYear = year === NEXT_F1_SEASON;
                return (
                  <button
                    key={year}
                    type="button"
                    onClick={() =>
                      void selectSeason(year, {
                        targetView:
                          viewMode === "archive" ? "calendar" : viewMode,
                      })
                    }
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-bold tabular-nums transition-colors",
                      isActiveYear
                        ? "border-f1-red bg-f1-red text-white"
                        : isNextYear
                          ? "border-f1-red/50 bg-f1-red/10 text-f1-red hover:bg-f1-red hover:text-white"
                          : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                    )}
                  >
                    {year}
                    {isNextYear ? (isKo ? " (내년)" : " NEXT") : ""}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </Card>

      {liveSync ? (
        <Card
          variant="default"
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
        >
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="font-display font-bold text-f1-text uppercase">
              {t.detail.liveApiTitle}:{" "}
              <span className="font-mono text-f1-red">{liveSync.source}</span>
            </span>
          </div>
          <span className="font-mono text-f1-text-secondary">
            {liveSync.latestSession
              ? `${liveSync.latestSession.meetingName} · ${liveSync.latestSession.sessionName}`
              : `Synced ${new Date(liveSync.fetchedAt).toLocaleTimeString()}`}
          </span>
        </Card>
      ) : null}

      {/* View Mode Tabs + List Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t.races.title}
          className="inline-flex flex-wrap rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "calendar"}
            onClick={() => setViewMode("calendar")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 transition-colors",
              viewMode === "calendar"
                ? "bg-f1-red text-white"
                : "text-f1-text-secondary hover:text-f1-text"
            )}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {t.races.viewCalendar}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "list"}
            onClick={() => setViewMode("list")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 transition-colors",
              viewMode === "list"
                ? "bg-f1-red text-white"
                : "text-f1-text-secondary hover:text-f1-text"
            )}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            {t.races.viewList}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "route"}
            onClick={() => setViewMode("route")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 transition-colors",
              viewMode === "route"
                ? "bg-f1-red text-white"
                : "text-f1-text-secondary hover:text-f1-text"
            )}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="6" cy="19" r="3" />
              <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
              <circle cx="18" cy="5" r="3" />
            </svg>
            {isKo ? "구글 지도 투어 (1→최종전)" : "Tour Route Map"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "archive"}
            onClick={() => setViewMode("archive")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 transition-colors",
              viewMode === "archive"
                ? "bg-f1-red text-white"
                : "text-f1-text-secondary hover:text-f1-text"
            )}
          >
            <span>{t.races.viewArchive}</span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
                viewMode === "archive"
                  ? "bg-white/20 text-white"
                  : "bg-f1-surface text-f1-text-muted"
              )}
            >
              {FIRST_F1_CALENDAR_SEASON}–{LAST_F1_CALENDAR_SEASON}
            </span>
          </button>
        </div>

        {viewMode === "list" && selectedSeason >= NEXT_F1_SEASON ? (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: t.races.filterAll },
                { id: "upcoming", label: t.races.filterUpcoming },
                { id: "completed", label: t.races.filterCompleted },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 font-display text-xs font-bold transition-colors",
                  filter === item.id
                    ? "bg-f1-red text-white"
                    : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* ===================== VIEW: 1950–2027 DECADE CALENDAR ARCHIVE ===================== */}
      {viewMode === "archive" ? (
        <div className="space-y-6">
          {visibleDecades.map((decade) => {
            const rows = getCalendarSeasonsByDecade(decade.id);
            return (
              <Card key={decade.id} variant="default" className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border bg-f1-bg-alt px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="rounded bg-f1-red px-2.5 py-1 font-mono text-xs font-black text-white">
                      {decade.rangeLabel}
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-black text-f1-text">
                        {isKo ? decade.labelKo : decade.labelEn}
                      </h2>
                      <p className="text-xs text-f1-text-secondary">
                        {isKo ? decade.eraNoteKo : decade.eraNoteEn}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-f1-text-muted">
                    {rows.length} {isKo ? "시즌" : "SEASONS"}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-f1-border bg-f1-bg-alt/60 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                        <th className="w-24 px-4 py-3">{t.races.colSeason}</th>
                        <th className="w-36 px-4 py-3">{t.races.colRounds}</th>
                        <th className="w-52 px-4 py-3">{t.races.colOpener}</th>
                        <th className="w-52 px-4 py-3">{t.races.colFinale}</th>
                        <th className="px-4 py-3">{t.races.colMilestone}</th>
                        <th className="w-28 px-4 py-3 text-right">
                          {t.races.colAction}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-f1-border text-sm">
                      {rows.map((row) => {
                        const isNext = row.season === NEXT_F1_SEASON;
                        const isCurrent = row.season === CURRENT_F1_SEASON;
                        const barWidth = Math.round(
                          (row.rounds / MAX_ROUNDS_BAR) * 100
                        );
                        return (
                          <tr
                            key={row.season}
                            className={cn(
                              "transition-colors hover:bg-f1-bg-alt/60",
                              isNext ? "bg-f1-red/[0.05]" : ""
                            )}
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-sm font-black text-f1-text tabular-nums">
                                  {row.season}
                                </span>
                                {isNext ? (
                                  <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white uppercase">
                                    NEXT
                                  </span>
                                ) : isCurrent ? (
                                  <span className="rounded bg-f1-chip px-1.5 py-0.5 font-mono text-[9px] font-bold text-f1-text-secondary uppercase">
                                    2026
                                  </span>
                                ) : null}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="h-2 w-16 overflow-hidden rounded-full bg-f1-bg-alt">
                                  <div
                                    className="h-full rounded-full bg-f1-red"
                                    style={{ width: `${barWidth}%` }}
                                  />
                                </div>
                                <span className="font-mono text-xs font-bold text-f1-text tabular-nums">
                                  {row.rounds} {isKo ? "전" : "Rds"}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-display text-xs font-bold text-f1-text">
                                {isKo ? row.openerGpKo : row.openerGpEn}
                              </div>
                              <div className="font-mono text-[11px] text-f1-text-muted tabular-nums">
                                {row.openerDate}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-display text-xs font-bold text-f1-text">
                                {isKo ? row.finaleGpKo : row.finaleGpEn}
                              </div>
                              <div className="font-mono text-[11px] text-f1-text-muted tabular-nums">
                                {row.finaleDate}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs text-f1-text-secondary">
                              {isKo
                                ? (row.highlightKo ?? "—")
                                : (row.highlightEn ?? "—")}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  void selectSeason(row.season, {
                                    targetView: "calendar",
                                  })
                                }
                                className="cursor-pointer rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1 font-display text-[11px] font-bold text-f1-text transition-colors hover:border-f1-red hover:bg-f1-red hover:text-white"
                              >
                                {t.races.openSeasonCalendar} &rsaquo;
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <>
          {/* Featured Next Race Hero (for 2027) OR Historical Season Summary Strip (1950–2026) */}
          {nextRace ? (
            <Card
              variant="red"
              className="grid grid-cols-1 items-center gap-6 overflow-hidden p-6 md:grid-cols-12"
            >
              <div className="space-y-3 md:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded bg-f1-red px-2.5 py-0.5 font-display text-xs font-black tracking-wider text-white uppercase">
                    <span className="f1-live-dot h-1.5 w-1.5 rounded-full bg-white" />
                    {t.races.nextRaceBadge}
                  </span>
                  <span className="font-mono text-xs font-bold text-f1-text-secondary">
                    {t.races.round} {String(nextRace.round).padStart(2, "0")} ·{" "}
                    {formatDate(nextRace.raceDate, dateLocale)}
                  </span>
                </div>

                <h2 className="font-display text-2xl font-black tracking-tight text-f1-text uppercase sm:text-3xl">
                  <Link
                    href={`${ROUTES.races}/${nextRace.id}`}
                    className="hover:text-f1-red"
                  >
                    {nextRace.name} &rsaquo;
                  </Link>
                </h2>
                <p className="text-sm text-f1-text-secondary">
                  {nextRace.circuitName} · {nextRace.country}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => downloadRaceIcs(nextRace)}
                    className="uppercase"
                  >
                    📅 {t.detail.exportCalendar}
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-f1-border pt-4">
                  <div>
                    <div className="text-xs text-f1-text-muted">
                      {t.races.trackLength}
                    </div>
                    <div className="font-mono text-base font-bold text-f1-text tabular-nums">
                      {NEXT_SEASON_OPENER.lengthKm}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-f1-text-muted">
                      {t.races.raceLaps}
                    </div>
                    <div className="font-mono text-base font-bold text-f1-text tabular-nums">
                      {NEXT_SEASON_OPENER.laps}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-f1-text-muted">
                      {t.races.lapRecord}
                    </div>
                    <div className="font-mono text-base font-bold text-f1-text tabular-nums">
                      {NEXT_SEASON_OPENER.lapRecord}
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5">
                <RaceCircuitMapPreview
                  race={nextRace}
                  heightClass="h-60 sm:h-68"
                />
              </div>
            </Card>
          ) : (
            <Card
              variant="default"
              className="flex flex-wrap items-center justify-between gap-4 border-f1-border bg-f1-bg-alt p-5"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-f1-red px-2 py-0.5 font-mono text-xs font-black text-white">
                    {selectedSeason}
                  </span>
                  {seasonMeta ? (
                    <span className="font-mono text-xs font-bold text-f1-text">
                      {seasonMeta.rounds} {isKo ? "라운드" : "Rounds"} ·{" "}
                      {isKo ? seasonMeta.openerGpKo : seasonMeta.openerGpEn} (
                      {seasonMeta.openerDate}) →{" "}
                      {isKo ? seasonMeta.finaleGpKo : seasonMeta.finaleGpEn} (
                      {seasonMeta.finaleDate})
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-f1-text-secondary">
                  {seasonMeta
                    ? isKo
                      ? (seasonMeta.highlightKo ?? t.races.seasonCompleteBanner)
                      : (seasonMeta.highlightEn ?? t.races.seasonCompleteBanner)
                    : t.races.seasonCompleteBanner}
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  void selectSeason(NEXT_F1_SEASON, { targetView: "calendar" })
                }
                className="shrink-0 uppercase"
              >
                {t.races.seasonTabUpcoming} &rarr;
              </Button>
            </Card>
          )}

          {/* Archive fallback notice if Jolpica unavailable */}
          {currentBundle.source === "archive" && !isLoadingSeason ? (
            <Card
              variant="default"
              className="border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200"
            >
              {t.races.archiveFallbackNotice}
            </Card>
          ) : null}

          {seasonError ? (
            <Card
              variant="default"
              className="border-f1-red/40 bg-f1-red/10 px-4 py-3 text-xs text-f1-red"
            >
              {seasonError}
            </Card>
          ) : null}

          {/* Compact Season Tour Distance Summary Strip on Calendar / List tabs */}
          {!isLoadingSeason &&
          races.length > 0 &&
          (viewMode === "calendar" || viewMode === "list") ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-f1-border bg-f1-surface px-4 py-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-f1-red/12 px-2 py-0.5 font-mono text-[10px] font-black text-f1-red uppercase">
                    {selectedSeason} TOUR
                  </span>
                  <span className="font-mono font-black text-f1-text tabular-nums">
                    {isKo ? "총 이동" : "Travel"}{" "}
                    {seasonTourSummary.totalTravelKm.toLocaleString()} km
                  </span>
                  <span className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-700 tabular-nums dark:text-cyan-300">
                    {isKo
                      ? `🌍 지구 약 ${seasonTourSummary.earthLaps.toFixed(2)}바퀴`
                      : `🌍 ≈ ${seasonTourSummary.earthLaps.toFixed(2)}× Earth`}
                  </span>
                </div>

                <span className="hidden text-f1-border-strong sm:inline">|</span>

                <span className="font-mono text-[11px] font-semibold text-f1-text-secondary tabular-nums">
                  {isKo ? "총 서킷 주행" : "Race Dist."}{" "}
                  <strong className="text-f1-text">
                    {seasonTourSummary.hasAllExactRaceDistances ? "" : "~"}
                    {Math.round(
                      seasonTourSummary.totalRaceDistanceKm
                    ).toLocaleString()}{" "}
                    km
                  </strong>
                  {seasonTourSummary.hasAllExactRaceDistances
                    ? ` (${seasonTourSummary.totalKnownLaps.toLocaleString()} Laps)`
                    : ""}
                </span>

                {seasonTourSummary.longestLeg ? (
                  <>
                    <span className="hidden text-f1-border-strong md:inline">
                      |
                    </span>
                    <span className="hidden font-mono text-[11px] text-f1-text-muted tabular-nums md:inline">
                      {isKo ? "최장 구간" : "Longest"}{" "}
                      <strong className="text-f1-red">
                        R{seasonTourSummary.longestLeg.from.race.round}→R
                        {seasonTourSummary.longestLeg.to.race.round} (
                        {seasonTourSummary.longestLeg.km.toLocaleString()} km)
                      </strong>
                    </span>
                  </>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setViewMode("route")}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-f1-red/50 bg-f1-red/10 px-3 py-1.5 font-display text-[11px] font-black tracking-wide text-f1-red uppercase transition-colors hover:bg-f1-red hover:text-white"
              >
                {isKo ? "구글 지도 투어 보기 →" : "Open Route Map →"}
              </button>
            </div>
          ) : null}

          {isLoadingSeason ? (
            <Card variant="default" className="p-10 text-center">
              <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-f1-red border-t-transparent" />
              <p className="mt-3 font-mono text-xs text-f1-text-secondary">
                {selectedSeason} {t.races.loadingSeasonCalendar}
              </p>
            </Card>
          ) : viewMode === "route" ? (
            races.length === 0 ? (
              <EmptyState
                title={t.races.emptyTitle}
                description={t.races.emptyDesc}
              />
            ) : (
              <SeasonRouteMap
                key={selectedSeason}
                season={selectedSeason}
                races={races}
                summary={seasonTourSummary}
                isLoading={isLoadingSeason}
              />
            )
          ) : viewMode === "calendar" ? (
            races.length === 0 ? (
              <EmptyState
                title={t.races.emptyTitle}
                description={t.races.emptyDesc}
              />
            ) : (
              <RaceCalendarView
                key={`${selectedSeason}-${races.length}`}
                season={selectedSeason}
                races={races}
              />
            )
          ) : filteredRaces.length === 0 ? (
            <EmptyState
              title={t.races.emptyTitle}
              description={t.races.emptyDesc}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredRaces.map((race) => (
                <RaceCard key={race.id} race={race} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
