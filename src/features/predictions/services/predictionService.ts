import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { ActionResult } from "@/types/common";
import type {
  PredictionLeaderboardEntry,
  RacePredictionInput,
} from "../types/prediction";

const SEED_LEADERBOARD: PredictionLeaderboardEntry[] = [
  {
    userId: "lb-1",
    nickname: "ApexStrategist",
    favoriteTeamId: "mclaren",
    plan: "vip",
    points: 648,
    exactPodiums: 5,
    roundsPlayed: 14,
  },
  {
    userId: "lb-2",
    nickname: "TifosiTelemetry",
    favoriteTeamId: "ferrari",
    plan: "pro",
    points: 622,
    exactPodiums: 4,
    roundsPlayed: 14,
  },
  {
    userId: "lb-3",
    nickname: "PitWallKR",
    favoriteTeamId: "red-bull",
    plan: "pro",
    points: 598,
    exactPodiums: 4,
    roundsPlayed: 13,
  },
  {
    userId: "lb-4",
    nickname: "SilverArrows63",
    favoriteTeamId: "mercedes",
    plan: "free",
    points: 564,
    exactPodiums: 3,
    roundsPlayed: 13,
  },
  {
    userId: "lb-5",
    nickname: "SuzukaRunner",
    favoriteTeamId: "aston-martin",
    plan: "free",
    points: 521,
    exactPodiums: 2,
    roundsPlayed: 12,
  },
];

export async function getPredictionLeaderboard(): Promise<
  PredictionLeaderboardEntry[]
> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("race_predictions")
      .select("user_id, user_nickname, favorite_team_id, points_awarded");

    if (!error && data && data.length > 0) {
      const userIds = Array.from(new Set(data.map((row) => row.user_id)));
      const { data: profileRows } = await supabase
        .from("profiles")
        .select("id, plan")
        .in("id", userIds);

      const planMap = new Map(
        (profileRows ?? []).map((p) => [p.id, p.plan ?? "free"])
      );

      const grouped = new Map<string, PredictionLeaderboardEntry>();
      data.forEach((row) => {
        const existing = grouped.get(row.user_id);
        const isExact = row.points_awarded >= 58 ? 1 : 0;
        if (existing) {
          existing.points += row.points_awarded;
          existing.exactPodiums += isExact;
          existing.roundsPlayed = (existing.roundsPlayed ?? 1) + 1;
        } else {
          grouped.set(row.user_id, {
            userId: row.user_id,
            nickname: row.user_nickname,
            favoriteTeamId: row.favorite_team_id ?? undefined,
            plan: planMap.get(row.user_id) ?? "free",
            points: row.points_awarded,
            exactPodiums: isExact,
            roundsPlayed: 1,
          });
        }
      });
      return Array.from(grouped.values()).sort((a, b) => b.points - a.points);
    }
  }

  return SEED_LEADERBOARD;
}

export async function submitRacePrediction(
  input: RacePredictionInput,
  fallbackNickname: string,
  favoriteTeamId?: string | null
): Promise<ActionResult> {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        `f1-prediction-${input.raceId}`,
        JSON.stringify(input)
      );
    } catch {
      // Ignore storage errors
    }
  }

  if (!hasSupabaseEnv()) {
    return {};
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to save your official leaderboard entry." };
  }

  const metadata = user.user_metadata as
    | { nickname?: string; favorite_team_id?: string }
    | undefined;
  const nickname =
    metadata?.nickname?.trim() || user.email?.split("@")[0] || fallbackNickname;

  const { error } = await supabase.from("race_predictions").upsert(
    {
      race_id: input.raceId,
      user_id: user.id,
      user_nickname: nickname,
      favorite_team_id: favoriteTeamId ?? metadata?.favorite_team_id ?? null,
      pole_driver_id: input.poleDriverId,
      p1_driver_id: input.p1DriverId,
      p2_driver_id: input.p2DriverId,
      p3_driver_id: input.p3DriverId,
      fastest_lap_driver_id: input.fastestLapDriverId,
    },
    { onConflict: "race_id,user_id" }
  );

  if (error) {
    if (error.message.includes("race_predictions_race_id_fkey")) {
      return {
        error:
          "2027 season races are not seeded in Supabase yet. Run supabase/migrations/20261216000004_2027_season_calendar.sql in Supabase SQL Editor.",
      };
    }
    return { error: error.message };
  }

  return {};
}
