"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  DriverStintItem,
  RaceTelemetryResponse,
} from "@/app/api/f1/race-telemetry/route";
import { Card } from "@/components/common/Card";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

interface RaceTelemetrySectionProps {
  circuitId: string;
}

const COMPOUND_STYLE: Record<
  DriverStintItem["compound"],
  { bg: string; text: string; short: string; labelKo: string }
> = {
  SOFT: { bg: "#EF4444", text: "#FFFFFF", short: "S", labelKo: "소프트" },
  MEDIUM: { bg: "#F59E0B", text: "#111111", short: "M", labelKo: "미디엄" },
  HARD: { bg: "#E5E7EB", text: "#111111", short: "H", labelKo: "하드" },
  INTERMEDIATE: { bg: "#10B981", text: "#FFFFFF", short: "I", labelKo: "인터" },
  WET: { bg: "#3B82F6", text: "#FFFFFF", short: "W", labelKo: "웨트" },
  UNKNOWN: { bg: "#64748B", text: "#FFFFFF", short: "?", labelKo: "미확인" },
};

function formatLapSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(2).padStart(5, "0");
  return `${m}:${s}`;
}

export function RaceTelemetrySection({ circuitId }: RaceTelemetrySectionProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [data, setData] = useState<RaceTelemetryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState<"strategy" | "laps" | "control">(
    "strategy"
  );
  const [driverA, setDriverA] = useState<number>(0);
  const [driverB, setDriverB] = useState<number>(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/f1/race-telemetry?circuitId=${encodeURIComponent(circuitId)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: RaceTelemetryResponse | null) => {
        if (!controller.signal.aborted) {
          setData(json);
          if (json?.drivers && json.drivers.length >= 2) {
            setDriverA(json.drivers[0].driverNumber);
            setDriverB(json.drivers[1].driverNumber);
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [circuitId]);

  const drivers = useMemo(() => data?.drivers ?? [], [data]);
  const totalLaps = data?.totalLaps ?? 58;

  const selectedA =
    drivers.find((d) => d.driverNumber === driverA) ?? drivers[0];
  const selectedB =
    drivers.find((d) => d.driverNumber === driverB) ?? drivers[1] ?? drivers[0];

  // Build normalized SVG lap-time polyline excluding pit/SC spikes (> best * 1.12)
  const lapChart = useMemo(() => {
    if (!selectedA || !selectedB) return null;
    const cleanA = selectedA.laps.filter(
      (l) => !selectedA.bestLap || l.duration <= selectedA.bestLap * 1.12
    );
    const cleanB = selectedB.laps.filter(
      (l) => !selectedB.bestLap || l.duration <= selectedB.bestLap * 1.12
    );
    const combined = [...cleanA, ...cleanB];
    if (combined.length < 4) return null;

    const minDur = Math.min(...combined.map((l) => l.duration));
    const maxDur = Math.max(...combined.map((l) => l.duration));
    const span = Math.max(maxDur - minDur, 1);
    const maxLap = Math.max(totalLaps, ...combined.map((l) => l.lap));

    const toPoints = (list: Array<{ lap: number; duration: number }>) =>
      list
        .map((l) => {
          const x = 44 + ((l.lap - 1) / Math.max(1, maxLap - 1)) * 536;
          // Faster lap time (lower duration) at top of chart
          const y = 18 + ((l.duration - minDur) / span) * 164;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");

    return {
      minDur,
      maxDur,
      maxLap,
      pointsA: toPoints(cleanA),
      pointsB: toPoints(cleanB),
    };
  }, [selectedA, selectedB, totalLaps]);

  return (
    <Card variant="default" className="overflow-hidden p-0">
      <div className="flex flex-col justify-between gap-3 border-b border-f1-border p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            OPENF1 TELEMETRY
            {data?.sessionYear ? ` · ${data.sessionYear} REFERENCE GP` : ""}
          </div>
          <h2 className="mt-1 font-display text-lg font-black text-f1-text">
            {isKo
              ? "타이어 전략 · 랩타임 비교 · 레이스 컨트롤"
              : "Tyre Strategy, Lap Times & Race Control"}
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
          {(
            [
              { id: "strategy", label: isKo ? "타이어 전략" : "Tyre Strategy" },
              { id: "laps", label: isKo ? "랩타임 비교" : "Lap Pace" },
              { id: "control", label: isKo ? "레이스 컨트롤" : "Race Control" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 transition-colors",
                subTab === item.id
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Weather Strip */}
      {data?.weather ? (
        <div className="flex flex-wrap items-center gap-4 border-b border-f1-border bg-f1-bg-alt/60 px-5 py-2.5 font-mono text-xs">
          <span className="text-f1-text-secondary">
            🌡 {isKo ? "기온" : "Air"}{" "}
            <strong className="text-f1-text">{data.weather.airTemp}°C</strong>
          </span>
          <span className="text-f1-text-secondary">
            🛣 {isKo ? "노면" : "Track"}{" "}
            <strong className="text-f1-text">{data.weather.trackTemp}°C</strong>
          </span>
          <span className="text-f1-text-secondary">
            💧 {isKo ? "습도" : "Humidity"}{" "}
            <strong className="text-f1-text">{data.weather.humidity}%</strong>
          </span>
          <span
            className={cn(
              "rounded px-2 py-0.5 text-[10px] font-bold uppercase",
              data.weather.rainfall
                ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
            )}
          >
            {data.weather.rainfall
              ? isKo
                ? "🌧 우천 레이스"
                : "🌧 WET CONDITIONS"
              : isKo
                ? "☀ 드라이 레이스"
                : "☀ DRY TRACK"}
          </span>
        </div>
      ) : null}

      <div className="p-5">
        {loading ? (
          <div className="py-10 text-center font-mono text-xs text-f1-text-muted">
            {isKo
              ? "OpenF1 공식 텔레메트리 데이터를 수신하는 중..."
              : "Loading official OpenF1 race telemetry..."}
          </div>
        ) : !data || data.source !== "openf1" || drivers.length === 0 ? (
          <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-6 text-center text-xs text-f1-text-muted">
            {isKo
              ? "이 서킷의 OpenF1 공식 실측 레이스 데이터가 아직 기록되지 않았습니다. (신규 서킷 또는 API 대기)"
              : "No OpenF1 telemetry session has been recorded at this circuit yet."}
          </div>
        ) : subTab === "strategy" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-bold">
              {(["SOFT", "MEDIUM", "HARD", "INTERMEDIATE", "WET"] as const).map(
                (comp) => (
                  <span key={comp} className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-black"
                      style={{
                        backgroundColor: COMPOUND_STYLE[comp].bg,
                        color: COMPOUND_STYLE[comp].text,
                      }}
                    >
                      {COMPOUND_STYLE[comp].short}
                    </span>
                    <span className="text-f1-text-secondary">
                      {isKo ? COMPOUND_STYLE[comp].labelKo : comp}
                    </span>
                  </span>
                )
              )}
              <span className="ml-auto text-f1-text-muted">
                {totalLaps} LAPS
              </span>
            </div>

            <div className="space-y-2">
              {drivers.map((drv) => (
                <div key={drv.driverNumber} className="flex items-center gap-3">
                  <div className="flex w-16 shrink-0 items-center gap-1.5 font-mono text-xs font-black text-f1-text">
                    <span
                      className="h-3.5 w-1 rounded-full"
                      style={{ backgroundColor: drv.teamColor }}
                    />
                    <span>{drv.code}</span>
                  </div>

                  <div className="flex h-6 flex-1 gap-0.5 overflow-hidden rounded bg-f1-bg-alt p-0.5">
                    {drv.stints.map((stint) => {
                      const lapsLen = Math.max(1, stint.lapEnd - stint.lapStart + 1);
                      const widthPct = (lapsLen / Math.max(1, totalLaps)) * 100;
                      const style = COMPOUND_STYLE[stint.compound];
                      return (
                        <div
                          key={stint.stintNumber}
                          title={`${drv.code} · ${stint.compound} (L${stint.lapStart}–L${stint.lapEnd}, ${lapsLen} laps)`}
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: style.bg,
                            color: style.text,
                          }}
                          className="flex items-center justify-center overflow-hidden rounded-xs font-mono text-[10px] font-black"
                        >
                          {widthPct >= 9 ? `${style.short}${lapsLen}` : style.short}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : subTab === "laps" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: selectedA?.teamColor ?? "#E10600" }}
                />
                <select
                  aria-label="Driver A"
                  value={selectedA?.driverNumber ?? ""}
                  onChange={(e) => setDriverA(Number(e.target.value))}
                  className="rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-xs font-bold text-f1-text"
                >
                  {drivers.map((d) => (
                    <option key={d.driverNumber} value={d.driverNumber}>
                      #{d.driverNumber} {d.code} (Best:{" "}
                      {d.bestLap ? formatLapSec(d.bestLap) : "-"})
                    </option>
                  ))}
                </select>
              </div>
              <span className="font-mono text-xs font-bold text-f1-text-muted">
                VS
              </span>
              <div className="flex items-center gap-2 text-xs">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{
                    backgroundColor:
                      selectedB?.teamColor === selectedA?.teamColor
                        ? "#06B6D4"
                        : selectedB?.teamColor ?? "#06B6D4",
                  }}
                />
                <select
                  aria-label="Driver B"
                  value={selectedB?.driverNumber ?? ""}
                  onChange={(e) => setDriverB(Number(e.target.value))}
                  className="rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-xs font-bold text-f1-text"
                >
                  {drivers.map((d) => (
                    <option key={d.driverNumber} value={d.driverNumber}>
                      #{d.driverNumber} {d.code} (Best:{" "}
                      {d.bestLap ? formatLapSec(d.bestLap) : "-"})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {lapChart ? (
              <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3">
                <svg
                  viewBox="0 0 600 205"
                  className="h-52 w-full"
                  role="img"
                  aria-label="Lap time comparison chart"
                >
                  {[0, 0.5, 1].map((ratio) => {
                    const y = 18 + ratio * 164;
                    const dur =
                      lapChart.minDur + ratio * (lapChart.maxDur - lapChart.minDur);
                    return (
                      <g key={ratio}>
                        <line
                          x1="44"
                          y1={y}
                          x2="582"
                          y2={y}
                          stroke="currentColor"
                          strokeOpacity="0.12"
                          strokeDasharray="3 3"
                        />
                        <text
                          x="4"
                          y={y + 3}
                          className="fill-f1-text-muted font-mono text-[9px]"
                        >
                          {formatLapSec(dur)}
                        </text>
                      </g>
                    );
                  })}

                  <polyline
                    fill="none"
                    stroke={selectedA?.teamColor ?? "#E10600"}
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                    points={lapChart.pointsA}
                  />
                  <polyline
                    fill="none"
                    stroke={
                      selectedB?.teamColor === selectedA?.teamColor
                        ? "#06B6D4"
                        : selectedB?.teamColor ?? "#06B6D4"
                    }
                    strokeWidth="2.2"
                    strokeDasharray="5 3"
                    strokeLinejoin="round"
                    points={lapChart.pointsB}
                  />
                </svg>
                <p className="mt-1 text-right font-mono text-[10px] text-f1-text-muted">
                  {isKo
                    ? "위쪽일수록 더 빠른 랩타임 (피트인·SC 이상치 제외)"
                    : "Higher = faster lap time (pit/SC outliers excluded)"}
                </p>
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-f1-text-muted">
                {isKo ? "비교할 랩타임 데이터가 부족합니다." : "Not enough lap data."}
              </p>
            )}
          </div>
        ) : (
          <div className="max-h-72 divide-y divide-f1-border overflow-y-auto rounded-lg border border-f1-border">
            {(data.raceControl ?? []).length === 0 ? (
              <p className="p-6 text-center text-xs text-f1-text-muted">
                {isKo
                  ? "기록된 주요 레이스 컨트롤 이벤트가 없습니다."
                  : "No major FIA Race Control messages recorded."}
              </p>
            ) : (
              (data.raceControl ?? []).map((ev, idx) => (
                <div
                  key={`${ev.date}-${idx}`}
                  className="flex items-start justify-between gap-3 px-4 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {ev.lapNumber !== null ? (
                        <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text">
                          LAP {ev.lapNumber}
                        </span>
                      ) : null}
                      {ev.flag ? (
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 font-mono text-[10px] font-black uppercase",
                            ev.flag.includes("RED")
                              ? "bg-f1-red text-white"
                              : ev.flag.includes("YELLOW")
                                ? "bg-amber-400 text-black"
                                : "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                          )}
                        >
                          {ev.flag}
                        </span>
                      ) : null}
                      <span className="font-mono text-[10px] text-f1-text-muted uppercase">
                        {ev.category}
                      </span>
                    </div>
                    <p className="mt-1 text-f1-text">{ev.message}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
