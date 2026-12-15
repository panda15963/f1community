import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { DriverList } from "@/features/driver/components/DriverList";
import { getDrivers } from "@/features/driver/services/driverService";

export const metadata: Metadata = {
  title: "Drivers",
};

async function DriversContent() {
  const drivers = await getDrivers();
  return <DriverList drivers={drivers} />;
}

export default function DriversPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <DriversContent />
    </Suspense>
  );
}
