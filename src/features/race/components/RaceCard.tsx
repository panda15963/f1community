"use client";

import Link from "next/link";
import { Card } from "@/components/common/Card";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/formatDate";
import { useI18n } from "@/stores/localeStore";
import type { Race } from "../types/race";

interface RaceCardProps {
  race: Race;
}

export function RaceCard({ race }: RaceCardProps) {
  const { t, dateLocale } = useI18n();
  const isHighlighted = race.status === "live" || race.status === "upcoming";

  return (
    <Link href={`${ROUTES.races}/${race.id}`} className="group block h-full">
      <Card
        variant={isHighlighted ? "red" : "bracket"}
        className="flex h-full flex-col justify-between p-5 group-hover:-translate-y-0.5"
      >
      <div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span
            className={cn(
              "font-mono font-black tracking-wider uppercase",
              isHighlighted ? "text-f1-red" : "text-f1-text-muted"
            )}
          >
            {t.races.round} {String(race.round).padStart(2, "0")}
          </span>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-display text-[11px] font-bold tracking-wider uppercase",
              race.status === "live"
                ? "bg-f1-red text-white"
                : race.status === "upcoming"
                  ? "bg-f1-red/12 text-f1-red"
                  : "bg-f1-chip text-f1-text-secondary"
            )}
          >
            {race.status === "live" ? (
              <span className="f1-live-dot h-1.5 w-1.5 rounded-full bg-white" />
            ) : null}
            {t.races.status[race.status]}
          </span>
        </div>

        <p className="mt-3 font-display text-xs font-bold tracking-[0.12em] text-f1-text-muted uppercase">
          {race.country}
        </p>
        <h2 className="mt-0.5 font-display text-lg font-black text-f1-text">
          {race.name}
        </h2>
        <p className="mt-1 text-xs text-f1-text-secondary">{race.circuitName}</p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-f1-border pt-3 text-xs">
        <time
          dateTime={race.raceDate}
          className="font-mono font-bold text-f1-text tabular-nums"
        >
          {formatDate(race.raceDate, dateLocale)}
        </time>
        <span className="font-mono text-f1-text-muted">{race.season} &rsaquo;</span>
      </div>
    </Card>
    </Link>
  );
}
