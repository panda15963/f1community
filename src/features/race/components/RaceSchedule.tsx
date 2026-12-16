"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { getCircuitTrackPath } from "@/features/circuit/constants/trackPaths";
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
import type { Race } from "../types/race";
import { RaceCalendarView } from "./RaceCalendarView";
import { RaceCard } from "./RaceCard";

interface RaceScheduleProps {
  upcomingSeasonRaces: Race[];
  archiveSeasonRaces: Race[];
}

type RaceFilter = "all" | "upcoming" | "completed";
type ScheduleViewMode = "calendar" | "list";

export function RaceSchedule({
  upcomingSeasonRaces,
  archiveSeasonRaces,
}: RaceScheduleProps) {
  const { t, dateLocale } = useI18n();
  const [selectedSeason, setSelectedSeason] = useState<number>(NEXT_F1_SEASON);
  const [viewMode, setViewMode] = useState<ScheduleViewMode>("calendar");
  const [filter, setFilter] = useState<RaceFilter>("all");
  const [liveSync, setLiveSync] = useState<LiveF1Snapshot | null>(null);
  const [syncing, setSyncing] = useState(false);

  const races =
    selectedSeason === NEXT_F1_SEASON
      ? upcomingSeasonRaces
      : archiveSeasonRaces;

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

  return (
    <div>
      <PageHeader
        eyebrow={t.races.eyebrow}
        title={`${selectedSeason} ${t.races.title}`}
        description={t.races.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setSelectedSeason(NEXT_F1_SEASON);
                  setFilter("all");
                }}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1 transition-colors",
                  selectedSeason === NEXT_F1_SEASON
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {t.races.seasonTabUpcoming}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedSeason(CURRENT_F1_SEASON);
                  setFilter("all");
                }}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1 transition-colors",
                  selectedSeason === CURRENT_F1_SEASON
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {t.races.seasonTabArchive}
              </button>
            </div>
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
        }
      />

      {liveSync ? (
        <Card variant="default" className="mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="font-display font-bold uppercase text-f1-text">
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

      {/* Featured Next Race Hero */}
      {nextRace ? (
        <Card
          variant="red"
          className="mb-8 grid grid-cols-1 items-center gap-6 overflow-hidden p-6 md:grid-cols-12"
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

          <div className="f1-telemetry-grid flex flex-col items-center justify-center rounded-xl border border-f1-border bg-f1-bg-alt p-5 md:col-span-5">
            <svg
              viewBox="0 0 156 88"
              className="h-auto w-full max-w-[230px] text-f1-text"
              fill="none"
              aria-hidden="true"
            >
              <path
                d={getCircuitTrackPath(nextRace.circuitId)}
                stroke="#E10600"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="mt-2 font-mono text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
              {nextRace.circuitName}
            </span>
          </div>
        </Card>
      ) : (
        <Card
          variant="default"
          className="mb-8 flex flex-wrap items-center justify-between gap-4 border-f1-border bg-f1-bg-alt p-5"
        >
          <p className="text-sm font-medium text-f1-text-secondary">
            {t.races.seasonCompleteBanner}
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setSelectedSeason(NEXT_F1_SEASON);
              setFilter("all");
            }}
            className="shrink-0 uppercase"
          >
            {t.races.seasonTabUpcoming} &rarr;
          </Button>
        </Card>
      )}

      {/* View Mode Toggle + Status Filter Pills */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
          <button
            type="button"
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
        </div>

        {viewMode === "list" ? (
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

      {viewMode === "calendar" ? (
        races.length === 0 ? (
          <EmptyState
            title={t.races.emptyTitle}
            description={t.races.emptyDesc}
          />
        ) : (
          <RaceCalendarView
            key={selectedSeason}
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
    </div>
  );
}
