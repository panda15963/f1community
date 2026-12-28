"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import type { Driver } from "@/features/driver/types/driver";
import type { Race } from "@/features/race/types/race";
import type { Team } from "@/features/team/types/team";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

interface ChampionshipSimulatorViewProps {
  drivers: Driver[];
  teams: Team[];
  races: Race[];
}

const RACE_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1] as const;
const SPRINT_POINTS = [8, 7, 6, 5, 4, 3, 2, 1] as const;

// 2026 Sprint GP rounds (Shanghai, Miami, Montreal, Silverstone, Zandvoort, Singapore)
const SPRINT_CIRCUIT_IDS = new Set([
  "shanghai",
  "miami",
  "montreal",
  "silverstone",
  "zandvoort",
  "singapore",
]);

interface RoundSimulation {
  raceOrder: string[]; // Top 10 driver IDs
  sprintOrder: string[]; // Top 8 driver IDs (when sprint)
}

export function ChampionshipSimulatorView({
  drivers,
  teams,
  races,
}: ChampionshipSimulatorViewProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const remainingRaces = useMemo(() => {
    const upcoming = races.filter((r) => r.status !== "completed");
    return upcoming.length > 0 ? upcoming : races.slice(-6);
  }, [races]);

  const [selectedRaceId, setSelectedRaceId] = useState<string>(
    remainingRaces[0]?.id ?? ""
  );
  const [simTab, setSimTab] = useState<"wdc" | "wcc">("wdc");
  const [simulations, setSimulations] = useState<
    Record<string, RoundSimulation>
  >({});

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);
  const driverMap = useMemo(
    () => new Map(drivers.map((d) => [d.id, d])),
    [drivers]
  );

  const selectedRace =
    remainingRaces.find((r) => r.id === selectedRaceId) ?? remainingRaces[0];
  const isSprintWeekend = selectedRace
    ? SPRINT_CIRCUIT_IDS.has(selectedRace.circuitId)
    : false;

  const currentSim: RoundSimulation = (selectedRace &&
    simulations[selectedRace.id]) || {
    raceOrder: Array(10).fill(""),
    sprintOrder: Array(8).fill(""),
  };

  const updateSlot = (
    kind: "raceOrder" | "sprintOrder",
    positionIndex: number,
    driverId: string
  ) => {
    if (!selectedRace) return;
    setSimulations((prev) => {
      const existing = prev[selectedRace.id] ?? {
        raceOrder: Array(10).fill(""),
        sprintOrder: Array(8).fill(""),
      };
      const nextArr = [...existing[kind]];
      // Prevent duplicate driver in the same session by clearing their old slot
      if (driverId) {
        const dupIdx = nextArr.indexOf(driverId);
        if (dupIdx !== -1 && dupIdx !== positionIndex) {
          nextArr[dupIdx] = "";
        }
      }
      nextArr[positionIndex] = driverId;
      return {
        ...prev,
        [selectedRace.id]: {
          ...existing,
          [kind]: nextArr,
        },
      };
    });
  };

  const applyScenario = (preset: "form" | "comeback" | "random" | "reset") => {
    if (preset === "reset") {
      setSimulations({});
      return;
    }

    const sortedByBase = [...drivers].sort((a, b) => b.points - a.points);
    const nextSims: Record<string, RoundSimulation> = {};

    for (const race of remainingRaces) {
      let topPool: Driver[];
      if (preset === "form") {
        topPool = sortedByBase.slice(0, 10);
      } else if (preset === "comeback") {
        // 2nd & 3rd place sweep ahead of current leader
        topPool = [
          sortedByBase[1],
          sortedByBase[2],
          sortedByBase[3],
          sortedByBase[4],
          sortedByBase[0],
          ...sortedByBase.slice(5, 10),
        ].filter(Boolean);
      } else {
        const shuffled = [...sortedByBase.slice(0, 14)].sort(
          () => Math.random() - 0.5
        );
        topPool = shuffled.slice(0, 10);
      }

      nextSims[race.id] = {
        raceOrder: topPool.map((d) => d.id),
        sprintOrder: SPRINT_CIRCUIT_IDS.has(race.circuitId)
          ? topPool.slice(0, 8).map((d) => d.id)
          : Array(8).fill(""),
      };
    }

    setSimulations(nextSims);
  };

  // Compute simulated totals & mathematical remaining points
  const {
    simulatedDrivers,
    simulatedTeams,
    unsimulatedMaxPoints,
    simulatedRoundCount,
  } = useMemo(() => {
    const driverBonus = new Map<string, number>();
    const teamBonus = new Map<string, number>();
    let unsimMax = 0;
    let simRounds = 0;

    for (const race of remainingRaces) {
      const sim = simulations[race.id];
      const hasRacePicks = Boolean(sim?.raceOrder.some(Boolean));
      const hasSprint = SPRINT_CIRCUIT_IDS.has(race.circuitId);
      const hasSprintPicks = Boolean(sim?.sprintOrder.some(Boolean));

      if (hasRacePicks) {
        simRounds += 1;
        sim.raceOrder.forEach((dId, idx) => {
          if (!dId) return;
          const pts = RACE_POINTS[idx] ?? 0;
          driverBonus.set(dId, (driverBonus.get(dId) ?? 0) + pts);
          const drv = driverMap.get(dId);
          if (drv) {
            teamBonus.set(drv.teamId, (teamBonus.get(drv.teamId) ?? 0) + pts);
          }
        });
      } else {
        unsimMax += 25;
      }

      if (hasSprint) {
        if (hasSprintPicks) {
          sim.sprintOrder.forEach((dId, idx) => {
            if (!dId) return;
            const pts = SPRINT_POINTS[idx] ?? 0;
            driverBonus.set(dId, (driverBonus.get(dId) ?? 0) + pts);
            const drv = driverMap.get(dId);
            if (drv) {
              teamBonus.set(drv.teamId, (teamBonus.get(drv.teamId) ?? 0) + pts);
            }
          });
        } else {
          unsimMax += 8;
        }
      }
    }

    const baseDriverOrder = new Map(
      [...drivers]
        .sort((a, b) => b.points - a.points)
        .map((d, idx) => [d.id, idx])
    );

    const simDrivers = drivers
      .map((d) => {
        const added = driverBonus.get(d.id) ?? 0;
        return {
          ...d,
          addedPoints: added,
          totalPoints: d.points + added,
          baseRank: baseDriverOrder.get(d.id) ?? 0,
        };
      })
      .sort((a, b) => b.totalPoints - a.totalPoints || b.points - a.points);

    const baseTeamOrder = new Map(
      [...teams]
        .sort((a, b) => b.points - a.points)
        .map((t, idx) => [t.id, idx])
    );

    const simTeams = teams
      .map((t) => {
        const added = teamBonus.get(t.id) ?? 0;
        return {
          ...t,
          addedPoints: added,
          totalPoints: t.points + added,
          baseRank: baseTeamOrder.get(t.id) ?? 0,
        };
      })
      .sort((a, b) => b.totalPoints - a.totalPoints || b.points - a.points);

    return {
      simulatedDrivers: simDrivers,
      simulatedTeams: simTeams,
      unsimulatedMaxPoints: unsimMax,
      simulatedRoundCount: simRounds,
    };
  }, [drivers, teams, remainingRaces, simulations, driverMap]);

  const wdcLeaderPts = simulatedDrivers[0]?.totalPoints ?? 0;
  const wdcSecondPts = simulatedDrivers[1]?.totalPoints ?? 0;
  const wccLeaderPts = simulatedTeams[0]?.totalPoints ?? 0;
  const wccSecondPts = simulatedTeams[1]?.totalPoints ?? 0;
  const wccMaxPerRemaining =
    remainingRaces.reduce((acc, r) => {
      const sim = simulations[r.id];
      const raceUnsim = !sim?.raceOrder.some(Boolean);
      const sprintUnsim =
        SPRINT_CIRCUIT_IDS.has(r.circuitId) && !sim?.sprintOrder.some(Boolean);
      return acc + (raceUnsim ? 43 : 0) + (sprintUnsim ? 15 : 0);
    }, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="CHAMPIONSHIP CALCULATOR"
        title={isKo ? "2026 챔피언십 경우의 수 시뮬레이터" : "2026 Championship Simulator"}
        description={
          isKo
            ? "남은 그랑프리 순위(P1~P10 및 스프린트)를 직접 입력해 드라이버·컨스트럭터 월드 챔피언 우승 시나리오를 계산해 보세요."
            : "Simulate remaining 2026 Grand Prix & Sprint results to calculate WDC & WCC title permutations in real time."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => applyScenario("form")}
              className="uppercase"
            >
              {isKo ? "현재 폼 유지" : "Current Form"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => applyScenario("comeback")}
              className="uppercase"
            >
              {isKo ? "역전 시나리오" : "Title Comeback"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => applyScenario("random")}
              className="uppercase"
            >
              {isKo ? "랜덤 시뮬" : "Randomize"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => applyScenario("reset")}
              className="text-f1-red uppercase"
            >
              {isKo ? "초기화" : "Reset"}
            </Button>
            <Link
              href={`${ROUTES.community}?compose=1&category=race&title=${encodeURIComponent(
                isKo
                  ? `[2026 시뮬레이터] 예상 WDC 1위: ${simulatedDrivers[0]?.name ?? ""} (${wdcLeaderPts} pts)`
                  : `[2026 Simulator] Projected WDC: ${simulatedDrivers[0]?.name ?? ""} (${wdcLeaderPts} pts)`
              )}&content=${encodeURIComponent(
                isKo
                  ? `🧮 2026 챔피언십 시뮬레이션 결과 (${simulatedRoundCount}/${remainingRaces.length} 라운드 반영)\n\n• WDC 1위: ${simulatedDrivers[0]?.name ?? ""} (${wdcLeaderPts} pts)\n• WDC 2위: ${simulatedDrivers[1]?.name ?? ""} (${wdcSecondPts} pts, 격차 ${wdcLeaderPts - wdcSecondPts}점)\n• WCC 1위: ${simulatedTeams[0]?.name ?? ""} (${wccLeaderPts} pts)\n\n/simulator 에서 직접 경우의 수를 계산해 보세요!`
                  : `🧮 2026 Championship Simulation (${simulatedRoundCount}/${remainingRaces.length} rounds)\n• WDC P1: ${simulatedDrivers[0]?.name ?? ""} (${wdcLeaderPts} pts)\n• WCC P1: ${simulatedTeams[0]?.name ?? ""} (${wccLeaderPts} pts)`
              )}`}
            >
              <Button variant="primary" size="sm" className="uppercase">
                {isKo ? "결과 공유 →" : "Share →"}
              </Button>
            </Link>
          </div>
        }
      />

      {/* Summary Banner */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card variant="bracket" className="p-4">
          <p className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "시뮬레이션 라운드" : "Simulated Rounds"}
          </p>
          <p className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
            {simulatedRoundCount} / {remainingRaces.length}
          </p>
        </Card>
        <Card variant="bracket" className="p-4">
          <p className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "미입력 잔여 최대 (WDC)" : "Max Remaining (WDC)"}
          </p>
          <p className="mt-1 font-mono text-2xl font-black text-f1-red tabular-nums">
            +{unsimulatedMaxPoints} pts
          </p>
        </Card>
        <Card variant="bracket" className="p-4">
          <p className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "가상 WDC 1위" : "Projected WDC Leader"}
          </p>
          <p className="mt-1 truncate font-display text-lg font-black text-f1-text">
            {simulatedDrivers[0]?.name ?? "-"}
          </p>
        </Card>
        <Card variant="bracket" className="p-4">
          <p className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "1·2위 포인트 격차" : "P1–P2 Gap"}
          </p>
          <p className="mt-1 font-mono text-2xl font-black text-emerald-600 tabular-nums dark:text-emerald-400">
            {wdcLeaderPts - wdcSecondPts} pts
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Round Picker + P1..P10 Result Editor */}
        <Card variant="default" className="space-y-4 p-5 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border pb-3">
            <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo ? "라운드 결과 입력" : "Round Result Builder"}
            </h2>
            {isSprintWeekend ? (
              <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:text-amber-300">
                SPRINT WEEKEND (+8)
              </span>
            ) : null}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {remainingRaces.map((r) => {
              const active = selectedRace?.id === r.id;
              const filled = Boolean(simulations[r.id]?.raceOrder.some(Boolean));
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRaceId(r.id)}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-md border px-2.5 py-1.5 text-left font-mono text-[11px] font-bold transition-colors",
                    active
                      ? "border-f1-red bg-f1-red text-white"
                      : filled
                        ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red"
                  )}
                >
                  R{String(r.round).padStart(2, "0")}
                  {filled ? " ✓" : ""}
                </button>
              );
            })}
          </div>

          {selectedRace ? (
            <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-xs">
              <div className="font-display text-sm font-black text-f1-text">
                R{String(selectedRace.round).padStart(2, "0")} · {selectedRace.name}
              </div>
              <div className="mt-0.5 text-[11px] text-f1-text-muted">
                {selectedRace.circuitName} · {selectedRace.country}
              </div>
            </div>
          ) : null}

          {/* Grand Prix Top 10 */}
          <div className="space-y-2">
            <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              {isKo ? "결승 레이스 TOP 10 (25 ~ 1 PTS)" : "GRAND PRIX TOP 10 (25–1 PTS)"}
            </div>
            {RACE_POINTS.map((pts, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs">
                <span
                  className={cn(
                    "w-9 shrink-0 rounded py-1 text-center font-mono text-[11px] font-black",
                    idx === 0
                      ? "bg-amber-400 text-black"
                      : idx === 1
                        ? "bg-zinc-300 text-black"
                        : idx === 2
                          ? "bg-amber-700 text-white"
                          : "bg-f1-bg-alt text-f1-text-secondary"
                  )}
                >
                  P{idx + 1}
                </span>
                <select
                  aria-label={`P${idx + 1} driver`}
                  value={currentSim.raceOrder[idx] ?? ""}
                  onChange={(e) => updateSlot("raceOrder", idx, e.target.value)}
                  className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 text-xs text-f1-text focus:border-f1-red focus:outline-none"
                >
                  <option value="">
                    {isKo ? "드라이버 선택..." : "Select driver..."}
                  </option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      #{d.number} {d.name} ({d.teamName})
                    </option>
                  ))}
                </select>
                <span className="w-11 shrink-0 text-right font-mono text-[11px] font-bold text-f1-red tabular-nums">
                  +{pts}
                </span>
              </div>
            ))}
          </div>

          {/* Sprint Top 8 (if sprint weekend) */}
          {isSprintWeekend ? (
            <div className="space-y-2 border-t border-f1-border pt-4">
              <div className="font-mono text-[10px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                {isKo ? "스프린트 TOP 8 (8 ~ 1 PTS)" : "SPRINT TOP 8 (8–1 PTS)"}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SPRINT_POINTS.map((pts, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-xs">
                    <span className="w-7 shrink-0 rounded bg-amber-500/15 py-1 text-center font-mono text-[10px] font-bold text-amber-700 dark:text-amber-300">
                      S{idx + 1}
                    </span>
                    <select
                      aria-label={`Sprint P${idx + 1} driver`}
                      value={currentSim.sprintOrder[idx] ?? ""}
                      onChange={(e) =>
                        updateSlot("sprintOrder", idx, e.target.value)
                      }
                      className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-2 py-1 text-[11px] text-f1-text"
                    >
                      <option value="">-</option>
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.code} · {d.name}
                        </option>
                      ))}
                    </select>
                    <span className="w-6 shrink-0 text-right font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                      +{pts}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </Card>

        {/* Right: Live Projected Championship Standings */}
        <Card variant="default" className="overflow-hidden p-0 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border px-4 py-3 sm:px-5">
            <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo ? "실시간 예상 순위 & 우승 가능성" : "Projected Standings & Title Odds"}
            </h2>
            <div className="inline-flex rounded-md border border-f1-border bg-f1-bg-alt p-0.5 font-mono text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setSimTab("wdc")}
                className={cn(
                  "cursor-pointer rounded px-2.5 py-1 uppercase transition-colors",
                  simTab === "wdc"
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                WDC ({isKo ? "드라이버" : "Drivers"})
              </button>
              <button
                type="button"
                onClick={() => setSimTab("wcc")}
                className={cn(
                  "cursor-pointer rounded px-2.5 py-1 uppercase transition-colors",
                  simTab === "wcc"
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                WCC ({isKo ? "팀" : "Teams"})
              </button>
            </div>
          </div>

          <div className="max-h-[680px] divide-y divide-f1-border overflow-y-auto">
            {simTab === "wdc"
              ? simulatedDrivers.map((d, idx) => {
                  const rankDelta = d.baseRank - idx;
                  const gap = wdcLeaderPts - d.totalPoints;
                  const clinched =
                    idx === 0 &&
                    wdcLeaderPts > wdcSecondPts + unsimulatedMaxPoints;
                  const eliminated =
                    idx > 0 && d.totalPoints + unsimulatedMaxPoints < wdcLeaderPts;
                  const color = teamMap.get(d.teamId)?.colorHex ?? "#E10600";

                  return (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-xs sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-6 shrink-0 font-mono text-sm font-black text-f1-text tabular-nums">
                          {idx + 1}
                        </span>
                        <span
                          className="h-7 w-1 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate font-display text-sm font-bold text-f1-text">
                              {d.name}
                            </span>
                            {rankDelta !== 0 ? (
                              <span
                                className={cn(
                                  "font-mono text-[10px] font-bold",
                                  rankDelta > 0
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-f1-red"
                                )}
                              >
                                {rankDelta > 0 ? `▲${rankDelta}` : `▼${Math.abs(rankDelta)}`}
                              </span>
                            ) : null}
                            {clinched ? (
                              <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[9px] font-black text-black uppercase">
                                {isKo ? "우승 확정" : "CHAMPION"}
                              </span>
                            ) : eliminated ? (
                              <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[9px] font-bold text-f1-text-muted uppercase">
                                {isKo ? "탈락" : "OUT"}
                              </span>
                            ) : (
                              <span className="rounded bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-700 uppercase dark:text-emerald-300">
                                {isKo ? "경쟁 중" : "ALIVE"}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-f1-text-muted">
                            {d.teamName}
                            {gap > 0 ? ` · -${gap} pts` : " · LEADER"}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-right font-mono tabular-nums">
                        <div className="text-sm font-black text-f1-text">
                          {d.totalPoints} pts
                        </div>
                        {d.addedPoints > 0 ? (
                          <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            +{d.addedPoints} sim
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              : simulatedTeams.map((tm, idx) => {
                  const rankDelta = tm.baseRank - idx;
                  const gap = wccLeaderPts - tm.totalPoints;
                  const clinched =
                    idx === 0 &&
                    wccLeaderPts > wccSecondPts + wccMaxPerRemaining;
                  const eliminated =
                    idx > 0 && tm.totalPoints + wccMaxPerRemaining < wccLeaderPts;

                  return (
                    <div
                      key={tm.id}
                      className="flex items-center justify-between gap-3 px-4 py-3.5 text-xs sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-6 shrink-0 font-mono text-sm font-black text-f1-text tabular-nums">
                          {idx + 1}
                        </span>
                        <span
                          className="h-7 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: tm.colorHex }}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate font-display text-sm font-bold text-f1-text">
                              {tm.name}
                            </span>
                            {rankDelta !== 0 ? (
                              <span
                                className={cn(
                                  "font-mono text-[10px] font-bold",
                                  rankDelta > 0
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-f1-red"
                                )}
                              >
                                {rankDelta > 0 ? `▲${rankDelta}` : `▼${Math.abs(rankDelta)}`}
                              </span>
                            ) : null}
                            {clinched ? (
                              <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[9px] font-black text-black uppercase">
                                {isKo ? "WCC 확정" : "CHAMPION"}
                              </span>
                            ) : eliminated ? (
                              <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[9px] font-bold text-f1-text-muted uppercase">
                                {isKo ? "탈락" : "OUT"}
                              </span>
                            ) : (
                              <span className="rounded bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-700 uppercase dark:text-emerald-300">
                                {isKo ? "경쟁 중" : "ALIVE"}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-f1-text-muted">
                            {tm.powerUnit}
                            {gap > 0 ? ` · -${gap} pts` : " · LEADER"}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-right font-mono tabular-nums">
                        <div className="text-sm font-black text-f1-text">
                          {tm.totalPoints} pts
                        </div>
                        {tm.addedPoints > 0 ? (
                          <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            +{tm.addedPoints} sim
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
          </div>
        </Card>
      </div>
    </div>
  );
}
