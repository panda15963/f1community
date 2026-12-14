"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { Driver } from "@/features/driver/types/driver";
import type { Race } from "@/features/race/types/race";
import { TEAM_COLOR_MAP } from "@/lib/data/f1SeedData";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { submitRacePrediction } from "../services/predictionService";
import type { PredictionLeaderboardEntry } from "../types/prediction";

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
  const { t } = useI18n();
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
          points: 78,
          exactPodiums: 1,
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

              <Button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 uppercase"
              >
                {t.predictions.submitPrediction}
              </Button>
            </form>
          </Card>
        </div>

        {/* Season Leaderboard & Scoring */}
        <div className="space-y-4 lg:col-span-5">
          <Card variant="default" className="p-5 sm:p-6">
            <h2 className="border-b-2 border-f1-red pb-2 font-display text-base font-black tracking-wider text-f1-text uppercase">
              {t.predictions.leaderboardTitle}
            </h2>

            <div className="mt-4 divide-y divide-f1-border">
              {leaderboard.map((entry, idx) => (
                <div
                  key={entry.userId}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={
                        idx === 0
                          ? "w-6 font-display text-base font-black text-f1-red"
                          : "w-6 font-mono text-xs font-bold text-f1-text-muted"
                      }
                    >
                      P{idx + 1}
                    </span>
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span className="truncate font-display font-bold text-f1-text">
                        {entry.nickname}
                      </span>
                      <TeamFlairBadge teamId={entry.favoriteTeamId} compact />
                    </div>
                  </div>
                  <span className="shrink-0 font-mono font-black text-f1-text tabular-nums">
                    {entry.points}{" "}
                    <span className="text-[11px] font-normal text-f1-text-muted">
                      {t.predictions.points}
                    </span>
                  </span>
                </div>
              ))}
            </div>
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
