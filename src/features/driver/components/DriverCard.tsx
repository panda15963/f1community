import { Card } from "@/components/common/Card";
import type { Driver } from "../types/driver";

interface DriverCardProps {
  driver: Driver;
}

export function DriverCard({ driver }: DriverCardProps) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-red-600">#{driver.number}</span>
        <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-semibold dark:bg-zinc-800">
          {driver.code}
        </span>
      </div>
      <h2 className="mt-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {driver.name}
      </h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {driver.teamName} · {driver.nationality}
      </p>
      <p className="mt-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {driver.points} PTS
      </p>
    </Card>
  );
}
