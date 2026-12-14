"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type { Driver } from "../types/driver";
import { DriverCard } from "./DriverCard";

interface DriverListProps {
  drivers: Driver[];
}

export function DriverList({ drivers }: DriverListProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<string>("all");

  const teamOptions = useMemo(() => {
    const map = new Map<string, string>();
    drivers.forEach((d) => {
      if (!map.has(d.teamId)) map.set(d.teamId, d.teamName);
    });
    return Array.from(map.entries());
  }, [drivers]);

  const rankedDrivers = useMemo(
    () =>
      drivers.map((driver, idx) => ({
        driver,
        rank: idx + 1,
      })),
    [drivers]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rankedDrivers.filter(({ driver }) => {
      const matchesTeam =
        selectedTeam === "all" || driver.teamId === selectedTeam;
      const matchesQuery =
        !q ||
        driver.name.toLowerCase().includes(q) ||
        driver.code.toLowerCase().includes(q) ||
        driver.teamName.toLowerCase().includes(q);
      return matchesTeam && matchesQuery;
    });
  }, [rankedDrivers, query, selectedTeam]);

  return (
    <div>
      <PageHeader
        eyebrow={t.drivers.eyebrow}
        title={t.drivers.title}
        description={t.drivers.description}
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTeam("all")}
            className={cn(
              "cursor-pointer rounded-full px-3 py-1.5 font-display text-xs font-bold transition-colors",
              selectedTeam === "all"
                ? "bg-f1-red text-white"
                : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
            )}
          >
            {t.drivers.allTeams}
          </button>
          {teamOptions.map(([teamId, teamName]) => (
            <button
              key={teamId}
              type="button"
              onClick={() => setSelectedTeam(teamId)}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1.5 font-display text-xs font-bold transition-colors",
                selectedTeam === teamId
                  ? "bg-f1-red text-white"
                  : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {teamName}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.drivers.searchPlaceholder}
          className="w-full rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={t.drivers.emptyTitle}
          description={t.drivers.emptyDesc}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map(({ driver, rank }) => (
            <DriverCard key={driver.id} driver={driver} rank={rank} />
          ))}
        </div>
      )}
    </div>
  );
}
