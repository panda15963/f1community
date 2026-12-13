import { Card } from "@/components/common/Card";
import type { Team } from "../types/team";

interface TeamCardProps {
  team: Team;
}

export function TeamCard({ team }: TeamCardProps) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: team.colorHex }}
          />
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {team.name}
          </h2>
        </div>
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {team.points} PTS
        </span>
      </div>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
        {team.fullName}
      </p>
      <dl className="mt-4 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
        <div>거점: {team.base}</div>
        <div>팀 대표: {team.teamPrincipal}</div>
        <div>파워유닛: {team.powerUnit}</div>
      </dl>
    </Card>
  );
}
