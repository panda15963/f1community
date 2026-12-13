import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { DriverList } from "@/features/driver/components/DriverList";
import { getDrivers } from "@/features/driver/services/driverService";

export const metadata: Metadata = {
  title: "드라이버",
};

export default async function DriversPage() {
  const drivers = await getDrivers();

  return (
    <div>
      <PageHeader
        title="드라이버"
        description="F1 드라이버 라인업과 시즌 챔피언십 포인트 현황입니다."
      />
      <DriverList drivers={drivers} />
    </div>
  );
}
