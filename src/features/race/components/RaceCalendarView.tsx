"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { NEXT_F1_SEASON } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { downloadRaceIcs } from "@/lib/utils/calendarIcs";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/formatDate";
import { useI18n } from "@/stores/localeStore";
import type { Race } from "../types/race";
import { RaceCircuitMapPreview } from "./RaceCircuitMapPreview";

interface RaceCalendarViewProps {
  season: number;
  races: Race[];
}

type DayEventType = "practice" | "qualifying" | "race" | "testing";

interface CalendarDayEvent {
  type: DayEventType;
  label: string;
  shortLabel: string;
  race?: Race;
}

const WEEKDAYS_EN = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const WEEKDAYS_KO = ["일", "월", "화", "수", "목", "금", "토"];

const MONTHS_EN = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

const MONTHS_KO = [
  "1월",
  "2월",
  "3월",
  "4월",
  "5월",
  "6월",
  "7월",
  "8월",
  "9월",
  "10월",
  "11월",
  "12월",
];

const MONTHS_FULL_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toDateKey(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function shiftDateKey(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return toDateKey(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
}

function getDefaultMonth(races: Race[]): number {
  const next =
    races.find((r) => r.status === "live" || r.status === "upcoming") ??
    races[0];
  if (!next) return 2; // March
  const [, m] = next.raceDate.split("-").map(Number);
  return Math.max(0, Math.min(11, (m || 3) - 1));
}

function shortGpName(name: string): string {
  return name.replace(/\s*Grand Prix$/i, " GP");
}

export function RaceCalendarView({ season, races }: RaceCalendarViewProps) {
  const { t, locale, dateLocale } = useI18n();
  const [month, setMonth] = useState<number>(() => getDefaultMonth(races));
  const [selectedRaceId, setSelectedRaceId] = useState<string | null>(null);
  const [mapHidden, setMapHidden] = useState(false);
  const selectedMapAnchorRef = useRef<HTMLDivElement | null>(null);

  const weekdays = locale === "ko" ? WEEKDAYS_KO : WEEKDAYS_EN;
  const monthLabels = locale === "ko" ? MONTHS_KO : MONTHS_EN;

  // Map YYYY-MM-DD -> CalendarDayEvent[]
  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarDayEvent[]>();
    const push = (key: string, ev: CalendarDayEvent) => {
      const list = map.get(key) ?? [];
      list.push(ev);
      map.set(key, list);
    };

    // 2027 Pre-Season Testing in Bahrain (Feb 24–27, 2027)
    if (season === NEXT_F1_SEASON) {
      for (const day of [24, 25, 26, 27]) {
        push(toDateKey(NEXT_F1_SEASON, 1, day), {
          type: "testing",
          label:
            locale === "ko"
              ? "바레인 프리시즌 테스트"
              : "Bahrain Pre-Season Test",
          shortLabel: locale === "ko" ? "테스트" : "TEST",
        });
      }
    }

    for (const race of races) {
      const roundTag = `R${String(race.round).padStart(2, "0")}`;
      const shortName = shortGpName(race.name);

      push(shiftDateKey(race.raceDate, -2), {
        type: "practice",
        label: `${roundTag} ${shortName} · FP`,
        shortLabel: `${roundTag} FP`,
        race,
      });
      push(shiftDateKey(race.raceDate, -1), {
        type: "qualifying",
        label: `${roundTag} ${shortName} · QUALI`,
        shortLabel: `${roundTag} Q`,
        race,
      });
      push(race.raceDate, {
        type: "race",
        label: `${roundTag} ${shortName}`,
        shortLabel: roundTag,
        race,
      });
    }

    return map;
  }, [races, season, locale]);

  // Count races per month (0-11) for the 12-month quick-jump strip
  const raceCountByMonth = useMemo(() => {
    const counts = Array<number>(12).fill(0);
    for (const race of races) {
      const [, m] = race.raceDate.split("-").map(Number);
      if (m >= 1 && m <= 12) counts[m - 1] += 1;
    }
    return counts;
  }, [races]);

  // Races occurring in the active month (either Race Day or weekend days in this month)
  const monthRaces = useMemo(() => {
    const prefix = `${season}-${String(month + 1).padStart(2, "0")}-`;
    return races.filter(
      (race) =>
        race.raceDate.startsWith(prefix) ||
        shiftDateKey(race.raceDate, -2).startsWith(prefix) ||
        shiftDateKey(race.raceDate, -1).startsWith(prefix)
    );
  }, [races, season, month]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(Date.UTC(season, month, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(season, month + 1, 0)).getUTCDate();
    const cells: Array<{ day: number | null; dateKey: string | null }> = [];

    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push({ day: null, dateKey: null });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ day, dateKey: toDateKey(season, month, day) });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, dateKey: null });
    }
    return cells;
  }, [season, month]);

  const monthHeading =
    locale === "ko"
      ? `${season}년 ${month + 1}월`
      : `${MONTHS_FULL_EN[month]} ${season}`;

  const handleChangeMonth = (nextMonth: number) => {
    setMonth(nextMonth);
    setSelectedRaceId(null);
    setMapHidden(false);
  };

  const handleJumpToNextRace = () => {
    handleChangeMonth(getDefaultMonth(races));
  };

  // Show the clicked race's circuit map, or automatically default to the first race of the selected month
  const activeMapRace = useMemo(() => {
    if (mapHidden) return null;
    if (selectedRaceId) {
      const matched =
        monthRaces.find((r) => r.id === selectedRaceId) ??
        races.find((r) => r.id === selectedRaceId);
      if (matched) return matched;
    }
    return monthRaces[0] ?? null;
  }, [mapHidden, monthRaces, races, selectedRaceId]);

  const handleSelectRaceDay = (raceId: string) => {
    setSelectedRaceId(raceId);
    setMapHidden(false);
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      window.requestAnimationFrame(() => {
        selectedMapAnchorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* 12-Month Quick-Jump Strip */}
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-12">
        {monthLabels.map((label, idx) => {
          const count = raceCountByMonth[idx];
          const isTestingMonth = season === NEXT_F1_SEASON && idx === 1;
          const active = month === idx;
          return (
            <button
              key={label}
              type="button"
              onClick={() => handleChangeMonth(idx)}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-lg border px-2 py-2 font-display text-xs font-bold transition-colors",
                active
                  ? "border-f1-red bg-f1-red text-white shadow-xs"
                  : count > 0
                    ? "border-f1-border bg-f1-surface text-f1-text hover:border-f1-red"
                    : "border-f1-border/60 bg-f1-bg-alt text-f1-text-muted hover:text-f1-text"
              )}
            >
              <span>{label}</span>
              <span className="mt-1 flex h-2 items-center gap-0.5">
                {count > 0 ? (
                  Array.from({ length: Math.min(count, 4) }).map((_, dotIdx) => (
                    <span
                      key={dotIdx}
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        active ? "bg-white" : "bg-f1-red"
                      )}
                    />
                  ))
                ) : isTestingMonth ? (
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      active ? "bg-white" : "bg-amber-400"
                    )}
                  />
                ) : (
                  <span className="h-1 w-1 rounded-full opacity-25 bg-current" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Calendar + Month Sidebar */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Monthly Calendar Grid */}
        <Card variant="default" className="overflow-hidden p-4 sm:p-6 xl:col-span-8">
          {/* Calendar Header */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-f1-border pb-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleChangeMonth(month > 0 ? month - 1 : 11)
                }
                aria-label="Previous month"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red"
              >
                &lsaquo;
              </button>
              <h3 className="min-w-[140px] text-center font-display text-lg font-black tracking-tight text-f1-text uppercase sm:text-xl">
                {monthHeading}
              </h3>
              <button
                type="button"
                onClick={() =>
                  handleChangeMonth(month < 11 ? month + 1 : 0)
                }
                aria-label="Next month"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red"
              >
                &rsaquo;
              </button>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-f1-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-f1-red" />
                {t.races.calendarLegendRace}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-f1-red/25 ring-1 ring-f1-red/50" />
                {t.races.calendarLegendQuali}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-f1-chip ring-1 ring-f1-border-strong" />
                {t.races.calendarLegendPractice}
              </span>
              {season === NEXT_F1_SEASON ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/80" />
                  {t.races.calendarLegendTesting}
                </span>
              ) : null}
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {weekdays.map((dayName, idx) => (
              <div
                key={dayName}
                className={cn(
                  "py-1.5 font-mono text-[11px] font-bold tracking-wider uppercase",
                  idx === 0
                    ? "text-f1-red"
                    : idx === 6
                      ? "text-f1-text"
                      : "text-f1-text-muted"
                )}
              >
                {dayName}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.dateKey) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[68px] rounded-lg bg-f1-bg-alt/40 sm:min-h-[86px]"
                  />
                );
              }

              const dayEvents = eventsByDate.get(cell.dateKey) ?? [];
              const primaryEvent = dayEvents[0];
              const isRaceDay = primaryEvent?.type === "race";
              const isQualiDay = primaryEvent?.type === "qualifying";
              const isPracticeDay = primaryEvent?.type === "practice";
              const isTestingDay = primaryEvent?.type === "testing";
              const isSelected =
                primaryEvent?.race && selectedRaceId === primaryEvent.race.id;

              const cellContent = (
                <>
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "font-mono text-xs font-bold tabular-nums",
                        isRaceDay
                          ? "text-white"
                          : idx % 7 === 0
                            ? "text-f1-red"
                            : "text-f1-text"
                      )}
                    >
                      {cell.day}
                    </span>
                    {isRaceDay ? (
                      <span className="rounded bg-black/25 px-1 py-0.5 font-mono text-[9px] font-black text-white uppercase">
                        GP
                      </span>
                    ) : null}
                  </div>

                  {primaryEvent ? (
                    <div className="mt-auto pt-1">
                      <span
                        className={cn(
                          "block truncate rounded px-1 py-0.5 font-display text-[10px] leading-tight font-bold sm:text-[11px]",
                          isRaceDay
                            ? "bg-black/20 text-white"
                            : isQualiDay
                              ? "bg-f1-red/15 text-f1-red"
                              : isTestingDay
                                ? "bg-amber-500/20 text-amber-600 dark:text-amber-300"
                                : "bg-f1-chip text-f1-text-secondary"
                        )}
                      >
                        <span className="hidden sm:inline">
                          {primaryEvent.label}
                        </span>
                        <span className="sm:hidden">
                          {primaryEvent.shortLabel}
                        </span>
                      </span>
                    </div>
                  ) : null}
                </>
              );

              const baseCellClass = cn(
                "flex min-h-[68px] min-w-0 flex-col overflow-hidden rounded-lg border p-1.5 text-left transition-colors sm:min-h-[86px] sm:p-2",
                isRaceDay
                  ? "border-f1-red bg-f1-red text-white shadow-xs hover:bg-f1-red-hover"
                  : isQualiDay
                    ? "border-f1-red/40 bg-f1-red/5 hover:border-f1-red"
                    : isPracticeDay
                      ? "border-f1-border-strong bg-f1-bg-alt hover:border-f1-red/60"
                      : isTestingDay
                        ? "border-amber-500/40 bg-amber-500/10"
                        : "border-f1-border/70 bg-f1-surface",
                isSelected ? "ring-2 ring-f1-red ring-offset-1 ring-offset-f1-surface" : ""
              );

              if (primaryEvent?.race) {
                const race = primaryEvent.race;
                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => handleSelectRaceDay(race.id)}
                    className={cn(baseCellClass, "cursor-pointer")}
                    title={primaryEvent.label}
                  >
                    {cellContent}
                  </button>
                );
              }

              return (
                <div key={cell.dateKey} className={baseCellClass}>
                  {cellContent}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Monthly Grand Prix Detail Panel */}
        <div ref={selectedMapAnchorRef} className="space-y-4 xl:col-span-4">
          <div className="flex items-center justify-between border-b-2 border-f1-red pb-1.5">
            <h3 className="flex items-center gap-2 font-display text-sm font-black tracking-wider text-f1-text uppercase">
              <span className="inline-block h-4 w-1.5 bg-f1-red" />
              {t.races.calendarMonthRaces}
            </h3>
            <span className="font-mono text-xs font-bold text-f1-text-muted">
              {monthRaces.length} GP
            </span>
          </div>

          {/* Interactive Google Circuit Map: shown automatically when opening/switching a month, or on race day click */}
          {activeMapRace ? (
            <Card variant="red" className="space-y-2.5 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-black tracking-wider text-f1-red uppercase">
                    {t.races.round} {String(activeMapRace.round).padStart(2, "0")} ·{" "}
                    {locale === "ko" ? "서킷 지도 · S1/S2/S3" : "CIRCUIT MAP · S1/S2/S3"}
                  </div>
                  <div className="truncate font-display text-sm font-black text-f1-text">
                    {activeMapRace.name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMapHidden(true)}
                  className="shrink-0 cursor-pointer rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-bold text-f1-text-muted hover:border-f1-red hover:text-f1-red"
                  aria-label="Close circuit map"
                >
                  ✕
                </button>
              </div>

              {monthRaces.length > 1 ? (
                <div className="flex flex-wrap gap-1">
                  {monthRaces.map((mr) => {
                    const active = activeMapRace.id === mr.id;
                    return (
                      <button
                        key={mr.id}
                        type="button"
                        onClick={() => {
                          setSelectedRaceId(mr.id);
                          setMapHidden(false);
                        }}
                        className={cn(
                          "cursor-pointer rounded border px-2 py-0.5 font-mono text-[10px] font-bold transition-colors",
                          active
                            ? "border-f1-red bg-f1-red text-white"
                            : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                        )}
                      >
                        R{String(mr.round).padStart(2, "0")} · {shortGpName(mr.name)}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              <RaceCircuitMapPreview
                race={activeMapRace}
                heightClass="h-52 sm:h-56"
              />
            </Card>
          ) : null}

          {monthRaces.length === 0 ? (
            <Card variant="default" className="space-y-3 p-5 text-center">
              <div className="font-display text-base font-black text-f1-text">
                {t.races.calendarNoRacesTitle}
              </div>
              <p className="text-xs leading-relaxed text-f1-text-secondary">
                {t.races.calendarNoRacesDesc}
              </p>
              {season === NEXT_F1_SEASON && month === 1 ? (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-600 dark:text-amber-300">
                  {locale === "ko"
                    ? "2월 24–27일 · 바레인 프리시즌 테스트 진행"
                    : "Feb 24–27 · Bahrain Pre-Season Testing"}
                </div>
              ) : null}
              <Button
                variant="secondary"
                size="sm"
                onClick={handleJumpToNextRace}
                className="uppercase"
              >
                {t.races.calendarJumpNext} &rarr;
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {monthRaces.map((race) => {
                const isSelected = activeMapRace?.id === race.id;
                const friDate = shiftDateKey(race.raceDate, -2);
                return (
                  <Card
                    key={race.id}
                    variant={
                      isSelected || race.status === "upcoming"
                        ? "red"
                        : "bracket"
                    }
                    className={cn(
                      "space-y-3 p-4 transition-colors",
                      isSelected
                        ? "ring-2 ring-f1-red/60"
                        : ""
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-black text-f1-red uppercase">
                        {t.races.round} {String(race.round).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 font-display text-[11px] font-bold uppercase",
                          race.status === "upcoming"
                            ? "bg-f1-red/12 text-f1-red"
                            : "bg-f1-chip text-f1-text-secondary"
                        )}
                      >
                        {t.races.status[race.status]}
                      </span>
                    </div>

                    <div>
                      <p className="font-display text-[11px] font-bold tracking-[0.12em] text-f1-text-muted uppercase">
                        {race.country}
                      </p>
                      <h4 className="mt-0.5 font-display text-lg font-black text-f1-text">
                        {race.name}
                      </h4>
                      <p className="mt-0.5 text-xs text-f1-text-secondary">
                        {race.circuitName}
                      </p>
                    </div>

                    <div className="flex items-center justify-between rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 font-mono text-xs text-f1-text">
                      <span>
                        {formatDate(friDate, dateLocale)} –{" "}
                        {formatDate(race.raceDate, dateLocale)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={`${ROUTES.races}/${race.id}`}
                        className="inline-flex flex-1 items-center justify-center rounded-md bg-f1-red px-3 py-1.5 font-display text-xs font-bold tracking-wide text-white uppercase transition-colors hover:bg-f1-red-hover"
                      >
                        {t.races.calendarViewDetail} &rarr;
                      </Link>
                      <Button
                        variant={isSelected ? "primary" : "secondary"}
                        size="sm"
                        onClick={() => {
                          if (isSelected) {
                            setMapHidden(true);
                          } else {
                            setSelectedRaceId(race.id);
                            setMapHidden(false);
                          }
                        }}
                        title={
                          locale === "ko"
                            ? "서킷 지도 보기"
                            : "Show circuit map"
                        }
                      >
                        🗺️
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => downloadRaceIcs(race)}
                        title={t.detail.exportCalendar}
                      >
                        📅 .ics
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
