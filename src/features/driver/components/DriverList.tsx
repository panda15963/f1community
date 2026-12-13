import { EmptyState } from "@/components/common/EmptyState";
import type { Driver } from "../types/driver";
import { DriverCard } from "./DriverCard";

interface DriverListProps {
  drivers: Driver[];
}

export function DriverList({ drivers }: DriverListProps) {
  if (drivers.length === 0) {
    return (
      <EmptyState
        title="등록된 드라이버 정보가 없습니다"
        description="시즌 드라이버 데이터가 연동되면 이곳에 표시됩니다."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {drivers.map((driver) => (
        <DriverCard key={driver.id} driver={driver} />
      ))}
    </div>
  );
}
