import type { Metadata } from "next";
import { getDrivers } from "@/features/driver/services/driverService";
import { PredictionHubView } from "@/features/predictions/components/PredictionHubView";
import { getPredictionLeaderboard } from "@/features/predictions/services/predictionService";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";

export const metadata: Metadata = {
  title: "Predictions",
};

export default async function PredictionsPage() {
  const [drivers, races, leaderboard] = await Promise.all([
    getDrivers(),
    getRacesBySeason(CURRENT_F1_SEASON),
    getPredictionLeaderboard(),
  ]);

  const nextRace =
    races.find((r) => r.status === "live" || r.status === "upcoming") ??
    races[races.length - 1];

  return (
    <PredictionHubView
      drivers={drivers}
      nextRace={nextRace}
      initialLeaderboard={leaderboard}
    />
  );
}
