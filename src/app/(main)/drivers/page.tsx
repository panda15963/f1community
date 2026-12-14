import type { Metadata } from "next";
import { DriverList } from "@/features/driver/components/DriverList";
import { getDrivers } from "@/features/driver/services/driverService";

export const metadata: Metadata = {
  title: "Drivers",
};

export default async function DriversPage() {
  const drivers = await getDrivers();

  return <DriverList drivers={drivers} />;
}
