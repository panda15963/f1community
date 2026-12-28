"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type {
  LiveTimingPayload,
  LiveTimingRow,
} from "@/app/api/f1/live-timing/route";
import { Card } from "@/components/common/Card";
import { LiveRaceChat } from "@/features/live/components/LiveRaceChat";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

const TYRE_BADGE: Record<
  LiveTimingRow["tyre"],
  { code: string; ring: string; text: string }
> = {
  SOFT: { code: "S", ring: "border-red-500", text: "text-red-500" },
  MEDIUM: { code: "M", ring: "border-amber-400", text: "text-amber-400" },
  HARD: { code: "H", ring: "border-zinc-200", text: "text-zinc-200" },
  INTERMEDIATE: { code: "I", ring: "border-emerald-400", text: "text-emerald-400" },
  WET: { code: "W", ring: "border-blue-500", text: "text-blue-500" },
};

const TRACK_STATUS_STYLE: Record<
  LiveTimingPayload["session"]["trackStatus"],
  { bg: string; labelKo: string; labelEn: string }
> = {
  GREEN: { bg: "bg-emerald-600 text-white", labelKo: "그린 플래그 · 정상 주행", labelEn: "GREEN TRACK" },
  YELLOW: { bg: "bg-amber-400 text-zinc-950", labelKo: "옐로우 플래그 · 구간 감속", labelEn: "YELLOW FLAG" },
  VSC: { bg: "bg-amber-500 text-zinc-950", labelKo: "VSC 버추얼 세이프티 카", labelEn: "VIRTUAL SAFETY CAR" },
  SC: { bg: "bg-amber-500 text-zinc-950", labelKo: "SC 세이프티 카 출동", labelEn: "SAFETY CAR DEPLOYED" },
  RED: { bg: "bg-f1-red text-white", labelKo: "레드 플래그 · 세션 중단", labelEn: "RED FLAG SUSPENDED" },
};

export function LiveTimingHubView() {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [data, setData] = useState<LiveTimingPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [gapMode, setGapMode] = useState<"leader" | "interval">("interval");
  const [simTicking, setSimTicking] = useState(false);

  const fetchTiming = useCallback(async () => {
    try {
      const res = await fetch("/api/f1/live-timing", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as LiveTimingPayload;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTiming();
  }, [fetchTiming]);

  useEffect(() => {
    if (!autoRefresh || simTicking) return;
    const id = window.setInterval(() => {
      void fetchTiming();
    }, 15_000);
    return () => window.clearInterval(id);
  }, [autoRefresh, fetchTiming, simTicking]);

  // Interactive Watch Party live simulator tick so users can preview live timing anytime
  useEffect(() => {
    if (!simTicking) return;
    const id = window.setInterval(() => {
      setData((prev) => {
        if (!prev) return prev;
        const nextLap =
          prev.session.lap >= prev.session.totalLaps
            ? 1
            : prev.session.lap + 1;
        const nextTower = prev.tower.map((row, idx) => {
          const jitter = ((nextLap * 7 + idx * 13) % 9 - 4) * 0.04;
          const prevInt =
            row.interval === "—"
              ? 0
              : Math.max(0.18, parseFloat(row.interval.replace(/[^\d.]/g, "")) + jitter);
          return {
            ...row,
            tyreAge: row.tyreAge + 1,
            interval: idx === 0 ? "—" : `+${prevInt.toFixed(3)}s`,
            overrideActive: idx > 0 && prevInt < 1.0,
          };
        });
        // Occasionally swap two close cars for drama, then recompute cumulative gapToLeader
        const swapIdx = (nextLap % 8) + 1;
        if (nextTower[swapIdx] && nextTower[swapIdx + 1]) {
          const a = nextTower[swapIdx];
          const b = nextTower[swapIdx + 1];
          nextTower[swapIdx] = b;
          nextTower[swapIdx + 1] = a;
        }
        let cumGap = 0;
        const normalizedTower = nextTower.map((row, idx) => {
          const intVal =
            idx === 0
              ? 0
              : Math.max(
                  0.18,
                  parseFloat(row.interval.replace(/[^\d.]/g, "")) || 0.55
                );
          cumGap = Number((cumGap + intVal).toFixed(3));
          return {
            ...row,
            position: idx + 1,
            interval: idx === 0 ? "—" : `+${intVal.toFixed(3)}s`,
            gapToLeader: idx === 0 ? "LEADER" : `+${cumGap.toFixed(3)}s`,
            overrideActive: idx > 0 && intVal < 1.0,
          };
        });
        return {
          ...prev,
          fetchedAt: new Date().toISOString(),
          session: { ...prev.session, lap: nextLap },
          tower: normalizedTower,
        };
      });
    }, 2500);
    return () => window.clearInterval(id);
  }, [simTicking]);

  const statusMeta = data
    ? TRACK_STATUS_STYLE[data.session.trackStatus]
    : TRACK_STATUS_STYLE.GREEN;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b-2 border-f1-red pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded bg-f1-red px-2 py-0.5 font-mono text-[10px] font-black tracking-wider text-white uppercase">
              <span className="f1-live-dot h-1.5 w-1.5 rounded-full bg-white" />
              SECOND SCREEN · LIVE TIMING
            </span>
            {data ? (
              <span className="rounded-full border border-f1-border bg-f1-bg-alt px-2.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                {data.mode === "openf1"
                  ? "OpenF1 LIVE FEED"
                  : isKo
                    ? "오프시즌 라이브 시뮬레이션 모드"
                    : "OFF-SEASON LIVE DEMO MODE"}
              </span>
            ) : null}
          </div>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-f1-text sm:text-4xl">
            {isKo
              ? "실시간 레이스 타이밍 & 워치 파티"
              : "Live Race Timing & Watch Party"}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-f1-text-secondary">
            {isKo
              ? "TV·OTT 중계를 보면서 함께 켜두는 F1 세컨드 스크린입니다. 22대 실시간 순위·인터벌·타이어 스틴트·섹터 기록·레이스 컨트롤과 실시간 워치 파티 채팅을 한 화면에서 확인하세요."
              : "Your Formula 1 second-screen companion: live 22-car timing tower, tyre stints, sector splits, Race Control flags, and realtime Watch Party paddock chat."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSimTicking((prev) => !prev)}
            className={cn(
              "cursor-pointer rounded-md border px-3 py-1.5 font-display text-xs font-black uppercase transition-colors",
              simTicking
                ? "border-emerald-500 bg-emerald-600 text-white"
                : "border-f1-red/50 bg-f1-red/10 text-f1-red hover:bg-f1-red hover:text-white"
            )}
          >
            {simTicking
              ? isKo
                ? "⏸ 라이브 시뮬 중지"
                : "⏸ Pause Live Sim"
              : isKo
                ? "▶ 라이브 시뮬 체험"
                : "▶ Run Live Sim"}
          </button>
          <button
            type="button"
            onClick={() => setAutoRefresh((prev) => !prev)}
            className="cursor-pointer rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-mono text-xs font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
          >
            {autoRefresh
              ? isKo
                ? "15초 자동갱신 ON"
                : "Auto 15s ON"
              : isKo
                ? "자동갱신 OFF"
                : "Auto OFF"}
          </button>
          <Link
            href={ROUTES.radio}
            className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-display text-xs font-bold text-f1-text hover:border-f1-red hover:text-f1-red"
          >
            {isKo ? "팀 무전 🎧 →" : "Team Radio 🎧 →"}
          </Link>
        </div>
      </div>

      {/* Live Track Status & Weather Strip */}
      {data ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div
            className={cn(
              "flex items-center justify-between rounded-xl px-4 py-3 font-display shadow-sm md:col-span-5",
              statusMeta.bg
            )}
          >
            <div>
              <div className="font-mono text-[10px] font-bold tracking-widest opacity-85 uppercase">
                RACE CONTROL STATUS
              </div>
              <div className="text-sm font-black sm:text-base">
                {isKo ? statusMeta.labelKo : statusMeta.labelEn}
              </div>
            </div>
            <div className="text-right font-mono">
              <div className="text-[10px] font-bold opacity-85">LAP</div>
              <div className="text-xl font-black tabular-nums">
                {data.session.lap} / {data.session.totalLaps}
              </div>
            </div>
          </div>

          <Card
            variant="default"
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:col-span-7"
          >
            <div>
              <div className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                {data.session.country}
              </div>
              <div className="font-display text-sm font-black text-f1-text">
                {data.session.circuit} — {data.session.name}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-bold text-f1-text">
              <span>🌡️ {isKo ? "대기" : "Air"} {data.session.airTempC}°C</span>
              <span>🛣️ {isKo ? "트랙" : "Track"} {data.session.trackTempC}°C</span>
              <span>💧 {isKo ? "강수" : "Rain"} {data.session.rainRiskPct}%</span>
            </div>
          </Card>
        </div>
      ) : null}

      {/* Main Split: Timing Tower (Left 7 cols) + Watch Party Chat (Right 5 cols) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <Card variant="default" className="overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border bg-f1-bg-alt px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-4 w-1.5 rounded-full bg-f1-red" />
                <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                  {isKo ? "실시간 타이밍 타워 (22대)" : "LIVE TIMING TOWER (22 CARS)"}
                </h2>
              </div>
              <div className="inline-flex rounded-md border border-f1-border bg-f1-surface p-0.5 font-mono text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setGapMode("interval")}
                  className={cn(
                    "cursor-pointer rounded px-2 py-1",
                    gapMode === "interval"
                      ? "bg-f1-red text-white"
                      : "text-f1-text-muted"
                  )}
                >
                  INTERVAL
                </button>
                <button
                  type="button"
                  onClick={() => setGapMode("leader")}
                  className={cn(
                    "cursor-pointer rounded px-2 py-1",
                    gapMode === "leader"
                      ? "bg-f1-red text-white"
                      : "text-f1-text-muted"
                  )}
                >
                  GAP LEADER
                </button>
              </div>
            </div>

            {loading || !data ? (
              <p className="p-8 text-center font-mono text-xs text-f1-text-muted">
                {isKo ? "실시간 타이밍 데이터를 불러오는 중..." : "Loading live telemetry..."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[580px] border-collapse text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-f1-border bg-f1-surface text-[10px] font-bold text-f1-text-muted uppercase">
                      <th className="w-10 px-2.5 py-2 text-center">POS</th>
                      <th className="px-2.5 py-2">DRIVER</th>
                      <th className="w-24 px-2.5 py-2 text-right">
                        {gapMode === "interval" ? "INT" : "GAP"}
                      </th>
                      <th className="w-24 px-2.5 py-2 text-right">LAST LAP</th>
                      <th className="w-20 px-2.5 py-2 text-center">TYRE</th>
                      <th className="w-12 px-2 py-2 text-center">PIT</th>
                      <th className="w-20 px-2.5 py-2 text-center">S1·S2·S3</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-f1-border">
                    {data.tower.map((row) => {
                      const tyreMeta = TYRE_BADGE[row.tyre];
                      return (
                        <tr
                          key={row.code}
                          className="transition-colors hover:bg-f1-bg-alt/70"
                        >
                          <td className="px-2.5 py-2 text-center font-black text-f1-text tabular-nums">
                            {row.position}
                          </td>
                          <td className="px-2.5 py-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-4 w-1 shrink-0 rounded-full"
                                style={{ backgroundColor: row.teamColor }}
                              />
                              <span className="font-display font-black text-f1-text">
                                {row.code}
                              </span>
                              <span className="hidden truncate font-sans text-[11px] text-f1-text-secondary sm:inline">
                                {row.name}
                              </span>
                              {row.overrideActive ? (
                                <span className="rounded bg-emerald-500/15 px-1 py-0.5 text-[9px] font-black text-emerald-600 dark:text-emerald-400">
                                  OVR
                                </span>
                              ) : null}
                            </div>
                          </td>
                          <td className="px-2.5 py-2 text-right font-bold text-f1-text tabular-nums">
                            {gapMode === "interval"
                              ? row.interval
                              : row.gapToLeader}
                          </td>
                          <td className="px-2.5 py-2 text-right text-f1-text-secondary tabular-nums">
                            {row.lastLap}
                          </td>
                          <td className="px-2.5 py-2 text-center">
                            <span className="inline-flex items-center gap-1">
                              <span
                                className={cn(
                                  "inline-flex h-5 w-5 items-center justify-center rounded-full border-2 bg-zinc-950 text-[10px] font-black",
                                  tyreMeta.ring,
                                  tyreMeta.text
                                )}
                              >
                                {tyreMeta.code}
                              </span>
                              <span className="text-[10px] text-f1-text-muted">
                                {row.tyreAge}L
                              </span>
                            </span>
                          </td>
                          <td className="px-2 py-2 text-center text-f1-text-muted">
                            {row.pits}
                          </td>
                          <td className="px-2.5 py-2">
                            <div className="flex items-center justify-center gap-1">
                              {row.sectors.map((sec, sIdx) => (
                                <span
                                  key={sIdx}
                                  className={cn(
                                    "h-2 w-4 rounded-xs",
                                    sec === "purple"
                                      ? "bg-purple-500"
                                      : sec === "green"
                                        ? "bg-emerald-500"
                                        : "bg-amber-400"
                                  )}
                                />
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Race Control Feed */}
          {data && data.raceControl.length > 0 ? (
            <Card variant="default" className="p-4">
              <div className="mb-2.5 flex items-center gap-2">
                <span className="h-3.5 w-1.5 rounded-full bg-amber-500" />
                <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
                  {isKo ? "FIA 레이스 컨트롤 메시지" : "FIA RACE CONTROL FEED"}
                </h3>
              </div>
              <div className="space-y-1.5 font-mono text-[11px]">
                {data.raceControl.map((msg, idx) => (
                  <div
                    key={`${msg.time}-${idx}`}
                    className="flex items-start gap-2.5 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2"
                  >
                    <span className="shrink-0 font-black text-f1-red">
                      {msg.time}
                    </span>
                    <span className="text-f1-text">{msg.message}</span>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </div>

        {/* Right: Watch Party Live Chat */}
        <div className="xl:col-span-5">
          <LiveRaceChat
            roomId="watch-party"
            roomTitle={
              isKo ? "실시간 레이스 워치 파티 채팅" : "Live Watch Party Chat"
            }
            roomSubtitle={
              isKo
                ? "중계를 함께 보며 전략·추월·피트스톱을 실시간으로 이야기하세요"
                : "Discuss overtakes, pit strategy & flags live with fans"
            }
            accentColor="#E10600"
            tall
            showLoungeLink
          />
        </div>
      </div>
    </div>
  );
}
