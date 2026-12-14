import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDrivers } from "@/features/driver/services/driverService";
import { TeamDetailView } from "@/features/team/components/TeamDetailView";
import { getTeams } from "@/features/team/services/teamService";

interface TeamDetailPageProps {
  params: Promise<{ id: string }>;
}

async function TeamDetailLoader({ params }: TeamDetailPageProps) {
  const { id } = await params;
  const [teams, drivers] = await Promise.all([getTeams(), getDrivers()]);
  const index = teams.findIndex((team) => team.id === id);

  if (index === -1) {
    notFound();
  }

  const team = teams[index];
  const teamDrivers = drivers.filter((driver) => driver.teamId === team.id);

  return (
    <TeamDetailView team={team} rank={index + 1} teamDrivers={teamDrivers} />
  );
}

export default function TeamDetailPage({ params }: TeamDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-tr-2xl border border-f1-border bg-f1-surface" />
      }
    >
      <TeamDetailLoader params={params} />
    </Suspense>
  );
}
