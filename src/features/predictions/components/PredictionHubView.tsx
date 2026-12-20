"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { PlanBadge } from "@/components/common/PlanBadge";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { Driver } from "@/features/driver/types/driver";
import type { Race } from "@/features/race/types/race";
import { TEAM_COLOR_MAP } from "@/lib/data/f1SeedData";
import { cn } from "@/lib/utils/cn";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { submitRacePrediction } from "../services/predictionService";
import type { PredictionLeaderboardEntry } from "../types/prediction";
import { getPredictionTier, getRankBadge } from "../utils/predictionTiers";

interface PredictionHubViewProps {
  drivers: Driver[];
  nextRace: Race;
  initialLeaderboard: PredictionLeaderboardEntry[];
}

export function PredictionHubView({
  drivers,
  nextRace,
  initialLeaderboard,
}: PredictionHubViewProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const { user, isAuthenticated } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const { openAuthModal } = useUiStore();

  const [poleDriverId, setPoleDriverId] = useState(drivers[0]?.id ?? "");
  const [p1DriverId, setP1DriverId] = useState(drivers[0]?.id ?? "");
  const [p2DriverId, setP2DriverId] = useState(drivers[1]?.id ?? "");
  const [p3DriverId, setP3DriverId] = useState(drivers[2]?.id ?? "");
  const [fastestLapDriverId, setFastestLapDriverId] = useState(
    drivers[1]?.id ?? ""
  );
  const [leaderboard, setLeaderboard] =
    useState<PredictionLeaderboardEntry[]>(initialLeaderboard);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const driverLabel = (id: string) => {
    const d = drivers.find((item) => item.id === id);
    return d ? `#${d.number} ${d.code} (${d.name})` : id;
  };

  const handleSharePicks = async () => {
    const shareText = isKo
      ? [
          `🏎️ [R${String(nextRace.round).padStart(2, "0")} ${nextRace.name}] 내 승부 예측`,
          `• Pole: ${driverLabel(poleDriverId)}`,
          `• P1 우승: ${driverLabel(p1DriverId)}`,
          `• P2: ${driverLabel(p2DriverId)}`,
          `• P3: ${driverLabel(p3DriverId)}`,
          `• Fastest Lap: ${driverLabel(fastestLapDriverId)}`,
          `#F1Community #F1승부예측`,
        ].join("\n")
      : [
          `🏎️ [R${String(nextRace.round).padStart(2, "0")} ${nextRace.name}] My F1 Picks`,
          `• Pole: ${driverLabel(poleDriverId)}`,
          `• P1: ${driverLabel(p1DriverId)}`,
          `• P2: ${driverLabel(p2DriverId)}`,
          `• P3: ${driverLabel(p3DriverId)}`,
          `• Fastest Lap: ${driverLabel(fastestLapDriverId)}`,
          `#F1Community #F1Predictions`,
        ].join("\n");

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setCopiedShare(true);
        window.setTimeout(() => setCopiedShare(false), 2500);
      }
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (hasSupabaseEnv() && !isAuthenticated) {
      openAuthModal("login");
      return;
    }

    setSubmitting(true);
    const activeFlair = user?.favoriteTeamId ?? favoriteTeamId;
    const nickname = user?.nickname ?? "PaddockFan";

    const result = await submitRacePrediction(
      {
        raceId: nextRace.id,
        poleDriverId,
        p1DriverId,
        p2DriverId,
        p3DriverId,
        fastestLapDriverId,
      },
      nickname,
      activeFlair
    );
    setSubmitting(false);

    if (result.error) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setFeedback({ type: "success", text: t.predictions.savedMessage });

    // Reflect user participation in local leaderboard preview
    setLeaderboard((prev) => {
      const id = user?.id ?? "current-player";
      if (prev.some((entry) => entry.userId === id)) return prev;
      return [
        ...prev,
        {
          userId: id,
          nickname,
          favoriteTeamId: activeFlair ?? undefined,
          plan: user?.plan ?? "free",
          points: 0,
          exactPodiums: 0,
          roundsPlayed: 1,
        },
      ].sort((a, b) => b.points - a.points);
    });
  };

  const fields = [
    {
      id: "pred-pole",
      label: t.predictions.polePosition,
      value: poleDriverId,
      onChange: setPoleDriverId,
    },
    {
      id: "pred-p1",
      label: t.predictions.winnerP1,
      value: p1DriverId,
      onChange: setP1DriverId,
    },
    {
      id: "pred-p2",
      label: t.predictions.secondP2,
      value: p2DriverId,
      onChange: setP2DriverId,
    },
    {
      id: "pred-p3",
      label: t.predictions.thirdP3,
      value: p3DriverId,
      onChange: setP3DriverId,
    },
    {
      id: "pred-fl",
      label: t.predictions.fastestLap,
      value: fastestLapDriverId,
      onChange: setFastestLapDriverId,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t.predictions.eyebrow}
        title={t.predictions.title}
        description={t.predictions.description}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Prediction Slip */}
        <div className="lg:col-span-7">
          <Card variant="red" className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border pb-4">
              <div>
                <span className="font-mono text-xs font-black tracking-wider text-f1-red uppercase">
                  ROUND {String(nextRace.round).padStart(2, "0")} · {nextRace.country}
                </span>
                <h2 className="mt-0.5 font-display text-2xl font-black text-f1-text">
                  {nextRace.name}
                </h2>
                <p className="text-xs text-f1-text-secondary">
                  {nextRace.circuitName}
                </p>
              </div>
              <span className="rounded bg-f1-chip px-2.5 py-1 font-mono text-xs font-bold text-f1-text">
                MAX 78 PTS
              </span>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {fields.map((field) => {
                const picked = drivers.find((d) => d.id === field.value);
                const teamColor = picked
                  ? (TEAM_COLOR_MAP[picked.teamId] ?? "#E10600")
                  : "#E10600";

                return (
                  <div key={field.id}>
                    <label
                      htmlFor={field.id}
                      className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
                    >
                      {field.label}
                    </label>
                    <div className="mt-1.5 flex items-center gap-2.5">
                      <span
                        className="h-9 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: teamColor }}
                      />
                      <select
                        id={field.id}
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                        className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2.5 text-sm font-semibold text-f1-text focus:border-f1-red focus:outline-none"
                      >
                        {drivers.map((driver) => (
                          <option key={driver.id} value={driver.id}>
                            #{driver.number} {driver.name} ({driver.teamName})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}

              {feedback ? (
                <p
                  className={
                    feedback.type === "error"
                      ? "rounded-md border border-f1-red/40 bg-f1-red/10 px-3 py-2 text-xs font-semibold text-f1-red"
                      : "rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                  }
                >
                  {feedback.text}
                </p>
              ) : null}

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 uppercase"
                >
                  {t.predictions.submitPrediction}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void handleSharePicks()}
                  className="py-2.5 uppercase sm:shrink-0"
                >
                  {copiedShare
                    ? isKo
                      ? "✓ 예측 복사됨"
                      : "✓ Picks Copied"
                    : isKo
                      ? "내 예측 공유"
                      : "Share Picks"}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Season Leaderboard, Rewards & Scoring */}
        <div className="space-y-4 lg:col-span-5">
          <Card variant="default" className="p-5 sm:p-6">
            <h2 className="border-b-2 border-f1-red pb-2 font-display text-base font-black tracking-wider text-f1-text uppercase">
              {t.predictions.leaderboardTitle}
            </h2>

            <div className="mt-4 divide-y divide-f1-border">
              {leaderboard.map((entry, idx) => {
                const rankBadge = getRankBadge(idx);
                const tier = getPredictionTier(entry.points);
                const isVip = entry.plan === "vip";

                return (
                  <div
                    key={entry.userId}
                    className={cn(
                      "flex items-center justify-between gap-3 py-3 text-sm",
                      isVip &&
                        "-mx-2 rounded-md border border-amber-400/40 bg-amber-500/8 px-2"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className={cn("shrink-0", rankBadge.className)}>
                        {rankBadge.label}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate font-display font-bold text-f1-text">
                            {entry.nickname}
                          </span>
                          <PlanBadge plan={entry.plan} compact />
                          <TeamFlairBadge teamId={entry.favoriteTeamId} compact />
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "inline-flex rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase",
                              tier.badgeClass
                            )}
                          >
                            {isKo ? tier.labelKo : tier.labelEn}
                          </span>
                          {entry.exactPodiums > 0 ? (
                            <span className="font-mono text-[10px] text-f1-text-muted">
                              {isKo
                                ? `포디움 적중 ${entry.exactPodiums}회`
                                : `${entry.exactPodiums}× Podium`}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono font-black text-f1-text tabular-nums">
                      {entry.points}{" "}
                      <span className="text-[11px] font-normal text-f1-text-muted">
                        {t.predictions.points}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Season Rewards Ladder (PRO & VIP) */}
          <Card variant="bracket" className="p-5">
            <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {isKo ? "시즌 예측 보상 & 멤버십 혜택" : "Season Rewards & Perks"}
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li className="flex items-start justify-between gap-2 border-b border-f1-border pb-2">
                <div className="min-w-0">
                  <p className="font-display font-bold text-f1-text">
                    {isKo ? "라운드 1위 · 월간 TOP 3" : "Round Winner / Monthly Top 3"}
                  </p>
                  <p className="text-[11px] text-f1-text-secondary">
                    {isKo
                      ? "가장 높은 적중 점수를 기록한 팬에게 Pit Wall PRO 승급"
                      : "Free Pit Wall PRO upgrade for top round predictors"}
                  </p>
                </div>
                <PlanBadge plan="pro" compact />
              </li>
              <li className="flex items-start justify-between gap-2 border-b border-f1-border pb-2">
                <div className="min-w-0">
                  <p className="font-display font-bold text-f1-text">
                    {isKo
                      ? "시즌 챔피언 (600+ PTS) · 퍼펙트 78점"
                      : "Season Champion (600+ PTS) / Perfect 78"}
                  </p>
                  <p className="text-[11px] text-f1-text-secondary">
                    {isKo
                      ? "시즌 최종 우승자 또는 만점 적중 시 Paddock Club VIP 명예 승급"
                      : "Honorary Paddock Club VIP status for season champions & perfect slips"}
                  </p>
                </div>
                <PlanBadge plan="vip" compact />
              </li>
              <li className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display font-bold text-f1-text">
                    {isKo ? "VIP 서포터 리더보드 특전" : "VIP Leaderboard Highlight"}
                  </p>
                  <p className="text-[11px] text-f1-text-secondary">
                    {isKo
                      ? "VIP 회원은 예측 순위표에서 골드 VIP 배지와 전용 강조로 표시됩니다"
                      : "VIP members receive gold badge & highlighted rows on the leaderboard"}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[10px] font-bold text-amber-500">
                  GOLD
                </span>
              </li>
            </ul>
          </Card>

          <Card variant="default" className="p-5">
            <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {t.predictions.scoringTitle}
            </h3>
            <ul className="mt-3 space-y-2 font-mono text-xs text-f1-text-secondary">
              <li className="flex justify-between">
                <span>P1 Race Winner</span>
                <strong className="text-f1-text">+25 PTS</strong>
              </li>
              <li className="flex justify-between">
                <span>P2 Runner-up</span>
                <strong className="text-f1-text">+18 PTS</strong>
              </li>
              <li className="flex justify-between">
                <span>P3 Podium</span>
                <strong className="text-f1-text">+15 PTS</strong>
              </li>
              <li className="flex justify-between">
                <span>Pole Position</span>
                <strong className="text-f1-text">+10 PTS</strong>
              </li>
              <li className="flex justify-between">
                <span>Fastest Lap</span>
                <strong className="text-f1-text">+10 PTS</strong>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
