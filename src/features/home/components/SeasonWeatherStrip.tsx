"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type {
  SeasonHostWeatherItem,
  SeasonWeatherBatchResponse,
} from "@/app/api/f1/circuit-weather/route";
import { Card } from "@/components/common/Card";
import {
  formatShortWeekday,
  primeCircuitWeatherCache,
} from "@/features/circuit/components/CircuitWeatherBadge";
import { WeatherIcon } from "@/features/circuit/components/WeatherIcon";
import { NEXT_F1_SEASON } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

let cachedBatch: SeasonWeatherBatchResponse | null = null;

type WeatherFilter = "all" | "dry" | "wet";

export function SeasonWeatherStrip() {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [batch, setBatch] = useState<SeasonWeatherBatchResponse | null>(
    () => cachedBatch
  );
  const [loading, setLoading] = useState<boolean>(() => !cachedBatch);
  const [filter, setFilter] = useState<WeatherFilter>("all");
  const [expanded, setExpanded] = useState(false);
  const [openWeeklyIds, setOpenWeeklyIds] = useState<Record<string, boolean>>(
    {}
  );

  const toggleWeeklyCard = (raceId: string) => {
    setOpenWeeklyIds((prev) => ({ ...prev, [raceId]: !prev[raceId] }));
  };

  useEffect(() => {
    if (cachedBatch) return;
    const controller = new AbortController();

    async function loadBatch() {
      try {
        const res = await fetch("/api/f1/circuit-weather?mode=next-season", {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as SeasonWeatherBatchResponse;
        if (!controller.signal.aborted) {
          cachedBatch = data;
          for (const item of data.items) {
            primeCircuitWeatherCache(item.circuitId, item.weather);
          }
          setBatch(data);
        }
      } catch {
        // Ignore aborts / transient upstream failures
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadBatch();
    return () => controller.abort();
  }, []);

  const items: SeasonHostWeatherItem[] = useMemo(
    () => batch?.items ?? [],
    [batch]
  );

  const summary = useMemo(() => {
    let dry = 0;
    let damp = 0;
    let wet = 0;
    for (const item of items) {
      if (item.weather.trackCondition === "WET") wet += 1;
      else if (item.weather.trackCondition === "DAMP") damp += 1;
      else dry += 1;
    }
    return { dry, damp, wet };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filter === "dry") {
      return items.filter((i) => i.weather.trackCondition === "DRY");
    }
    if (filter === "wet") {
      return items.filter(
        (i) =>
          i.weather.trackCondition === "WET" ||
          i.weather.trackCondition === "DAMP"
      );
    }
    return items;
  }, [items, filter]);

  const visibleItems = expanded ? filteredItems : filteredItems.slice(0, 8);

  if (!loading && items.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-f1-red pb-2">
        <div>
          <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
            GLOBAL CIRCUIT METEOROLOGY · {batch?.season ?? NEXT_F1_SEASON}
          </span>
          <h2 className="mt-0.5 flex items-center gap-2 font-display text-lg font-black tracking-tight text-f1-text sm:text-xl">
            <span className="inline-block h-4 w-1.5 bg-f1-red" />
            {isKo
              ? `${batch?.season ?? NEXT_F1_SEASON} F1 개최국 실시간 날씨`
              : `${batch?.season ?? NEXT_F1_SEASON} F1 Host Countries Live Weather`}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!loading ? (
            <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-0.5 font-mono text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 transition-colors",
                  filter === "all"
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {isKo ? `전체 ${items.length}` : `ALL ${items.length}`}
              </button>
              <button
                type="button"
                onClick={() => setFilter("dry")}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 transition-colors",
                  filter === "dry"
                    ? "bg-emerald-600 text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                DRY {summary.dry}
              </button>
              <button
                type="button"
                onClick={() => setFilter("wet")}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 transition-colors",
                  filter === "wet"
                    ? "bg-cyan-600 text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                WET·DAMP {summary.wet + summary.damp}
              </button>
            </div>
          ) : null}

          {filteredItems.length > 8 ? (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="cursor-pointer rounded-md border border-f1-border bg-f1-surface px-2.5 py-1.5 font-display text-xs font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red"
            >
              {expanded
                ? isKo
                  ? "접기 ▲"
                  : "Show Less ▲"
                : isKo
                  ? `전체 ${filteredItems.length}개 보기 ▼`
                  : `View All ${filteredItems.length} ▼`}
            </button>
          ) : null}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-f1-border bg-f1-surface p-3.5"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <Card variant="default" className="p-6 text-center text-xs text-f1-text-muted">
          {isKo
            ? "현재 해당 날씨 조건에 해당하는 개최국이 없습니다."
            : "No host circuits match this weather condition right now."}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {visibleItems.map((item) => {
            const w = item.weather;
            const isWeeklyOpen = Boolean(openWeeklyIds[item.raceId]);
            const hasDaily = Array.isArray(w.daily) && w.daily.length > 0;
            const badgeCls =
              w.trackCondition === "WET"
                ? "border-cyan-500/40 bg-cyan-500/12 text-cyan-600 dark:text-cyan-300"
                : w.trackCondition === "DAMP"
                  ? "border-amber-500/40 bg-amber-500/12 text-amber-600 dark:text-amber-300"
                  : "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300";

            return (
              <Card
                key={item.raceId}
                variant="bracket"
                className="flex h-full flex-col justify-between gap-2.5 p-3.5 transition-all hover:border-f1-red/70"
              >
                <Link
                  href={`${ROUTES.races}/${item.raceId}`}
                  className="group flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-f1-red uppercase">
                      <span>R{String(item.round).padStart(2, "0")}</span>
                      <span className="text-f1-text-muted">
                        · {item.raceDate.slice(5)}
                      </span>
                    </div>
                    <h3 className="mt-0.5 truncate font-display text-sm font-black text-f1-text group-hover:text-f1-red">
                      {item.country}
                    </h3>
                    <p className="truncate text-[11px] text-f1-text-muted">
                      {item.circuitName}
                    </p>
                  </div>
                  <WeatherIcon
                    weatherCode={w.weatherCode}
                    rainMm={w.rainMm}
                    className="h-6 w-6 shrink-0"
                  />
                </Link>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-f1-border pt-2 font-mono text-[11px]">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-bold text-f1-text tabular-nums">
                    <span className="text-sm font-black">
                      {w.temperatureC.toFixed(1)}°C
                    </span>
                    <span className="text-[10px] font-medium text-f1-text-secondary">
                      {w.windKmh}km/h
                    </span>
                    <span className="text-[10px] font-medium text-sky-600 dark:text-sky-300">
                      {w.precipProbPct}%
                    </span>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-black tracking-wider uppercase",
                      badgeCls
                    )}
                  >
                    {w.trackCondition}
                  </span>
                </div>

                {hasDaily ? (
                  <div className="border-t border-f1-border/70 pt-2">
                    <button
                      type="button"
                      onClick={() => toggleWeeklyCard(item.raceId)}
                      className="flex w-full cursor-pointer items-center justify-between font-mono text-[10px] font-bold text-f1-text-secondary transition-colors hover:text-f1-red"
                    >
                      <span>
                        {isKo ? "7일 주간 예보" : "7-Day Forecast"}
                      </span>
                      <span>{isWeeklyOpen ? "▲" : "▼"}</span>
                    </button>

                    {isWeeklyOpen ? (
                      <div className="mt-2 space-y-1 font-mono text-[10px]">
                        {w.daily.map((day, dIdx) => (
                          <div
                            key={day.date || dIdx}
                            className="grid grid-cols-[minmax(2.5rem,auto)_1rem_1fr_auto] items-center gap-2 rounded bg-f1-bg-alt px-2.5 py-1.5"
                          >
                            <span
                              className={cn(
                                "whitespace-nowrap font-bold",
                                dIdx === 0
                                  ? "text-f1-red"
                                  : "text-f1-text-secondary"
                              )}
                            >
                              {formatShortWeekday(day.date, dIdx, isKo)}
                            </span>
                            <WeatherIcon
                              weatherCode={day.weatherCode}
                              rainMm={day.trackCondition === "WET" ? 1 : 0}
                              className="h-3.5 w-3.5 shrink-0"
                            />
                            <span className="text-center whitespace-nowrap font-bold text-f1-text tabular-nums">
                              {day.tempMaxC}°/
                              <span className="font-normal text-f1-text-muted">
                                {day.tempMinC}°
                              </span>
                            </span>
                            <span
                              className={cn(
                                "min-w-[2.25rem] text-right whitespace-nowrap tabular-nums",
                                day.precipProbPct >= 40
                                  ? "font-bold text-sky-600 dark:text-sky-300"
                                  : "text-f1-text-muted"
                              )}
                            >
                              {day.precipProbPct}%
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
