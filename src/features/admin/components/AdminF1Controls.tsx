"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PlanBadge } from "@/components/common/PlanBadge";
import type { MembershipPlanId } from "@/features/auth/types/auth";
import type { Driver } from "@/features/driver/types/driver";
import type { Race, RaceStatus } from "@/features/race/types/race";
import type { Team } from "@/features/team/types/team";
import { useI18n } from "@/stores/localeStore";
import {
  adminScoreRacePredictions,
  type AdminMemberRow,
  type AdminPredictionRow,
  type OfficialRaceResult,
} from "../services/adminService";

interface AdminF1ControlsProps {
  activeTab: "predictions" | "standings";
  races: Race[];
  drivers: Driver[];
  teams: Team[];
  members: AdminMemberRow[];
  predictions: AdminPredictionRow[];
  onUpdateRaceStatus: (raceId: string, status: RaceStatus) => Promise<void>;
  onUpdateDriverPoints: (driverId: string, points: number) => Promise<void>;
  onUpdateTeamPoints: (teamId: string, points: number) => Promise<void>;
  onUpdateMemberPlan: (userId: string, plan: MembershipPlanId) => Promise<void>;
  onPredictionsScored: (updated: Record<string, number>) => void;
  onNotice: (message: string) => void;
}

export function AdminF1Controls({
  activeTab,
  races,
  drivers,
  teams,
  members,
  predictions,
  onUpdateRaceStatus,
  onUpdateDriverPoints,
  onUpdateTeamPoints,
  onUpdateMemberPlan,
  onPredictionsScored,
  onNotice,
}: AdminF1ControlsProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  const defaultRaceId = races[0]?.id ?? "";
  const defaultDriverId = drivers[0]?.id ?? "";

  const [selectedRaceId, setSelectedRaceId] = useState<string>(defaultRaceId);
  const [result, setResult] = useState<OfficialRaceResult>({
    poleDriverId: drivers[0]?.id ?? defaultDriverId,
    p1DriverId: drivers[0]?.id ?? defaultDriverId,
    p2DriverId: drivers[1]?.id ?? defaultDriverId,
    p3DriverId: drivers[2]?.id ?? defaultDriverId,
    fastestLapDriverId: drivers[0]?.id ?? defaultDriverId,
  });
  const [scoring, setScoring] = useState(false);

  const [driverDrafts, setDriverDrafts] = useState<Record<string, string>>({});
  const [teamDrafts, setTeamDrafts] = useState<Record<string, string>>({});

  const effectiveRaceId = races.some((r) => r.id === selectedRaceId)
    ? selectedRaceId
    : defaultRaceId;

  const driverNameMap = useMemo(
    () => Object.fromEntries(drivers.map((d) => [d.id, `${d.code} · ${d.name}`])),
    [drivers]
  );

  const memberPlanMap = useMemo(
    () => new Map(members.map((m) => [m.id, m.plan])),
    [members]
  );

  const racePredictions = useMemo(
    () =>
      predictions
        .filter((p) => p.raceId === effectiveRaceId)
        .sort((a, b) => b.pointsAwarded - a.pointsAwarded),
    [predictions, effectiveRaceId]
  );

  const handleScoreRace = async () => {
    if (!effectiveRaceId) return;
    setScoring(true);
    try {
      const res = await adminScoreRacePredictions(
        effectiveRaceId,
        predictions,
        result
      );
      if (res.error) {
        onNotice(res.error);
        return;
      }
      if (res.data) {
        onPredictionsScored(res.data.updated);
        onNotice(
          isKo
            ? `${res.data.scoredCount}건의 승부 예측 채점을 완료했습니다.`
            : `Scored ${res.data.scoredCount} predictions for the selected race.`
        );
      }
    } finally {
      setScoring(false);
    }
  };

  if (activeTab === "predictions") {
    const resultFields: Array<{
      key: keyof OfficialRaceResult;
      label: string;
      pts: string;
    }> = [
      { key: "poleDriverId", label: isKo ? "폴 포지션" : "Pole Position", pts: "+10" },
      { key: "p1DriverId", label: isKo ? "우승 (P1)" : "Winner (P1)", pts: "+25" },
      { key: "p2DriverId", label: "P2", pts: "+18" },
      { key: "p3DriverId", label: "P3", pts: "+15" },
      {
        key: "fastestLapDriverId",
        label: isKo ? "패스티스트 랩" : "Fastest Lap",
        pts: "+10",
      },
    ];

    return (
      <div className="space-y-6">
        <Card variant="bracket" className="p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                {isKo ? "공식 레이스 결과 입력 및 일괄 채점" : "Official Race Result & Batch Scoring"}
              </h2>
              <p className="mt-1 text-xs text-f1-text-secondary">
                {isKo
                  ? "그랑프리 공식 결과를 선택하고 일괄 채점을 실행하면 해당 라운드의 모든 회원 예측 점수가 자동 반영됩니다."
                  : "Enter the official Grand Prix results and run batch scoring to award points across all user predictions."}
              </p>
            </div>
            <div className="w-full md:w-auto md:shrink-0">
              <select
                aria-label={isKo ? "그랑프리 선택" : "Select Grand Prix"}
                value={effectiveRaceId}
                onChange={(e) => setSelectedRaceId(e.target.value)}
                className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 font-mono text-xs font-semibold text-f1-text md:w-auto"
              >
                {races.map((race) => (
                  <option key={race.id} value={race.id}>
                    R{String(race.round).padStart(2, "0")} · {race.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {resultFields.map((field) => (
              <label key={field.key} className="block space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="font-display tracking-wide text-f1-text-secondary uppercase">
                    {field.label}
                  </span>
                  <span className="font-mono text-f1-red">{field.pts}</span>
                </div>
                <select
                  value={result[field.key]}
                  onChange={(e) =>
                    setResult((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-2 text-xs font-medium text-f1-text"
                >
                  {drivers.map((driver) => (
                    <option key={driver.id} value={driver.id}>
                      #{driver.number} {driver.name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <div className="mt-5 flex flex-col items-stretch justify-between gap-3 border-t border-f1-border pt-4 sm:flex-row sm:items-center">
            <span className="font-mono text-xs text-f1-text-muted">
              {isKo
                ? `선택 라운드 참여 예측: ${racePredictions.length}건`
                : `Submitted predictions for round: ${racePredictions.length}`}
            </span>
            <Button
              variant="primary"
              size="sm"
              disabled={scoring || !effectiveRaceId || racePredictions.length === 0}
              onClick={() => void handleScoreRace()}
              className="w-full uppercase sm:w-auto"
            >
              {scoring
                ? isKo
                  ? "채점 중..."
                  : "Scoring..."
                : isKo
                  ? "라운드 일괄 채점 실행"
                  : "Score Race Predictions"}
            </Button>
          </div>
        </Card>

        <Card variant="default" className="overflow-hidden p-0">
          <div className="border-b border-f1-border px-5 py-3.5">
            <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {isKo ? "라운드별 예측 참여 목록" : "Round Predictions Leaderboard"}
            </h3>
          </div>

          {racePredictions.length === 0 ? (
            <div className="p-8 text-center text-xs text-f1-text-muted">
              {isKo
                ? "선택한 그랑프리에 제출된 승부 예측이 아직 없습니다."
                : "No predictions submitted for this Grand Prix yet."}
            </div>
          ) : (
            <>
              {/* Mobile stacked prediction cards */}
              <div className="divide-y divide-f1-border md:hidden">
                {racePredictions.map((item) => {
                  const currentPlan = memberPlanMap.get(item.userId) ?? "free";
                  return (
                    <div key={item.id} className="space-y-2.5 p-4 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate font-display text-sm font-bold text-f1-text">
                            {item.userNickname}
                          </span>
                          <PlanBadge plan={currentPlan} showFree compact />
                        </div>
                        <span className="shrink-0 font-mono font-black text-f1-red tabular-nums">
                          {item.pointsAwarded} pts
                        </span>
                      </div>
                      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                        <div>
                          <dt className="font-mono text-[10px] text-f1-text-muted uppercase">
                            Pole
                          </dt>
                          <dd className="truncate font-mono text-f1-text-secondary">
                            {driverNameMap[item.poleDriverId] ?? item.poleDriverId}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] text-f1-text-muted uppercase">
                            P1
                          </dt>
                          <dd className="truncate font-mono text-f1-text-secondary">
                            {driverNameMap[item.p1DriverId] ?? item.p1DriverId}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] text-f1-text-muted uppercase">
                            P2
                          </dt>
                          <dd className="truncate font-mono text-f1-text-secondary">
                            {driverNameMap[item.p2DriverId] ?? item.p2DriverId}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] text-f1-text-muted uppercase">
                            P3
                          </dt>
                          <dd className="truncate font-mono text-f1-text-secondary">
                            {driverNameMap[item.p3DriverId] ?? item.p3DriverId}
                          </dd>
                        </div>
                        <div className="col-span-2">
                          <dt className="font-mono text-[10px] text-f1-text-muted uppercase">
                            Fastest Lap
                          </dt>
                          <dd className="truncate font-mono text-f1-text-secondary">
                            {driverNameMap[item.fastestLapDriverId] ??
                              item.fastestLapDriverId}
                          </dd>
                        </div>
                      </dl>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={currentPlan === "pro" || currentPlan === "vip"}
                          onClick={() => void onUpdateMemberPlan(item.userId, "pro")}
                          className="flex-1 cursor-pointer rounded border border-f1-red/50 bg-f1-red/10 px-2.5 py-1.5 font-mono text-[11px] font-bold text-f1-red uppercase transition-colors hover:bg-f1-red hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {isKo ? "PRO 보상" : "Grant PRO"}
                        </button>
                        <button
                          type="button"
                          disabled={currentPlan === "vip"}
                          onClick={() => void onUpdateMemberPlan(item.userId, "vip")}
                          className="flex-1 cursor-pointer rounded border border-amber-500/60 bg-amber-500/12 px-2.5 py-1.5 font-mono text-[11px] font-bold text-amber-600 uppercase transition-colors hover:bg-amber-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 dark:text-amber-300"
                        >
                          {isKo ? "VIP 보상" : "Grant VIP"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tablet & Desktop full table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[780px] text-left text-xs">
                  <thead className="border-b border-f1-border bg-f1-bg-alt font-mono text-[10px] tracking-wider text-f1-text-muted uppercase">
                    <tr>
                      <th className="px-4 py-2.5">{isKo ? "회원" : "Member"}</th>
                      <th className="px-4 py-2.5">Pole</th>
                      <th className="px-4 py-2.5">P1</th>
                      <th className="px-4 py-2.5">P2</th>
                      <th className="px-4 py-2.5">P3</th>
                      <th className="px-4 py-2.5">FL</th>
                      <th className="px-4 py-2.5 text-right">{isKo ? "획득 점수" : "Points"}</th>
                      <th className="px-4 py-2.5 text-right">{isKo ? "보상 지급" : "Reward"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-f1-border">
                    {racePredictions.map((item) => {
                      const currentPlan = memberPlanMap.get(item.userId) ?? "free";
                      return (
                        <tr key={item.id} className="hover:bg-f1-bg-alt/60">
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-display font-bold text-f1-text">
                                {item.userNickname}
                              </span>
                              <PlanBadge plan={currentPlan} compact />
                            </div>
                          </td>
                          <td className="px-4 py-2.5 font-mono text-f1-text-secondary">
                            {driverNameMap[item.poleDriverId] ?? item.poleDriverId}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-f1-text-secondary">
                            {driverNameMap[item.p1DriverId] ?? item.p1DriverId}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-f1-text-secondary">
                            {driverNameMap[item.p2DriverId] ?? item.p2DriverId}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-f1-text-secondary">
                            {driverNameMap[item.p3DriverId] ?? item.p3DriverId}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-f1-text-secondary">
                            {driverNameMap[item.fastestLapDriverId] ??
                              item.fastestLapDriverId}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono font-black text-f1-red tabular-nums">
                            {item.pointsAwarded} pts
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={
                                  currentPlan === "pro" || currentPlan === "vip"
                                }
                                onClick={() =>
                                  void onUpdateMemberPlan(item.userId, "pro")
                                }
                                className="cursor-pointer rounded border border-f1-red/50 bg-f1-red/10 px-2 py-1 font-mono text-[10px] font-bold text-f1-red uppercase transition-colors hover:bg-f1-red hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                PRO
                              </button>
                              <button
                                type="button"
                                disabled={currentPlan === "vip"}
                                onClick={() =>
                                  void onUpdateMemberPlan(item.userId, "vip")
                                }
                                className="cursor-pointer rounded border border-amber-500/60 bg-amber-500/12 px-2 py-1 font-mono text-[10px] font-bold text-amber-600 uppercase transition-colors hover:bg-amber-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 dark:text-amber-300"
                              >
                                VIP
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>
      </div>
    );
  }

  // TAB 5: F1 DATA & STANDINGS
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Grand Prix Status Control */}
        <Card variant="default" className="p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo ? "그랑프리 레이스 상태 관리" : "Grand Prix Status Control"}
            </h2>
            <span className="shrink-0 font-mono text-[11px] text-f1-text-muted">
              {races.length} {isKo ? "라운드" : "Rounds"}
            </span>
          </div>
          <div className="max-h-[420px] divide-y divide-f1-border overflow-y-auto pr-1">
            {races.map((race) => (
              <div
                key={race.id}
                className="flex flex-col items-start justify-between gap-2 py-2.5 text-xs min-[420px]:flex-row min-[420px]:items-center"
              >
                <div className="min-w-0">
                  <span className="font-mono font-bold text-f1-red">
                    R{String(race.round).padStart(2, "0")}
                  </span>{" "}
                  <span className="font-display font-bold text-f1-text">
                    {race.name}
                  </span>
                  <span className="ml-2 hidden font-mono text-[10px] text-f1-text-muted sm:inline">
                    {race.country}
                  </span>
                </div>
                <select
                  aria-label={`${race.name} ${t.admin.updateStatus}`}
                  value={race.status}
                  onChange={(e) =>
                    void onUpdateRaceStatus(
                      race.id,
                      e.target.value as RaceStatus
                    )
                  }
                  className="w-full shrink-0 rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-xs text-f1-text min-[420px]:w-auto min-[420px]:py-1"
                >
                  <option value="upcoming">upcoming</option>
                  <option value="live">live</option>
                  <option value="completed">completed</option>
                </select>
              </div>
            ))}
          </div>
        </Card>

        {/* Constructor Teams Standings */}
        <Card variant="default" className="p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo ? "컨스트럭터 팀 포인트 관리" : "Constructor Standings Adjust"}
            </h2>
            <span className="shrink-0 font-mono text-[11px] text-f1-text-muted">
              {teams.length} {isKo ? "팀" : "Teams"}
            </span>
          </div>
          <div className="max-h-[420px] divide-y divide-f1-border overflow-y-auto pr-1">
            {teams.map((team, idx) => {
              const draft = teamDrafts[team.id];
              const displayVal = draft ?? String(team.points);
              return (
                <div
                  key={team.id}
                  className="flex flex-col items-start justify-between gap-2 py-2.5 text-xs min-[420px]:flex-row min-[420px]:items-center"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="w-6 shrink-0 font-mono font-bold text-f1-text-muted">
                      P{idx + 1}
                    </span>
                    <span
                      className="h-3.5 w-1 shrink-0 rounded-full"
                      style={{ backgroundColor: team.colorHex }}
                    />
                    <span className="truncate font-display font-bold text-f1-text">
                      {team.name}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateTeamPoints(team.id, Math.max(0, team.points - 1))
                      }
                      className="h-8 w-8 cursor-pointer rounded border border-f1-border bg-f1-bg-alt font-mono font-bold text-f1-text hover:border-f1-red sm:h-7 sm:w-7"
                    >
                      -1
                    </button>
                    <input
                      type="number"
                      min={0}
                      aria-label={`${team.name} points`}
                      value={displayVal}
                      onChange={(e) =>
                        setTeamDrafts((prev) => ({
                          ...prev,
                          [team.id]: e.target.value,
                        }))
                      }
                      onBlur={() => {
                        const parsed = Number(displayVal);
                        if (Number.isFinite(parsed) && parsed >= 0 && parsed !== team.points) {
                          void onUpdateTeamPoints(team.id, Math.round(parsed));
                        }
                        setTeamDrafts((prev) => {
                          const next = { ...prev };
                          delete next[team.id];
                          return next;
                        });
                      }}
                      className="h-8 w-16 rounded border border-f1-border bg-f1-bg-alt px-1.5 text-center font-mono font-black text-f1-text tabular-nums sm:h-7"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateTeamPoints(team.id, team.points + 1)
                      }
                      className="h-8 w-8 cursor-pointer rounded border border-f1-border bg-f1-bg-alt font-mono font-bold text-f1-text hover:border-f1-red sm:h-7 sm:w-7"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateTeamPoints(team.id, team.points + 5)
                      }
                      className="h-8 cursor-pointer rounded border border-f1-border bg-f1-bg-alt px-2 font-mono text-[11px] font-bold text-f1-text hover:border-f1-red sm:h-7 sm:px-1.5"
                    >
                      +5
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Full Driver Grid Standings */}
      <Card variant="default" className="p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
            {isKo ? "전체 드라이버 포인트 관리" : "All Drivers Standings Adjust"}
          </h2>
          <span className="shrink-0 font-mono text-[11px] text-f1-text-muted">
            {drivers.length} {isKo ? "명" : "Drivers"}
          </span>
        </div>
        <div className="grid max-h-[520px] grid-cols-1 gap-x-6 divide-y divide-f1-border overflow-y-auto pr-1 xl:grid-cols-2">
          {drivers.map((driver, idx) => {
            const draft = driverDrafts[driver.id];
            const displayVal = draft ?? String(driver.points);
            return (
              <div
                key={driver.id}
                className="flex flex-col items-start justify-between gap-2 py-2.5 text-xs min-[420px]:flex-row min-[420px]:items-center"
              >
                <div className="min-w-0 truncate">
                  <span className="font-mono font-bold text-f1-text-muted">
                    P{idx + 1}
                  </span>{" "}
                  <span className="font-mono text-[11px] text-f1-red">
                    #{driver.number}
                  </span>{" "}
                  <span className="font-display font-bold text-f1-text">
                    {driver.name}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      void onUpdateDriverPoints(
                        driver.id,
                        Math.max(0, driver.points - 1)
                      )
                    }
                    className="h-8 w-8 cursor-pointer rounded border border-f1-border bg-f1-bg-alt font-mono font-bold text-f1-text hover:border-f1-red sm:h-7 sm:w-7"
                  >
                    -1
                  </button>
                  <input
                    type="number"
                    min={0}
                    aria-label={`${driver.name} points`}
                    value={displayVal}
                    onChange={(e) =>
                      setDriverDrafts((prev) => ({
                        ...prev,
                        [driver.id]: e.target.value,
                      }))
                    }
                    onBlur={() => {
                      const parsed = Number(displayVal);
                      if (
                        Number.isFinite(parsed) &&
                        parsed >= 0 &&
                        parsed !== driver.points
                      ) {
                        void onUpdateDriverPoints(driver.id, Math.round(parsed));
                      }
                      setDriverDrafts((prev) => {
                        const next = { ...prev };
                        delete next[driver.id];
                        return next;
                      });
                    }}
                    className="h-8 w-16 rounded border border-f1-border bg-f1-bg-alt px-1.5 text-center font-mono font-black text-f1-text tabular-nums sm:h-7"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      void onUpdateDriverPoints(driver.id, driver.points + 1)
                    }
                    className="h-8 w-8 cursor-pointer rounded border border-f1-border bg-f1-bg-alt font-mono font-bold text-f1-text hover:border-f1-red sm:h-7 sm:w-7"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void onUpdateDriverPoints(driver.id, driver.points + 5)
                    }
                    className="h-8 cursor-pointer rounded border border-f1-border bg-f1-bg-alt px-2 font-mono text-[11px] font-bold text-f1-text hover:border-f1-red sm:h-7 sm:px-1.5"
                  >
                    +5
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
