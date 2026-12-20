"use client";

import Link from "next/link";
import { Card } from "@/components/common/Card";
import type { Driver } from "@/features/driver/types/driver";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";
import type { Team } from "../types/team";
import { TeamCarPhoto } from "./TeamCarPhoto";

interface TeamDetailViewProps {
  team: Team;
  rank: number;
  teamDrivers: Driver[];
}

export function TeamDetailView({
  team,
  rank,
  teamDrivers,
}: TeamDetailViewProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <Link
        href={ROUTES.teams}
        className="inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase hover:text-f1-red"
      >
        &larr; {t.detail.backToTeams}
      </Link>

      <Card
        variant="team"
        teamColor={team.colorHex}
        className="relative overflow-hidden p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="rounded px-2.5 py-0.5 font-mono text-xs font-black text-white"
                style={{ backgroundColor: team.colorHex }}
              >
                WCC P{rank}
              </span>
              <span className="rounded bg-f1-chip px-2 py-0.5 font-mono text-xs font-bold text-f1-text-secondary">
                {team.powerUnit} PU
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-black text-f1-text sm:text-4xl">
              {team.name}
            </h1>
            <p className="mt-1 text-sm text-f1-text-secondary">
              {team.fullName}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <div className="font-display text-xs font-bold text-f1-text-muted uppercase">
              2026 WCC
            </div>
            <div className="font-mono text-4xl font-black text-f1-text tabular-nums">
              {team.points}
              <span className="ml-1.5 text-sm font-bold text-f1-text-muted">
                {t.teams.points}
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-6 overflow-hidden rounded-xl border border-f1-border bg-[#15151E]">
          <TeamCarPhoto
            teamId={team.id}
            teamName={team.name}
            primaryColor={team.colorHex}
            className="aspect-[16/6.5]"
            priority
          />
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-f1-border pt-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-f1-text-muted">{t.teams.base}</dt>
            <dd className="mt-1 font-display font-bold text-f1-text">
              {team.base}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-f1-text-muted">
              {t.teams.teamPrincipal}
            </dt>
            <dd className="mt-1 font-display font-bold text-f1-text">
              {team.teamPrincipal}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-f1-text-muted">{t.teams.powerUnit}</dt>
            <dd className="mt-1 font-mono font-bold text-f1-text">
              {team.powerUnit}
            </dd>
          </div>
        </dl>
      </Card>

      {/* Team Drivers Lineup */}
      <div>
        <h2 className="mb-4 font-display text-lg font-black tracking-wide text-f1-text uppercase">
          {t.detail.teamDrivers}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {teamDrivers.map((driver) => {
            const pct = Math.round(
              (driver.points / Math.max(team.points, 1)) * 100
            );
            return (
              <Link
                key={driver.id}
                href={`${ROUTES.drivers}/${driver.id}`}
                className="group block"
              >
                <Card
                  variant="team"
                  teamColor={team.colorHex}
                  className="p-5 transition-transform group-hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-xs font-bold text-f1-text-muted">
                        #{driver.number} · {driver.code}
                      </span>
                      <h3 className="mt-0.5 font-display text-xl font-black text-f1-text group-hover:text-f1-red">
                        {driver.name}
                      </h3>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-2xl font-black text-f1-text tabular-nums">
                        {driver.points}
                      </div>
                      <div className="text-[11px] text-f1-text-muted">
                        {pct}% SHARE
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-f1-chip">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(pct, 100)}%`,
                        backgroundColor: team.colorHex,
                      }}
                    />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
