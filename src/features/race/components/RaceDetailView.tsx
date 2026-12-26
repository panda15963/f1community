"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import type { Circuit } from "@/features/circuit/types/circuit";
import { LiveRaceChat } from "@/features/live/components/LiveRaceChat";
import { ROUTES } from "@/lib/constants/routes";
import {
  buildRaceWeekendSessions,
  downloadRaceIcs,
} from "@/lib/utils/calendarIcs";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/formatDate";
import { useI18n } from "@/stores/localeStore";
import type { Race } from "../types/race";
import { DotdVoteWidget } from "./DotdVoteWidget";
import { RaceCircuitMapPreview } from "./RaceCircuitMapPreview";
import { RaceTelemetrySection } from "./RaceTelemetrySection";
import { RaceVideosSection } from "./RaceVideosSection";

interface RaceDetailViewProps {
  race: Race;
  circuit: Circuit | null;
}

export function RaceDetailView({ race, circuit }: RaceDetailViewProps) {
  const { t, locale, dateLocale } = useI18n();
  const isKo = locale === "ko";
  const isHistorical = race.status === "completed";
  const sessions = useMemo(() => buildRaceWeekendSessions(race), [race]);

  const timeZoneName =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "UTC";

  const formatLocalSession = (iso: string) => {
    const dt = new Date(iso);
    return new Intl.DateTimeFormat(dateLocale, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(dt);
  };

  return (
    <div className="space-y-6">
      <Link
        href={ROUTES.races}
        className="inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase hover:text-f1-red"
      >
        &larr; {t.detail.backToRaces}
      </Link>

      {/* Race Hero */}
      <Card
        variant="red"
        className="grid grid-cols-1 items-stretch gap-6 p-5 sm:p-6 lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between space-y-4 lg:col-span-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-f1-red px-2.5 py-0.5 font-mono text-xs font-black text-white uppercase">
                {t.races.round} {String(race.round).padStart(2, "0")}
              </span>
              <span className="rounded bg-f1-chip px-2 py-0.5 font-display text-xs font-bold text-f1-text uppercase">
                {t.races.status[race.status]}
              </span>
              <span className="font-mono text-xs text-f1-text-secondary">
                {formatDate(race.raceDate, dateLocale)}
              </span>
            </div>

            <h1 className="font-display text-3xl font-black tracking-tight text-f1-text uppercase sm:text-4xl">
              {race.name}
            </h1>
            <p className="text-sm text-f1-text-secondary">
              {race.circuitName} · {race.country}
            </p>

            {circuit ? (
              <dl className="grid grid-cols-3 gap-2 rounded-lg border border-f1-border bg-f1-bg-alt p-3 text-xs">
                <div>
                  <dt className="font-mono text-[10px] text-f1-text-muted uppercase">
                    {isKo ? "트랙 길이" : "LENGTH"}
                  </dt>
                  <dd className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
                    {circuit.lengthKm.toFixed(3)} km
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] text-f1-text-muted uppercase">
                    {isKo ? "총 랩 수" : "LAPS"}
                  </dt>
                  <dd className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
                    {circuit.laps} Laps
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] text-f1-text-muted uppercase">
                    {isKo ? "총 주행거리" : "DISTANCE"}
                  </dt>
                  <dd className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
                    {(circuit.lengthKm * circuit.laps).toFixed(1)} km
                  </dd>
                </div>
              </dl>
            ) : null}

            {circuit?.lapRecord ? (
              <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs">
                <span className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                  {t.circuits.lapRecord}
                </span>
                <div className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
                  {circuit.lapRecord}
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {!isHistorical ? (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => downloadRaceIcs(race)}
                  className="uppercase"
                >
                  📅 {t.detail.exportCalendar}
                </Button>
                <Link
                  href={ROUTES.predictions}
                  className="inline-flex items-center justify-center rounded-md border border-f1-border-strong bg-f1-surface px-3.5 py-1.5 font-display text-xs font-bold text-f1-text uppercase hover:border-f1-red"
                >
                  {t.nav.predictions} &rarr;
                </Link>
              </>
            ) : (
              <Link
                href={ROUTES.standings}
                className="inline-flex items-center justify-center rounded-md border border-f1-border-strong bg-f1-surface px-3.5 py-1.5 font-display text-xs font-bold text-f1-text uppercase hover:border-f1-red"
              >
                {t.nav.standings} &rarr;
              </Link>
            )}
            <Link
              href={ROUTES.circuits}
              className="inline-flex items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-display text-xs font-bold text-f1-text-secondary uppercase transition-colors hover:border-f1-red hover:text-f1-red"
            >
              {isKo ? "전체 서킷 지도" : "All Circuits"} &rarr;
            </Link>
          </div>
        </div>

        {/* Interactive Circuit Map with Circuit Logo, S1/S2/S3 Sectors, DRS Zones & Corner Markers */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <RaceCircuitMapPreview
            race={race}
            circuit={circuit}
            variant="detailed"
            heightClass="h-64 sm:h-72 lg:h-[310px]"
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Local Timezone Weekend Schedule (or Historical Archive Summary for past seasons) */}
        <Card variant="default" className="p-5 sm:p-6 lg:col-span-7">
          {isHistorical && race.season < 2026 ? (
            <div className="space-y-4">
              <div className="border-b border-f1-border pb-3">
                <h2 className="font-display text-lg font-black text-f1-text">
                  {isKo
                    ? `${race.season} 시즌 그랑프리 아카이브`
                    : `${race.season} Grand Prix Archive`}
                </h2>
                <p className="text-xs text-f1-text-secondary">
                  {isKo
                    ? "종료된 과거 시즌 그랑프리 공식 개최 정보입니다."
                    : "Official historical Grand Prix record from the FIA calendar archive."}
                </p>
              </div>
              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3">
                  <dt className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                    {isKo ? "개최 일자" : "RACE DATE"}
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-bold text-f1-text">
                    {formatDate(race.raceDate, dateLocale)}
                  </dd>
                </div>
                <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3">
                  <dt className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                    {isKo ? "시즌 · 라운드" : "SEASON / ROUND"}
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-bold text-f1-text">
                    {race.season} · Round {String(race.round).padStart(2, "0")}
                  </dd>
                </div>
                <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3 sm:col-span-2">
                  <dt className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                    {isKo ? "서킷 · 개최국" : "CIRCUIT & COUNTRY"}
                  </dt>
                  <dd className="mt-1 font-display text-sm font-bold text-f1-text">
                    {race.circuitName} · {race.country}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border pb-3">
                <div>
                  <h2 className="font-display text-lg font-black text-f1-text">
                    {t.detail.weekendSchedule}
                  </h2>
                  <p className="text-xs text-f1-text-secondary">
                    {t.detail.localTimeNote}
                  </p>
                </div>
                <span
                  suppressHydrationWarning
                  className="rounded bg-f1-chip px-2.5 py-1 font-mono text-[11px] font-bold text-f1-text"
                >
                  {timeZoneName}
                </span>
              </div>

              <div className="mt-4 divide-y divide-f1-border">
                {sessions.map((session) => {
                  const isHighlight =
                    session.id === "quali" || session.id === "race";
                  return (
                    <div
                      key={session.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "h-4 w-1 rounded-full",
                            isHighlight ? "bg-f1-red" : "bg-f1-border-strong"
                          )}
                        />
                        <span
                          className={cn(
                            "font-display font-bold",
                            isHighlight ? "text-f1-text" : "text-f1-text-secondary"
                          )}
                        >
                          {session.label}
                        </span>
                      </div>
                      <span
                        suppressHydrationWarning
                        className="font-mono text-xs font-bold text-f1-text tabular-nums sm:text-sm"
                      >
                        {formatLocalSession(session.startIso)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </Card>

        {/* Dedicated Race Weekend Live Chat */}
        <div className="lg:col-span-5">
          <LiveRaceChat roomId={`race-${race.id}`} />
        </div>
      </div>

      {/* OpenF1 Tyre Strategy, Lap Pace Comparison & Race Control Telemetry */}
      <RaceTelemetrySection circuitId={race.circuitId} />

      {/* Driver of the Day Fan Vote */}
      <DotdVoteWidget raceId={race.id} raceName={race.name} />

      {/* Official Race Highlights, Archive Videos & Live Broadcast Watch Hub */}
      <RaceVideosSection race={race} />
    </div>
  );
}
