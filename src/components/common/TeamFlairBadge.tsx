import { SEED_TEAMS } from "@/lib/data/f1SeedData";
import { cn } from "@/lib/utils/cn";

interface TeamFlairBadgeProps {
  teamId?: string | null;
  compact?: boolean;
  className?: string;
}

const TEAM_LOOKUP = Object.fromEntries(
  SEED_TEAMS.map((team) => [team.id, { name: team.name, color: team.colorHex }])
);

export function TeamFlairBadge({
  teamId,
  compact = false,
  className,
}: TeamFlairBadgeProps) {
  if (!teamId) return null;
  const team = TEAM_LOOKUP[teamId];
  if (!team) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border border-f1-border bg-f1-chip font-display font-bold tracking-wide text-f1-text",
        compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]",
        className
      )}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: team.color }}
      />
      <span>{team.name}</span>
    </span>
  );
}
