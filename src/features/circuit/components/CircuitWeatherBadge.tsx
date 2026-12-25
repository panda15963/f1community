"use client";

import { useEffect, useState } from "react";
import type { CircuitWeatherResponse } from "@/app/api/f1/circuit-weather/route";
import { cn } from "@/lib/utils/cn";

interface CircuitWeatherBadgeProps {
  circuitId: string;
  latitude: number;
  longitude: number;
  isKo: boolean;
  className?: string;
}

const weatherCache = new Map<string, CircuitWeatherResponse>();

export function CircuitWeatherBadge({
  circuitId,
  latitude,
  longitude,
  isKo,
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
    if (cached) {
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
  }, [circuitId, latitude, longitude]);

  const weather =
    weatherEntry?.circuitId === circuitId ? weatherEntry.data : null;

  if (!weather) return null;

  const trackBadgeClass =
    weather.trackCondition === "WET"
      ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-300"
      : weather.trackCondition === "DAMP"
        ? "border-amber-400/50 bg-amber-500/20 text-amber-300"
        : "border-emerald-400/50 bg-emerald-500/20 text-emerald-300";

  return (
    <div
      title={
        isKo
          ? `현지 날씨 (${weather.conditionKo}) · 습도 ${weather.humidityPct}% · 강수량 ${weather.rainMm}mm`
          : `Local Weather (${weather.conditionEn}) · Humidity ${weather.humidityPct}% · Rain ${weather.rainMm}mm`
      }
      className={cn(
        "pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-md border border-white/15 bg-f1-carbon/90 px-2.5 py-1.5 font-mono text-[10px] font-bold text-white shadow-md backdrop-blur",
        className
      )}
    >
      <span className="text-xs leading-none" aria-hidden="true">
        {weather.icon}
      </span>
      <span className="tabular-nums">{weather.temperatureC.toFixed(1)}°C</span>
      <span className="text-zinc-500">·</span>
      <span className="text-zinc-200 tabular-nums">
        {isKo ? "풍속" : "W"} {weather.windKmh}km/h
      </span>
      <span className="text-zinc-500">·</span>
      <span className="text-sky-300 tabular-nums">💧 {weather.precipProbPct}%</span>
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
}
