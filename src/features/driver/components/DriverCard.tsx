"use client";

import Link from "next/link";
import { Card } from "@/components/common/Card";
import { ROUTES } from "@/lib/constants/routes";
import { TEAM_COLOR_MAP } from "@/lib/data/f1SeedData";
import type { Driver } from "../types/driver";
import { DriverPortrait } from "./DriverPortrait";

interface DriverCardProps {
  driver: Driver;
}

function splitDriverName(fullName: string): { first: string; last: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return { first: "", last: fullName };
  return {
    first: parts.slice(0, -1).join(" "),
    last: parts[parts.length - 1],
  };
}

export function DriverCard({ driver }: DriverCardProps) {
  const teamColor = TEAM_COLOR_MAP[driver.teamId] ?? "#E10600";
  const { first, last } = splitDriverName(driver.name);

  return (
    <Link href={`${ROUTES.drivers}/${driver.id}`} className="group block h-full">
      <Card
        variant="team"
        teamColor={teamColor}
        className="relative flex h-full min-h-[210px] overflow-hidden p-0 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg"
      >
        {/* Team color atmospheric wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.1] transition-opacity duration-300 group-hover:opacity-[0.18] dark:opacity-[0.16] dark:group-hover:opacity-[0.26]"
          style={{
            background: `linear-gradient(115deg, ${teamColor} 0%, transparent 62%)`,
          }}
        />

        {/* Giant background racing number watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-5 left-3 font-mono text-[104px] leading-none font-black text-f1-text opacity-[0.05] select-none"
        >
          {driver.number}
        </div>

        {/* Left Column: Formula1.com-style Driver Identity (no points clutter) */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between p-5 pr-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-f1-chip px-1.5 py-0.5 font-mono text-[10px] font-black tracking-wider text-f1-text-secondary uppercase">
                {driver.nationality}
              </span>
              <span className="font-mono text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                {driver.code}
              </span>
            </div>

            <div className="mt-3 flex items-stretch gap-2.5">
              <span
                className="w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: teamColor }}
              />
              <div className="min-w-0">
                {first ? (
                  <div className="truncate font-display text-sm font-semibold text-f1-text-secondary">
                    {first}
                  </div>
                ) : null}
                <h2 className="truncate font-display text-2xl leading-tight font-black tracking-tight text-f1-text uppercase transition-colors group-hover:text-f1-red">
                  {last}
                </h2>
              </div>
            </div>

            <p className="mt-2.5 truncate pl-4 text-xs font-bold text-f1-text-secondary">
              {driver.teamName}
            </p>
          </div>

          <div className="mt-5 flex items-baseline gap-1.5">
            <span
              className="font-mono text-3xl leading-none font-black tabular-nums"
              style={{ color: teamColor }}
            >
              {driver.number}
            </span>
          </div>
        </div>

        {/* Right Column: Official Driver Portrait Stage */}
        <div className="f1-telemetry-grid relative z-10 w-36 shrink-0 self-end pt-3 sm:w-44">
          <div className="h-[195px] w-full">
            <DriverPortrait
              name={driver.name}
              code={driver.code}
              number={driver.number}
              teamColor={teamColor}
              imageUrl={driver.imageUrl}
            />
          </div>
        </div>

        {/* Bottom team livery bar */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1"
          style={{
            background: `linear-gradient(90deg, ${teamColor} 0%, ${teamColor}66 65%, transparent 100%)`,
          }}
        />
      </Card>
    </Link>
  );
}
