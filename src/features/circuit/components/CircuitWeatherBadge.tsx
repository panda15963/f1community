"use client";

import { useEffect, useState } from "react";
import type { CircuitWeatherResponse } from "@/app/api/f1/circuit-weather/route";
import { cn } from "@/lib/utils/cn";
import { WeatherIcon } from "./WeatherIcon";

interface CircuitWeatherBadgeProps {
  circuitId: string;
  latitude: number;
  longitude: number;
  isKo: boolean;
  showWeekly?: boolean;
  className?: string;
}

const weatherCache = new Map<string, CircuitWeatherResponse>();

export function primeCircuitWeatherCache(
  circuitId: string,
  data: CircuitWeatherResponse
): void {
  weatherCache.set(circuitId, data);
}

const WEEKDAYS_KO = ["일", "월", "화", "수", "목", "금", "토"];
const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function formatShortWeekday(
  isoDate: string,
  index: number,
  isKo: boolean
): string {
  if (index === 0) return isKo ? "오늘" : "Today";
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3) return isoDate.slice(5);
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const dow = dt.getUTCDay();
  return isKo ? WEEKDAYS_KO[dow] : WEEKDAYS_EN[dow];
}

export function CircuitWeatherBadge({
  circuitId,
  latitude,
  longitude,
  isKo,
  showWeekly = false,
  className,
}: CircuitWeatherBadgeProps) {
  const [weatherEntry, setWeatherEntry] = useState<{
    circuitId: string;
    data: CircuitWeatherResponse;
  } | null>(() => {
    const cached = weatherCache.get(circuitId);
    return cached ? { circuitId, data: cached } : null;
  });

  useEffect(() => {
    const cached = weatherCache.get(circuitId);
    if (cached && (!showWeekly || (cached.daily && cached.daily.length > 0))) {
      let active = true;
      queueMicrotask(() => {
        if (active) setWeatherEntry({ circuitId, data: cached });
      });
      return () => {
        active = false;
      };
    }

    const controller = new AbortController();

    async function loadWeather() {
      try {
        const res = await fetch(
          `/api/f1/circuit-weather?lat=${encodeURIComponent(String(latitude))}&lng=${encodeURIComponent(String(longitude))}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = (await res.json()) as CircuitWeatherResponse;
        if (!controller.signal.aborted) {
          weatherCache.set(circuitId, data);
          setWeatherEntry({ circuitId, data });
        }
      } catch {
        // Ignore aborts / transient network failures
      }
    }

    void loadWeather();
    return () => controller.abort();
  }, [circuitId, latitude, longitude, showWeekly]);

  const weather =
    weatherEntry?.circuitId === circuitId ? weatherEntry.data : null;

  if (!weather) return null;

  const trackBadgeClass =
    weather.trackCondition === "WET"
      ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-300"
      : weather.trackCondition === "DAMP"
        ? "border-amber-400/50 bg-amber-500/20 text-amber-300"
        : "border-emerald-400/50 bg-emerald-500/20 text-emerald-300";

  const pill = (
    <div
      title={
        isKo
          ? `현지 날씨 (${weather.conditionKo}) · 습도 ${weather.humidityPct}% · 강수량 ${weather.rainMm}mm`
          : `Local Weather (${weather.conditionEn}) · Humidity ${weather.humidityPct}% · Rain ${weather.rainMm}mm`
      }
      className={cn(
        "pointer-events-auto inline-flex flex-wrap items-center gap-1.5 rounded-md border border-white/15 bg-f1-carbon/90 px-2.5 py-1.5 font-mono text-[10px] font-bold text-white shadow-md backdrop-blur",
        !showWeekly ? className : ""
      )}
    >
      <WeatherIcon
        weatherCode={weather.weatherCode}
        rainMm={weather.rainMm}
        className="h-4 w-4 shrink-0"
      />
      <span className="tabular-nums">{weather.temperatureC.toFixed(1)}°C</span>
      <span className="text-zinc-500">·</span>
      <span className="text-zinc-200 tabular-nums">
        {isKo ? "풍속" : "W"} {weather.windKmh}km/h
      </span>
      <span className="text-zinc-500">·</span>
      <span className="text-sky-300 tabular-nums">
        {isKo ? "강수" : "R"} {weather.precipProbPct}%
      </span>
      <span
        className={cn(
          "rounded border px-1.5 py-0.5 text-[9px] font-black tracking-wider uppercase",
          trackBadgeClass
        )}
      >
        {weather.trackCondition}
      </span>
    </div>
  );

  if (!showWeekly || !weather.daily || weather.daily.length === 0) {
    return pill;
  }

  return (
    <div className={cn("w-full space-y-2", className)}>
      <div>{pill}</div>
      <div className="flex gap-1.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-7 sm:overflow-visible sm:pb-0">
        {weather.daily.map((day, idx) => (
          <div
            key={day.date || idx}
            title={
              isKo
                ? `${day.date} · ${day.conditionKo} · 최고 ${day.tempMaxC}°C / 최저 ${day.tempMinC}°C · 강수확률 ${day.precipProbPct}%`
                : `${day.date} · ${day.conditionEn} · ${day.tempMaxC}°/${day.tempMinC}°C · Rain ${day.precipProbPct}%`
            }
            className={cn(
              "flex min-w-[64px] shrink-0 flex-col items-center rounded-lg border px-1.5 py-2 text-center font-mono transition-colors sm:min-w-0",
              idx === 0
                ? "border-f1-red/50 bg-f1-red/10"
                : "border-f1-border bg-f1-bg-alt/90"
            )}
          >
            <span
              className={cn(
                "text-[10px] font-bold",
                idx === 0 ? "text-f1-red" : "text-f1-text-muted"
              )}
            >
              {formatShortWeekday(day.date, idx, isKo)}
            </span>
            <span className="my-1.5 flex items-center justify-center">
              <WeatherIcon
                weatherCode={day.weatherCode}
                rainMm={day.trackCondition === "WET" ? 1 : 0}
                className="h-5 w-5"
              />
            </span>
            <span className="text-[10px] font-black text-f1-text tabular-nums">
              {day.tempMaxC}°
              <span className="font-normal text-f1-text-muted">
                /{day.tempMinC}°
              </span>
            </span>
            <span
              className={cn(
                "mt-0.5 text-[9px] font-bold tabular-nums",
                day.precipProbPct >= 40
                  ? "text-sky-500 dark:text-sky-300"
                  : "text-f1-text-muted"
              )}
            >
              {day.precipProbPct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
