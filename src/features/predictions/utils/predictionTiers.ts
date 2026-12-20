export type PredictionTierId = "rookie" | "points" | "podium" | "champion";

export interface PredictionTierInfo {
  id: PredictionTierId;
  labelEn: string;
  labelKo: string;
  minPoints: number;
  nextTierPoints: number | null;
  progressPct: number;
  badgeClass: string;
}

const TIERS: Array<{
  id: PredictionTierId;
  labelEn: string;
  labelKo: string;
  minPoints: number;
  nextTierPoints: number | null;
  badgeClass: string;
}> = [
  {
    id: "champion",
    labelEn: "World Champion",
    labelKo: "월드 챔피언",
    minPoints: 600,
    nextTierPoints: null,
    badgeClass:
      "border-amber-500/60 bg-amber-500/15 text-amber-600 dark:text-amber-300",
  },
  {
    id: "podium",
    labelEn: "Podium Contender",
    labelKo: "포디움 컨텐더",
    minPoints: 300,
    nextTierPoints: 600,
    badgeClass: "border-f1-red/50 bg-f1-red/12 text-f1-red",
  },
  {
    id: "points",
    labelEn: "Points Finisher",
    labelKo: "포인트 피니셔",
    minPoints: 100,
    nextTierPoints: 300,
    badgeClass:
      "border-emerald-500/50 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  },
  {
    id: "rookie",
    labelEn: "Rookie",
    labelKo: "루키",
    minPoints: 0,
    nextTierPoints: 100,
    badgeClass: "border-f1-border bg-f1-bg-alt text-f1-text-secondary",
  },
];

export function getPredictionTier(points: number): PredictionTierInfo {
  const safePts = Math.max(0, Math.floor(points));
  const tier = TIERS.find((t) => safePts >= t.minPoints) ?? TIERS[TIERS.length - 1];

  const progressPct =
    tier.nextTierPoints === null
      ? 100
      : Math.min(
          100,
          Math.round(
            ((safePts - tier.minPoints) / (tier.nextTierPoints - tier.minPoints)) *
              100
          )
        );

  return {
    ...tier,
    progressPct,
  };
}

export function getRankBadge(index: number): {
  label: string;
  className: string;
} {
  if (index === 0) {
    return {
      label: "🏆 P1",
      className:
        "rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[11px] font-black text-amber-600 dark:text-amber-300",
    };
  }
  if (index === 1) {
    return {
      label: "🥈 P2",
      className:
        "rounded bg-zinc-400/20 px-1.5 py-0.5 font-mono text-[11px] font-black text-zinc-700 dark:text-zinc-200",
    };
  }
  if (index === 2) {
    return {
      label: "🥉 P3",
      className:
        "rounded bg-orange-500/20 px-1.5 py-0.5 font-mono text-[11px] font-black text-orange-700 dark:text-orange-300",
    };
  }
  return {
    label: `P${index + 1}`,
    className: "font-mono text-xs font-bold text-f1-text-muted",
  };
}
