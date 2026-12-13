import { Card } from "@/components/common/Card";
import type { Circuit } from "../types/circuit";

interface CircuitCardProps {
  circuit: Circuit;
}

export function CircuitCard({ circuit }: CircuitCardProps) {
  return (
    <Card>
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {circuit.country} · {circuit.city}
      </p>
      <h2 className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {circuit.name}
      </h2>
      <div className="mt-3 flex items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
        <span>길이 {circuit.lengthKm} km</span>
        <span>랩 수 {circuit.laps}</span>
      </div>
      {circuit.lapRecord ? (
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
          랩 레코드: {circuit.lapRecord}
        </p>
      ) : null}
    </Card>
  );
}
