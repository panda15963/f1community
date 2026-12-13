import { Card } from "@/components/common/Card";
import { formatDate } from "@/lib/utils/formatDate";
import type { Race } from "../types/race";

interface RaceCardProps {
  race: Race;
}

export function RaceCard({ race }: RaceCardProps) {
  return (
    <Card>
      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>ROUND {race.round}</span>
        <span className="uppercase">{race.status}</span>
      </div>
      <h2 className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {race.name}
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {race.circuitName} · {race.country}
      </p>
      <time
        dateTime={race.raceDate}
        className="mt-3 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
      >
        {formatDate(race.raceDate)}
      </time>
    </Card>
  );
}
