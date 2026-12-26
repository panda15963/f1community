"use client";

import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { useI18n } from "@/stores/localeStore";
import type { Team } from "../types/team";
import { F1EcosystemCompanies } from "./F1EcosystemCompanies";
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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>
      )}

      <F1EcosystemCompanies />
    </div>
  );
}
