import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { getDrivers } from "@/features/driver/services/driverService";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { ChampionshipSimulatorView } from "@/features/simulator/components/ChampionshipSimulatorView";
import { getTeams } from "@/features/team/services/teamService";

export const metadata: Metadata = {
  title: "2026 Championship Simulator | F1 Community",
  description:
    "Simulate remaining 2026 Formula 1 Grand Prix and Sprint rounds to calculate WDC and WCC championship permutations.",
};

async function SimulatorContent() {
  const [drivers, teams, races] = await Promise.all([
    getDrivers(),
    getTeams(),
    getRacesBySeason(2026),
  ]);
  return (
    <ChampionshipSimulatorView drivers={drivers} teams={teams} races={races} />
  );
}

export default function SimulatorPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <SimulatorContent />
    </Suspense>
  );
}
