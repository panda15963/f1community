"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  FANTASY_BUDGET_CAP_M,
  FANTASY_DRIVER_PRICES,
  FANTASY_MAX_DRIVERS,
  FANTASY_MAX_TEAMS,
  FANTASY_TEAM_PRICES,
  SEED_FANTASY_LEAGUE,
} from "@/features/fantasy/data/fantasyPricingData";
import { ROUTES } from "@/lib/constants/routes";
import { SEED_DRIVERS, SEED_TEAMS, TEAM_COLOR_MAP } from "@/lib/data/f1SeedData";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

type FantasyChip = "none" | "mega3x" | "wildcard" | "limitless";

interface SavedFantasyState {
  teamName: string;
  driverIds: string[];
  teamIds: string[];
  turboDriverId: string | null;
  chip: FantasyChip;
  transfersUsed: number;
  simulatedScore: number | null;
}

const STORAGE_KEY = "f1community-fantasy-roster-v1";

const VALID_DRIVER_IDS = new Set(SEED_DRIVERS.map((d) => d.id));
const VALID_TEAM_IDS = new Set(SEED_TEAMS.map((t) => t.id));

const DEFAULT_ROSTER: SavedFantasyState = {
  teamName: "My Paddock Racing",
  // Total = 28.5 + 9.5 + 9.0 + 7.0 + 6.0 + 26.5 + 13.0 = $99.5M / $100.0M
  driverIds: ["norris", "bearman", "hadjar", "bortoleto", "lindblad"],
  teamIds: ["mclaren", "williams"],
  turboDriverId: "norris",
  chip: "none",
  transfersUsed: 0,
  simulatedScore: null,
};

export function F1FantasyView() {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const { user } = useAuth();

  const [state, setState] = useState<SavedFantasyState>(DEFAULT_ROSTER);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [marketTab, setMarketTab] = useState<"drivers" | "teams">("drivers");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SavedFantasyState>;
          const safeDrivers = Array.isArray(parsed.driverIds)
            ? parsed.driverIds.filter((id) => VALID_DRIVER_IDS.has(id))
            : [];
          const safeTeams = Array.isArray(parsed.teamIds)
            ? parsed.teamIds.filter((id) => VALID_TEAM_IDS.has(id))
            : [];
          if (safeDrivers.length > 0 && safeTeams.length > 0) {
            setState((prev) => ({
              ...prev,
              ...parsed,
              driverIds: safeDrivers,
              teamIds: safeTeams,
              turboDriverId:
                parsed.turboDriverId && safeDrivers.includes(parsed.turboDriverId)
                  ? parsed.turboDriverId
                  : safeDrivers[0],
            }));
          }
        }
      } catch {
        // ignore
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const spentM = useMemo(() => {
    const dSum = state.driverIds.reduce(
      (sum, id) => sum + (FANTASY_DRIVER_PRICES[id]?.priceM ?? 8),
      0
    );
    const tSum = state.teamIds.reduce(
      (sum, id) => sum + (FANTASY_TEAM_PRICES[id]?.priceM ?? 10),
      0
    );
    return Number((dSum + tSum).toFixed(1));
  }, [state.driverIds, state.teamIds]);

  const remainingM = Number((FANTASY_BUDGET_CAP_M - spentM).toFixed(1));
  const overBudget = state.chip !== "limitless" && remainingM < 0;
  const isComplete =
    state.driverIds.length === FANTASY_MAX_DRIVERS &&
    state.teamIds.length === FANTASY_MAX_TEAMS &&
    !overBudget;

  const projectedRoundPts = useMemo(() => {
    const dPts = state.driverIds.reduce((sum, id) => {
      const base = FANTASY_DRIVER_PRICES[id]?.avgPts ?? 10;
      const mult =
        id === state.turboDriverId
          ? state.chip === "mega3x"
            ? 3
            : 2
          : 1;
      return sum + base * mult;
    }, 0);
    const tPts = state.teamIds.reduce(
      (sum, id) => sum + (FANTASY_TEAM_PRICES[id]?.avgPts ?? 15),
      0
    );
    return dPts + tPts;
  }, [state.chip, state.driverIds, state.teamIds, state.turboDriverId]);

  const toggleDriver = (driverId: string) => {
    setSavedNotice(null);
    setState((prev) => {
      if (prev.driverIds.includes(driverId)) {
        const nextDrivers = prev.driverIds.filter((id) => id !== driverId);
        return {
          ...prev,
          driverIds: nextDrivers,
          turboDriverId:
            prev.turboDriverId === driverId
              ? (nextDrivers[0] ?? null)
              : prev.turboDriverId,
          transfersUsed: prev.transfersUsed + 1,
        };
      }
      if (prev.driverIds.length >= FANTASY_MAX_DRIVERS) return prev;
      const nextDrivers = [...prev.driverIds, driverId];
      return {
        ...prev,
        driverIds: nextDrivers,
        turboDriverId: prev.turboDriverId ?? driverId,
      };
    });
  };

  const toggleTeam = (teamId: string) => {
    setSavedNotice(null);
    setState((prev) => {
      if (prev.teamIds.includes(teamId)) {
        return {
          ...prev,
          teamIds: prev.teamIds.filter((id) => id !== teamId),
          transfersUsed: prev.transfersUsed + 1,
        };
      }
      if (prev.teamIds.length >= FANTASY_MAX_TEAMS) return prev;
      return {
        ...prev,
        teamIds: [...prev.teamIds, teamId],
      };
    });
  };

  const handleSave = () => {
    if (!isComplete) {
      setSavedNotice(
        isKo
          ? "드라이버 5명 + 컨스트럭터 2팀을 $100.0M 예산 이내로 선택해 주세요."
          : "Select 5 drivers + 2 constructors within the $100.0M cap."
      );
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    setSavedNotice(
      isKo
        ? `✅ "${state.teamName}" 판타지 로스터가 저장되었습니다! (예상 라운드 점수 ${projectedRoundPts} pts)`
        : `✅ Saved "${state.teamName}"! (Projected ${projectedRoundPts} pts/round)`
    );
  };

  const handleSimulateRound = () => {
    if (!isComplete) return;
    const variance = Math.round((Math.random() - 0.35) * 44);
    const score = Math.max(85, projectedRoundPts + variance);
    const next = { ...state, simulatedScore: score };
    setState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAutoPick = () => {
    // Total = 28.0 + 16.5 + 7.5 + 7.0 + 6.5 + 25.0 + 9.5 = $100.0M / $100.0M
    setState((prev) => ({
      ...prev,
      driverIds: ["verstappen", "antonelli", "colapinto", "perez", "bottas"],
      teamIds: ["ferrari", "audi"],
      turboDriverId: "verstappen",
      chip: "none",
    }));
    setSavedNotice(
      isKo
        ? "⚡ 가성비 추천 조합($100.0M 딱 맞춤)으로 자동 구성했습니다."
        : "⚡ Auto-filled high-value lineup ($100.0M exact)."
    );
  };

  const shareHref = useMemo(() => {
    const driverNames = state.driverIds
      .map((id) => {
        const d = SEED_DRIVERS.find((x) => x.id === id);
        if (!d) return id;
        return id === state.turboDriverId ? `★${d.code}(2x)` : d.code;
      })
      .join(" · ");
    const teamNames = state.teamIds
      .map((id) => SEED_TEAMS.find((x) => x.id === id)?.name ?? id)
      .join(" + ");
    const title = isKo
      ? `[F1 판타지] ${state.teamName} 라인업 공유 (${projectedRoundPts} pts 예상)`
      : `[F1 Fantasy] ${state.teamName} Lineup (${projectedRoundPts} pts proj.)`;
    const content = isKo
      ? `🏆 내 2026 F1 판타지 로스터 ($${spentM.toFixed(1)}M / $100.0M)\n\n• 드라이버 5인: ${driverNames}\n• 컨스트럭터 2팀: ${teamNames}\n• 예상 라운드 점수: ${projectedRoundPts} pts${state.simulatedScore ? `\n• 시뮬레이션 기록: ${state.simulatedScore} pts` : ""}\n\n여러분 조합은 어떤가요? /fantasy 에서 같이 겨뤄보세요!`
      : `🏆 My 2026 F1 Fantasy Lineup ($${spentM.toFixed(1)}M / $100.0M)\n\n• Drivers: ${driverNames}\n• Constructors: ${teamNames}\n• Projected: ${projectedRoundPts} pts/round\n\nBuild yours at /fantasy!`;
    return `${ROUTES.community}?compose=1&category=race&title=${encodeURIComponent(title)}&content=${encodeURIComponent(content)}`;
  }, [isKo, projectedRoundPts, spentM, state.driverIds, state.simulatedScore, state.teamIds, state.teamName, state.turboDriverId]);

  const leagueWithMe = useMemo(() => {
    const myEntry = {
      id: "fl-me",
      managerName: user?.nickname ?? (isKo ? "나 (내 팀)" : "Me (My Team)"),
      teamTitle: state.teamName || "My Paddock Racing",
      favoriteTeamId: state.teamIds[0] ?? "mclaren",
      totalPoints: 2100 + (state.simulatedScore ?? projectedRoundPts),
      lastRoundPts: state.simulatedScore ?? projectedRoundPts,
    };
    return [...SEED_FANTASY_LEAGUE, myEntry].sort(
      (a, b) => b.totalPoints - a.totalPoints
    );
  }, [isKo, projectedRoundPts, state.simulatedScore, state.teamIds, state.teamName, user?.nickname]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b-2 border-f1-red pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="font-display text-xs font-bold tracking-[0.16em] text-f1-red uppercase">
            {isKo ? "2026 F1 판타지 리그 · $100M 샐러리 캡" : "2026 F1 FANTASY LEAGUE · $100M CAP"}
          </span>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-f1-text sm:text-4xl">
            {isKo ? "F1 판타지 팀 빌더" : "F1 Fantasy Team Builder"}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-f1-text-secondary">
            {isKo
              ? "$100.0M 예산 안에서 드라이버 5명과 컨스트럭터 2팀을 조합하고, 2배 포인트 터보 드라이버와 칩 부스터로 커뮤니티 판타지 리그 1위에 도전하세요."
              : "Build your 5-driver, 2-constructor roster under the $100.0M cost cap, assign a 2x Turbo Driver, and climb the community leaderboard."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleAutoPick}>
            {isKo ? "⚡ 추천 가성비 자동완성" : "⚡ Auto-Fill Value"}
          </Button>
          <Link href={shareHref}>
            <Button variant="primary" size="sm">
              {isKo ? "커뮤니티에 라인업 공유 →" : "Share to Community →"}
            </Button>
          </Link>
        </div>
      </div>

      {/* Budget & Lineup Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card
          variant="default"
          className={cn(
            "p-4",
            overBudget ? "border-2 border-f1-red bg-f1-red/10" : ""
          )}
        >
          <div className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "잔여 예산 (Cap $100M)" : "Remaining Budget"}
          </div>
          <div
            className={cn(
              "mt-1 font-mono text-2xl font-black tabular-nums",
              overBudget ? "text-f1-red" : "text-emerald-600 dark:text-emerald-400"
            )}
          >
            {state.chip === "limitless" ? "∞" : `$${remainingM.toFixed(1)}M`}
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-f1-text-secondary">
            {isKo ? `사용: $${spentM.toFixed(1)}M` : `Spent: $${spentM.toFixed(1)}M`}
          </div>
        </Card>

        <Card variant="default" className="p-4">
          <div className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "로스터 구성" : "Roster Slots"}
          </div>
          <div className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
            {state.driverIds.length}/5 · {state.teamIds.length}/2
          </div>
          <div className="mt-0.5 text-[11px] text-f1-text-secondary">
            {isKo ? "드라이버 5 + 팀 2" : "5 Drivers + 2 Teams"}
          </div>
        </Card>

        <Card variant="default" className="p-4">
          <div className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "라운드 예상 점수" : "Projected Score"}
          </div>
          <div className="mt-1 font-mono text-2xl font-black text-f1-red tabular-nums">
            {projectedRoundPts} pts
          </div>
          <div className="mt-0.5 text-[11px] text-f1-text-secondary">
            {state.simulatedScore
              ? isKo
                ? `최근 시뮬: ${state.simulatedScore} pts`
                : `Last Sim: ${state.simulatedScore} pts`
              : isKo
                ? "2x 터보 반영"
                : "Incl. 2x Turbo"}
          </div>
        </Card>

        <Card variant="default" className="p-4">
          <div className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "무료 이적 (주간 2회)" : "Free Transfers"}
          </div>
          <div className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
            {state.chip === "wildcard"
              ? "∞"
              : `${Math.max(0, 2 - state.transfersUsed)} / 2`}
          </div>
          <div className="mt-0.5 text-[11px] text-f1-text-secondary">
            {isKo ? "초과 시 이적당 -10 pts" : "-10 pts per extra"}
          </div>
        </Card>
      </div>

      {/* Main Layout: Left My Roster + Chips (5 cols) | Right Market Picker (7 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Card variant="red" className="space-y-4 p-5">
            <div>
              <label
                htmlFor="fantasy-team-name"
                className="font-mono text-[10px] font-bold text-f1-text-muted uppercase"
              >
                {isKo ? "내 판타지 팀 이름" : "My Fantasy Team Name"}
              </label>
              <input
                id="fantasy-team-name"
                type="text"
                value={state.teamName}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, teamName: e.target.value }))
                }
                maxLength={32}
                className="mt-1 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 font-display text-sm font-black text-f1-text focus:border-f1-red focus:outline-none"
              />
            </div>

            {/* Selected Drivers */}
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-bold">
                <span className="font-display text-f1-text uppercase">
                  {isKo ? "선발 드라이버 (5명 · ★ 클릭 시 2배 터보)" : "Selected Drivers (Tap ★ for 2x Turbo)"}
                </span>
              </div>
              <div className="space-y-1.5">
                {state.driverIds.map((id) => {
                  const d = SEED_DRIVERS.find((x) => x.id === id);
                  const price = FANTASY_DRIVER_PRICES[id];
                  if (!d || !price) return null;
                  const isTurbo = state.turboDriverId === id;
                  return (
                    <div
                      key={id}
                      className={cn(
                        "flex items-center justify-between rounded-lg border px-3 py-2 text-xs",
                        isTurbo
                          ? "border-f1-red bg-f1-red/10"
                          : "border-f1-border bg-f1-bg-alt"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-5 w-1 rounded-full"
                          style={{
                            backgroundColor: TEAM_COLOR_MAP[d.teamId] ?? "#E10600",
                          }}
                        />
                        <span className="font-display font-black text-f1-text">
                          {d.name}
                        </span>
                        <span className="font-mono text-[10px] text-f1-text-muted">
                          ${price.priceM.toFixed(1)}M
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({ ...prev, turboDriverId: id }))
                          }
                          className={cn(
                            "cursor-pointer rounded px-2 py-0.5 font-mono text-[10px] font-black",
                            isTurbo
                              ? "bg-f1-red text-white"
                              : "bg-f1-surface text-f1-text-muted hover:text-f1-red"
                          )}
                        >
                          {isTurbo
                            ? state.chip === "mega3x"
                              ? "★ 3x"
                              : "★ 2x"
                            : "2x"}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleDriver(id)}
                          className="cursor-pointer rounded px-1.5 py-0.5 text-f1-text-muted hover:text-f1-red"
                          aria-label="Remove driver"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Constructors */}
            <div>
              <div className="mb-2 font-display text-xs font-bold text-f1-text uppercase">
                {isKo ? "선발 컨스트럭터 (2팀)" : "Selected Constructors (2)"}
              </div>
              <div className="space-y-1.5">
                {state.teamIds.map((id) => {
                  const team = SEED_TEAMS.find((x) => x.id === id);
                  const price = FANTASY_TEAM_PRICES[id];
                  if (!team || !price) return null;
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-5 w-1 rounded-full"
                          style={{ backgroundColor: team.colorHex }}
                        />
                        <span className="font-display font-black text-f1-text">
                          {team.name}
                        </span>
                        <span className="font-mono text-[10px] text-f1-text-muted">
                          ${price.priceM.toFixed(1)}M
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleTeam(id)}
                        className="cursor-pointer rounded px-1.5 py-0.5 text-f1-text-muted hover:text-f1-red"
                        aria-label="Remove team"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chips */}
            <div>
              <div className="mb-1.5 font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                {isKo ? "전략 칩 부스터 (라운드당 1개)" : "Strategy Chip Booster"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: "none", ko: "기본 (2x)", en: "Standard (2x)" },
                    { id: "mega3x", ko: "🔥 3x 메가 부스트", en: "🔥 3x Mega Boost" },
                    { id: "wildcard", ko: "🃏 와일드카드", en: "🃏 Wildcard" },
                    { id: "limitless", ko: "💎 예산 무제한", en: "💎 Limitless" },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setState((prev) => ({ ...prev, chip: c.id }))
                    }
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1.5 font-display text-[11px] font-bold transition-colors",
                      state.chip === c.id
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                    )}
                  >
                    {isKo ? c.ko : c.en}
                  </button>
                ))}
              </div>
            </div>

            {savedNotice ? (
              <p className="rounded-md border border-f1-red/35 bg-f1-red/10 px-3 py-2 text-xs font-bold text-f1-text">
                {savedNotice}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                className="flex-1 uppercase"
                onClick={handleSave}
                disabled={!isComplete}
              >
                {isKo ? "내 팀 저장하기" : "Save Fantasy Team"}
              </Button>
              <Button
                variant="secondary"
                className="uppercase"
                onClick={handleSimulateRound}
                disabled={!isComplete}
              >
                {isKo ? "라운드 시뮬" : "Sim Round"}
              </Button>
            </div>
          </Card>

          {/* Community Fantasy Leaderboard */}
          <Card variant="default" className="overflow-hidden p-0">
            <div className="border-b border-f1-border bg-f1-bg-alt px-4 py-3">
              <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                {isKo ? "🏆 커뮤니티 판타지 리그 순위" : "🏆 Community Fantasy League"}
              </h2>
            </div>
            <div className="divide-y divide-f1-border text-xs">
              {leagueWithMe.map((entry, idx) => {
                const isMe = entry.id === "fl-me";
                return (
                  <div
                    key={entry.id}
                    className={cn(
                      "flex items-center justify-between px-4 py-2.5",
                      isMe ? "bg-f1-red/10 font-bold" : ""
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 font-mono font-black text-f1-red">
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="font-display font-black text-f1-text">
                          {entry.teamTitle}
                        </div>
                        <div className="text-[11px] text-f1-text-muted">
                          {entry.managerName}
                        </div>
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="font-black text-f1-text">
                        {entry.totalPoints.toLocaleString("en-US")} pts
                      </div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                        +{entry.lastRoundPts} R
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right: Driver & Constructor Transfer Market */}
        <div className="lg:col-span-7">
          <Card variant="default" className="overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border bg-f1-bg-alt px-4 py-3">
              <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                {isKo ? "2026 선수 · 팀 영입 마켓" : "2026 Transfer Market"}
              </h2>
              <div className="inline-flex rounded-md border border-f1-border bg-f1-surface p-0.5 font-display text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setMarketTab("drivers")}
                  className={cn(
                    "cursor-pointer rounded px-3 py-1",
                    marketTab === "drivers"
                      ? "bg-f1-red text-white"
                      : "text-f1-text-secondary"
                  )}
                >
                  {isKo ? "드라이버 (22)" : "Drivers (22)"}
                </button>
                <button
                  type="button"
                  onClick={() => setMarketTab("teams")}
                  className={cn(
                    "cursor-pointer rounded px-3 py-1",
                    marketTab === "teams"
                      ? "bg-f1-red text-white"
                      : "text-f1-text-secondary"
                  )}
                >
                  {isKo ? "컨스트럭터 (11)" : "Constructors (11)"}
                </button>
              </div>
            </div>

            {marketTab === "drivers" ? (
              <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-2">
                {SEED_DRIVERS.map((d) => {
                  const p = FANTASY_DRIVER_PRICES[d.id] ?? {
                    priceM: 8.0,
                    avgPts: 8,
                    formTrend: "steady" as const,
                  };
                  const selected = state.driverIds.includes(d.id);
                  const disabled =
                    !selected && state.driverIds.length >= FANTASY_MAX_DRIVERS;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleDriver(d.id)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-lg border p-3 text-left transition-all disabled:cursor-not-allowed disabled:opacity-45",
                        selected
                          ? "border-2 border-f1-red bg-f1-red/10"
                          : "border-f1-border bg-f1-bg-alt hover:border-f1-red/50"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-8 w-1.5 rounded-full"
                          style={{
                            backgroundColor: TEAM_COLOR_MAP[d.teamId] ?? "#E10600",
                          }}
                        />
                        <div>
                          <div className="font-display text-xs font-black text-f1-text">
                            #{d.number} {d.name}
                          </div>
                          <div className="text-[11px] text-f1-text-muted">
                            {d.teamName} · Avg {p.avgPts} pts
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-xs font-black text-f1-text">
                          ${p.priceM.toFixed(1)}M
                        </div>
                        <div className="text-[10px] font-bold text-f1-red">
                          {selected ? (isKo ? "선발됨 ✓" : "PICKED ✓") : "+ ADD"}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-2">
                {SEED_TEAMS.map((team) => {
                  const p = FANTASY_TEAM_PRICES[team.id] ?? {
                    priceM: 10.0,
                    avgPts: 14,
                  };
                  const selected = state.teamIds.includes(team.id);
                  const disabled =
                    !selected && state.teamIds.length >= FANTASY_MAX_TEAMS;
                  return (
                    <button
                      key={team.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleTeam(team.id)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-lg border p-3 text-left transition-all disabled:cursor-not-allowed disabled:opacity-45",
                        selected
                          ? "border-2 border-f1-red bg-f1-red/10"
                          : "border-f1-border bg-f1-bg-alt hover:border-f1-red/50"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-8 w-1.5 rounded-full"
                          style={{ backgroundColor: team.colorHex }}
                        />
                        <div>
                          <div className="font-display text-xs font-black text-f1-text">
                            {team.name}
                          </div>
                          <div className="text-[11px] text-f1-text-muted">
                            {team.powerUnit} · Avg {p.avgPts} pts
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-xs font-black text-f1-text">
                          ${p.priceM.toFixed(1)}M
                        </div>
                        <div className="text-[10px] font-bold text-f1-red">
                          {selected ? (isKo ? "선발됨 ✓" : "PICKED ✓") : "+ ADD"}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
