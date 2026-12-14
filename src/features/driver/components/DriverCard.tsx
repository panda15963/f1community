"use client";

import Link from "next/link";
import { Card } from "@/components/common/Card";
import { ROUTES } from "@/lib/constants/routes";
import { TEAM_COLOR_MAP } from "@/lib/data/f1SeedData";
import { useI18n } from "@/stores/localeStore";
import type { Driver } from "../types/driver";

interface DriverCardProps {
  driver: Driver;
  rank?: number;
}

export function DriverCard({ driver, rank }: DriverCardProps) {
  const { t } = useI18n();
  const teamColor = TEAM_COLOR_MAP[driver.teamId] ?? "#E10600";

  return (
    <Link href={`${ROUTES.drivers}/${driver.id}`} className="group block">
      <Card
        variant="team"
        teamColor={teamColor}
        className="relative overflow-hidden p-5 group-hover:-translate-y-0.5"
      >
      <div className="flex items-center justify-between border-b border-f1-border pb-3">
        <div className="flex items-baseline gap-2">
          {rank !== undefined ? (
            <span className="font-display text-2xl font-black text-f1-text">
              {rank}
            </span>
          ) : (
            <span
              className="font-mono text-2xl font-black"
              style={{ color: teamColor }}
            >
              #{driver.number}
            </span>
          )}
          <span className="rounded bg-f1-chip px-1.5 py-0.5 font-mono text-[11px] font-bold text-f1-text-secondary">
            {driver.code}
          </span>
        </div>

        <div className="text-right">
          <div className="font-mono text-xl leading-none font-black text-f1-text tabular-nums">
            {driver.points}
          </div>
          <span className="mt-1 inline-block rounded bg-f1-carbon px-1.5 py-0.5 font-display text-[10px] font-bold tracking-wider text-white uppercase">
            {t.drivers.points}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span
          className="h-11 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: teamColor }}
        />
        <div className="min-w-0">
          <h2 className="truncate font-display text-lg font-black text-f1-text">
            {driver.name}
          </h2>
          <p className="truncate text-xs font-medium text-f1-text-secondary">
            {driver.teamName} · {driver.nationality}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-f1-text-muted">
        <span className="font-mono font-bold">NO. {driver.number}</span>
        <span
          className="h-1.5 w-16 rounded-full opacity-80"
          style={{
            background: `linear-gradient(90deg, ${teamColor}, transparent)`,
          }}
        />
      </div>

      <div className="pointer-events-none absolute -right-1 -bottom-4 font-mono text-7xl font-black text-f1-text opacity-[0.06]">
        {driver.number}
      </div>
    </Card>
    </Link>
  );
}
