"use client";

import Link from "next/link";
import { Card } from "@/components/common/Card";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";
import { getTeamBackers } from "../constants/teamBackers";
import type { Team } from "../types/team";
import { TeamCarPhoto } from "./TeamCarPhoto";
import { TeamLogoBadge } from "./TeamLogoBadge";

interface TeamCardProps {
  team: Team;
}

export function TeamCard({ team }: TeamCardProps) {
  const { t, locale } = useI18n();
  const isKo = locale === "ko";
  const backers = getTeamBackers(team.id);

  return (
    <Link href={`${ROUTES.teams}/${team.id}`} className="group block h-full">
      <Card
        variant="team"
        teamColor={team.colorHex}
        className="relative flex h-full flex-col justify-between overflow-hidden p-5 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg sm:p-6"
      >
        {/* Subtle top-right team color radial wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full opacity-[0.12] blur-3xl transition-opacity duration-300 group-hover:opacity-[0.22]"
          style={{ backgroundColor: team.colorHex }}
        />

        <div>
          {/* Top Header: Formula1.com-style Constructor Identity (no points clutter) */}
          <div className="relative z-10 flex items-center justify-between gap-2 border-b border-f1-border pb-3.5 sm:gap-3">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <span
                className="h-9 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: team.colorHex }}
              />
              <TeamLogoBadge
                teamId={team.id}
                teamName={team.name}
                colorHex={team.colorHex}
                size="md"
              />
              <div className="min-w-0">
                <h2 className="truncate font-display text-lg font-black tracking-tight text-f1-text transition-colors group-hover:text-f1-red sm:text-2xl">
                  {team.name}
                </h2>
                <p className="mt-0.5 truncate text-xs font-medium text-f1-text-secondary">
                  {team.fullName}
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-md border border-f1-border bg-f1-bg-alt px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-secondary uppercase sm:px-2.5 sm:py-1 sm:text-[11px]">
              {team.powerUnit}
            </span>
          </div>

          {/* Centerpiece: Photorealistic Studio F1 Car Photo */}
          <div className="relative z-10 mt-4 overflow-hidden rounded-xl border border-f1-border bg-[#15151E]">
            <TeamCarPhoto
              teamId={team.id}
              teamName={team.name}
              primaryColor={team.colorHex}
            />
          </div>
        </div>

        {/* Bottom 3-Column Pit-Wall Specs + Livery Accent Line */}
        <div className="relative z-10 mt-4">
          <dl className="grid grid-cols-1 gap-3 border-t border-f1-border pt-3.5 text-xs sm:grid-cols-3">
            <div className="min-w-0">
              <dt className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {t.teams.base}
              </dt>
              <dd className="mt-0.5 truncate font-semibold text-f1-text">
                {team.base}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {t.teams.teamPrincipal}
              </dt>
              <dd className="mt-0.5 truncate font-semibold text-f1-text">
                {team.teamPrincipal}
              </dd>
            </div>
            <div className="min-w-0 sm:text-right">
              <dt className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {t.teams.powerUnit}
              </dt>
              <dd className="mt-0.5 truncate font-mono font-bold text-f1-text">
                {team.powerUnit}
              </dd>
            </div>
          </dl>

          {backers ? (
            <div className="mt-3.5 space-y-2 border-t border-f1-border pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[9px] font-bold tracking-wider text-f1-text-muted uppercase">
                  {isKo ? "투자·오너" : "BACKERS"}
                </span>
                {backers.investors.map((inv) => (
                  <span
                    key={inv.name}
                    title={isKo ? inv.roleKo : inv.roleEn}
                    className="rounded border border-f1-border bg-f1-bg-alt px-1.5 py-0.5 font-display text-[10px] font-bold text-f1-text"
                  >
                    {inv.name}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <span className="font-mono text-[9px] font-bold tracking-wider text-f1-text-muted uppercase">
                  {isKo ? "파트너" : "SPONSORS"}
                </span>
                {backers.sponsors.slice(0, 4).map((sp) => (
                  <span
                    key={sp.name}
                    className="rounded bg-f1-chip px-1.5 py-0.5 font-mono text-[10px] font-semibold text-f1-text-secondary"
                    style={
                      sp.tier === "title"
                        ? {
                            borderLeft: `2px solid ${team.colorHex}`,
                          }
                        : undefined
                    }
                  >
                    {sp.name}
                  </span>
                ))}
                {backers.sponsors.length > 4 ? (
                  <span className="font-mono text-[10px] font-bold text-f1-text-muted">
                    +{backers.sponsors.length - 4}
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}

          <div
            className="mt-4 h-1.5 w-full rounded-full opacity-95"
            style={{
              background: `linear-gradient(90deg, ${team.colorHex} 0%, ${team.colorHex}66 55%, transparent 100%)`,
            }}
          />
        </div>
      </Card>
    </Link>
  );
}
