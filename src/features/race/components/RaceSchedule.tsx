import { EmptyState } from "@/components/common/EmptyState";
import type { Race } from "../types/race";
import { RaceCard } from "./RaceCard";

interface RaceScheduleProps {
  races: Race[];
}

export function RaceSchedule({ races }: RaceScheduleProps) {
  if (races.length === 0) {
    return (
      <EmptyState
        title="등록된 레이스 일정이 없습니다"
        description="시즌 그랑프리 일정이 연동되면 이곳에 표시됩니다."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {races.map((race) => (
        <RaceCard key={race.id} race={race} />
      ))}
    </div>
  );
}
