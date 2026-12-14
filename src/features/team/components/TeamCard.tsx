"use client";

import Link from "next/link";
import { Card } from "@/components/common/Card";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";
import type { Team } from "../types/team";

interface TeamCardProps {
  team: Team;
  rank?: number;
}

export function TeamCard({ team, rank }: TeamCardProps) {
  const { t } = useI18n();

  return (
    <Link href={`${ROUTES.teams}/${team.id}`} className="group block h-full">
      <Card
        variant="team"
        teamColor={team.colorHex}
        className="flex h-full flex-col justify-between p-5 group-hover:-translate-y-0.5"
      >
      <div>
        <div className="flex items-center justify-between border-b border-f1-border pb-3">
          <div className="flex items-center gap-2.5">
            {rank !== undefined ? (
              <span className="font-display text-2xl font-black text-f1-text">
                {rank}
              </span>
            ) : null}
            <span
              className="h-6 w-1.5 rounded-full"
              style={{ backgroundColor: team.colorHex }}
            />
            <h2 className="font-display text-xl font-black text-f1-text">
              {team.name}
            </h2>
          </div>

          <div className="text-right">
            <div className="font-mono text-xl leading-none font-black text-f1-text tabular-nums">
              {team.points}
            </div>
            <span className="mt-1 inline-block rounded bg-f1-carbon px-1.5 py-0.5 font-display text-[10px] font-bold tracking-wider text-white uppercase">
              {t.teams.points}
            </span>
          </div>
        </div>

        <p className="mt-2.5 text-xs font-medium text-f1-text-secondary">
          {team.fullName}
        </p>

        <dl className="mt-4 space-y-2 border-t border-f1-border pt-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-f1-text-muted">{t.teams.base}</dt>
            <dd className="text-right font-semibold text-f1-text">{team.base}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-f1-text-muted">{t.teams.teamPrincipal}</dt>
            <dd className="text-right font-semibold text-f1-text">
              {team.teamPrincipal}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-f1-text-muted">{t.teams.powerUnit}</dt>
            <dd className="rounded bg-f1-chip px-2 py-0.5 font-mono text-[11px] font-bold text-f1-text">
              {team.powerUnit}
            </dd>
          </div>
        </dl>
      </div>

      <div
        className="mt-5 h-1.5 w-full rounded-full opacity-90"
        style={{
          background: `linear-gradient(90deg, ${team.colorHex}, transparent)`,
        }}
      />
    </Card>
    </Link>
  );
}
