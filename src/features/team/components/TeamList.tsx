import { EmptyState } from "@/components/common/EmptyState";
import type { Team } from "../types/team";
import { TeamCard } from "./TeamCard";

interface TeamListProps {
  teams: Team[];
}

export function TeamList({ teams }: TeamListProps) {
  if (teams.length === 0) {
    return (
      <EmptyState
        title="등록된 팀 정보가 없습니다"
        description="컨스트럭터 데이터가 연동되면 이곳에 표시됩니다."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {teams.map((team) => (
        <TeamCard key={team.id} team={team} />
      ))}
    </div>
  );
}
