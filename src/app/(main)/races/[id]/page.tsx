import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCircuitById } from "@/features/circuit/services/circuitService";
import { RaceDetailView } from "@/features/race/components/RaceDetailView";
import { getRaceById } from "@/features/race/services/raceService";

interface RaceDetailPageProps {
  params: Promise<{ id: string }>;
}

async function RaceDetailLoader({ params }: RaceDetailPageProps) {
  const { id } = await params;
  const race = await getRaceById(id);

  if (!race) {
    notFound();
  }

  const circuit = await getCircuitById(race.circuitId);

  return <RaceDetailView race={race} circuit={circuit} />;
}

export default function RaceDetailPage({ params }: RaceDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-tr-2xl border border-f1-border bg-f1-surface" />
      }
    >
      <RaceDetailLoader params={params} />
    </Suspense>
  );
}
