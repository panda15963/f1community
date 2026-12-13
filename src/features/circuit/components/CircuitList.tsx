import { EmptyState } from "@/components/common/EmptyState";
import type { Circuit } from "../types/circuit";
import { CircuitCard } from "./CircuitCard";

interface CircuitListProps {
  circuits: Circuit[];
}

export function CircuitList({ circuits }: CircuitListProps) {
  if (circuits.length === 0) {
    return (
      <EmptyState
        title="등록된 서킷 정보가 없습니다"
        description="F1 서킷 데이터가 연동되면 이곳에 표시됩니다."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {circuits.map((circuit) => (
        <CircuitCard key={circuit.id} circuit={circuit} />
      ))}
    </div>
  );
}
