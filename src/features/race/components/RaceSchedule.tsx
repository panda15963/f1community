"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import type { LiveF1Snapshot } from "@/lib/api/f1ExternalApi";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { downloadRaceIcs } from "@/lib/utils/calendarIcs";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/formatDate";
import { useI18n } from "@/stores/localeStore";
import type { Race } from "../types/race";
import { RaceCard } from "./RaceCard";

interface RaceScheduleProps {
  races: Race[];
}

type RaceFilter = "all" | "upcoming" | "completed";

export function RaceSchedule({ races }: RaceScheduleProps) {
  const { t, dateLocale } = useI18n();
  const [filter, setFilter] = useState<RaceFilter>("all");
  const [liveSync, setLiveSync] = useState<LiveF1Snapshot | null>(null);
  const [syncing, setSyncing] = useState(false);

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
        title={`${CURRENT_F1_SEASON} ${t.races.title}`}
        description={t.races.description}
        actions={
          <Button
            variant="secondary"
            size="sm"
            disabled={syncing}
            onClick={() => void handleSyncLiveApi()}
            className="uppercase"
          >
            {syncing ? t.detail.liveApiSyncing : t.detail.liveApiSync}
          </Button>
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
                  5.281 km
                </div>
              </div>
              <div>
                <div className="text-xs text-f1-text-muted">
                  {t.races.raceLaps}
                </div>
                <div className="font-mono text-base font-bold text-f1-text tabular-nums">
                  58
                </div>
              </div>
              <div>
                <div className="text-xs text-f1-text-muted">
                  {t.races.lapRecord}
                </div>
                <div className="font-mono text-base font-bold text-f1-text tabular-nums">
                  1:25.637
                </div>
              </div>
            </div>
          </div>

          <div className="f1-telemetry-grid flex items-center justify-center rounded-xl border border-f1-border bg-f1-bg-alt p-5 md:col-span-5">
            <svg
              viewBox="0 0 260 148"
              className="h-auto w-full max-w-[230px] text-f1-text"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M32 106 L84 106 L102 90 L176 90 C194 90 204 80 204 66 C204 52 192 46 176 46 L142 46 L130 32 L76 32 C58 32 46 44 46 60 L46 76 L24 92 C18 98 22 106 32 106 Z"
                stroke="#E10600"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="84"
                cy="106"
                r="5"
                className="fill-f1-surface"
                stroke="#E10600"
                strokeWidth="2.5"
              />
              <text
                x="84"
                y="128"
                fontSize="11"
                fontWeight="700"
                fill="currentColor"
                opacity="0.7"
              >
                {t.races.startFinish}
              </text>
            </svg>
          </div>
        </Card>
      ) : null}

      {/* Status Filter Pills */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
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

      {filteredRaces.length === 0 ? (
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
