import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DriverDetailView } from "@/features/driver/components/DriverDetailView";
import { getDrivers } from "@/features/driver/services/driverService";

interface DriverDetailPageProps {
  params: Promise<{ id: string }>;
}

async function DriverDetailLoader({ params }: DriverDetailPageProps) {
  const { id } = await params;
  const drivers = await getDrivers();
  const index = drivers.findIndex((d) => d.id === id);

  if (index === -1) {
    notFound();
  }

  const driver = drivers[index];
  const teammate =
    drivers.find((d) => d.teamId === driver.teamId && d.id !== driver.id) ??
    null;

  return (
    <DriverDetailView driver={driver} rank={index + 1} teammate={teammate} />
  );
}

export default function DriverDetailPage({ params }: DriverDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-tr-2xl border border-f1-border bg-f1-surface" />
      }
    >
      <DriverDetailLoader params={params} />
    </Suspense>
  );
}
