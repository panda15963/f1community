"use client";

import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { useI18n } from "@/stores/localeStore";
import type { Team } from "../types/team";
import { TeamCard } from "./TeamCard";

interface TeamListProps {
  teams: Team[];
}

export function TeamList({ teams }: TeamListProps) {
  const { t } = useI18n();

  return (
    <div>
      <PageHeader
        eyebrow={t.teams.eyebrow}
        title={t.teams.title}
        description={t.teams.description}
      />

      {teams.length === 0 ? (
        <EmptyState
          title={t.teams.emptyTitle}
          description={t.teams.emptyDesc}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {teams.map((team, idx) => (
            <TeamCard key={team.id} team={team} rank={idx + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
