"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Card } from "@/components/common/Card";
import {
  ALL_TIME_CONSTRUCTOR_TITLES,
  ALL_TIME_CONSTRUCTOR_WINS,
  ALL_TIME_DRIVER_RECORDS,
  F1_MILESTONE_RECORDS,
  type DriverRecordCategory,
} from "@/features/standings/data/f1AllTimeRecords";
import {
  F1_DECADES,
  F1_HISTORICAL_SEASONS,
  getDecadeForYear,
  getDecadeTopStats,
  getHistoryByDecade,
} from "@/features/standings/data/f1HistoricalArchive";
import {
  FIRST_WCC_SEASON,
  type DecadeDefinition,
  type DecadeId,
  type SeasonStandingsBundle,
} from "@/features/standings/types/standings";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

interface StandingsHubViewProps {
  initialBundle: SeasonStandingsBundle;
}

type StandingsTab = "archive" | "records" | "drivers" | "constructors" | "races";

const DRIVER_RECORD_TABS: Array<{
  id: DriverRecordCategory;
  labelKo: string;
  labelEn: string;
  unitKo: string;
  unitEn: string;
}> = [
  { id: "titles", labelKo: "월드 챔피언십 (WDC)", labelEn: "World Titles", unitKo: "회", unitEn: "titles" },
  { id: "wins", labelKo: "최다 우승", labelEn: "Most Wins", unitKo: "승", unitEn: "wins" },
  { id: "poles", labelKo: "폴 포지션", labelEn: "Pole Positions", unitKo: "폴", unitEn: "poles" },
  { id: "podiums", labelKo: "포디움", labelEn: "Podiums", unitKo: "회", unitEn: "podiums" },
  { id: "fastestLaps", labelKo: "패스티스트 랩", labelEn: "Fastest Laps", unitKo: "회", unitEn: "FL" },
  { id: "starts", labelKo: "GP 최다 출전", labelEn: "GP Starts", unitKo: "전", unitEn: "starts" },
];

const PODIUM_BADGE_STYLES: Record<number, string> = {
  1: "bg-amber-400/20 text-amber-600 border-amber-400/50 dark:text-amber-300",
  2: "bg-zinc-400/20 text-zinc-700 border-zinc-400/50 dark:text-zinc-200",
  3: "bg-orange-500/20 text-orange-700 border-orange-500/40 dark:text-orange-300",
};

export function StandingsHubView({ initialBundle }: StandingsHubViewProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  const [selectedSeason, setSelectedSeason] = useState<number>(
    initialBundle.season
  );
  const [selectedDecade, setSelectedDecade] = useState<DecadeId>(
    getDecadeForYear(initialBundle.season)
  );
  const [showAllDecades, setShowAllDecades] = useState(false);
  const [activeTab, setActiveTab] = useState<StandingsTab>("archive");
  const [archiveQuery, setArchiveQuery] = useState("");
  const [driverRecordCategory, setDriverRecordCategory] =
    useState<DriverRecordCategory>("wins");
  const [cache, setCache] = useState<Record<number, SeasonStandingsBundle>>({
    [initialBundle.season]: initialBundle,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const bundle = cache[selectedSeason] ?? initialBundle;
  const activeDecadeObj: DecadeDefinition =
    F1_DECADES.find((d) => d.id === selectedDecade) ?? F1_DECADES[0];
  const activeDecadeStats = getDecadeTopStats(activeDecadeObj.id);
  const leaderDriverPoints = bundle.drivers[0]?.points ?? 0;
  const leaderTeamPoints = bundle.constructors[0]?.points ?? 0;

  async function loadSeason(
    nextSeason: number,
    options?: { openDriversTab?: boolean }
  ) {
    setSelectedSeason(nextSeason);
    setSelectedDecade(getDecadeForYear(nextSeason));
    setFetchError(null);
    if (options?.openDriversTab) {
      setActiveTab("drivers");
    }

    if (cache[nextSeason]) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/f1/standings?season=${nextSeason}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as SeasonStandingsBundle;
      setCache((prev) => ({ ...prev, [nextSeason]: data }));
    } catch {
      setFetchError(t.standings.loadError);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSelectDecade(decade: DecadeDefinition) {
    setSelectedDecade(decade.id);
    setShowAllDecades(false);
    if (activeTab === "records") {
      setActiveTab("archive");
      return;
    }
    if (activeTab !== "archive") {
      void loadSeason(decade.endYear);
    }
  }

  const visibleDecades: DecadeDefinition[] =
    showAllDecades || archiveQuery.trim().length > 0
      ? F1_DECADES
      : [activeDecadeObj];

  const normalizedArchiveQuery = archiveQuery.trim().toLowerCase();
  const matchingArchiveCount = useMemo(() => {
    if (!normalizedArchiveQuery) return F1_HISTORICAL_SEASONS.length;
    return F1_HISTORICAL_SEASONS.filter(
      (item) =>
        String(item.season).includes(normalizedArchiveQuery) ||
        item.wdcDriver.toLowerCase().includes(normalizedArchiveQuery) ||
        item.wdcTeam.toLowerCase().includes(normalizedArchiveQuery) ||
        (item.wccTeam?.toLowerCase().includes(normalizedArchiveQuery) ?? false)
    ).length;
  }, [normalizedArchiveQuery]);

  const activeDriverLeaderboard = ALL_TIME_DRIVER_RECORDS[driverRecordCategory];
  const activeDriverMeta =
    DRIVER_RECORD_TABS.find((tab) => tab.id === driverRecordCategory) ??
    DRIVER_RECORD_TABS[0];
  const maxDriverRecordVal = Math.max(
    ...activeDriverLeaderboard.map((r) => r.value),
    1
  );
  const maxConstructorTitles = Math.max(
    ...ALL_TIME_CONSTRUCTOR_TITLES.map((r) => r.value),
    1
  );
  const maxConstructorWins = Math.max(
    ...ALL_TIME_CONSTRUCTOR_WINS.map((r) => r.value),
    1
  );

  const sourceBadgeLabel =
    bundle.source === "jolpica"
      ? t.standings.sourceLive
      : bundle.source === "local"
        ? t.standings.sourceArchive
        : t.standings.sourceHistorical;

  return (
    <div className="space-y-6">
      {/* Page Header & Direct Season Jump */}
      <div className="flex flex-col gap-4 border-b-2 border-f1-red pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-xs font-bold tracking-[0.16em] text-f1-red uppercase">
              {t.standings.eyebrow}
            </span>
            <span className="rounded-full border border-f1-border bg-f1-bg-alt px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              1950–2026 · {F1_HISTORICAL_SEASONS.length}{" "}
              {isKo ? "시즌" : "SEASONS"}
            </span>
            {activeTab !== "archive" && activeTab !== "records" ? (
              <span className="rounded-full border border-f1-border bg-f1-bg-alt px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {sourceBadgeLabel}
              </span>
            ) : null}
          </div>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-f1-text sm:text-4xl">
            {activeTab === "archive"
              ? t.standings.archivePageTitle
              : activeTab === "records"
                ? isKo
                  ? "F1 역대 통산 기록 · 명예의 전당"
                  : "F1 All-Time Records & Hall of Fame"
                : `${bundle.season} ${t.standings.title}`}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-f1-text-secondary">
            {t.standings.description}
          </p>
        </div>

        {/* Direct Year Dropdown Grouped by Decade */}
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="standings-season-select"
            className="font-display text-xs font-bold tracking-wider text-f1-text-muted uppercase"
          >
            {t.standings.seasonLabel}
          </label>
          <select
            id="standings-season-select"
            value={selectedSeason}
            onChange={(e) =>
              void loadSeason(Number(e.target.value), {
                openDriversTab:
                  activeTab === "archive" || activeTab === "records",
              })
            }
            disabled={isLoading}
            className="h-10 cursor-pointer rounded-md border border-f1-border bg-f1-surface px-3.5 font-mono text-sm font-bold text-f1-text transition-colors hover:border-f1-red focus:border-f1-red focus:outline-none disabled:opacity-60"
          >
            {F1_DECADES.map((decade) => (
              <optgroup
                key={decade.id}
                label={`${isKo ? decade.labelKo : decade.labelEn} (${decade.rangeLabel})`}
              >
                {decade.years.map((year) => (
                  <option key={year} value={year}>
                    {year} {isKo ? "시즌" : "Season"}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      {/* 10-Year Era (Decade) Navigation Strip */}
      <Card variant="default" className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
            <span className="font-display text-xs font-black tracking-[0.14em] text-f1-text uppercase">
              {t.standings.decadeSelectorTitle}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowAllDecades((prev) => !prev);
              setActiveTab("archive");
            }}
            className={cn(
              "cursor-pointer rounded-md border px-3 py-1 font-display text-[11px] font-bold tracking-wider uppercase transition-colors",
              showAllDecades && activeTab === "archive"
                ? "border-f1-red bg-f1-red text-white"
                : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
            )}
          >
            {showAllDecades && activeTab === "archive"
              ? t.standings.viewingAllDecades
              : t.standings.viewAllDecades}
          </button>
        </div>

        {/* 8 Decade Era Buttons (2020s down to 1950s) */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {F1_DECADES.map((decade) => {
            const isSelected = !showAllDecades && selectedDecade === decade.id;
            return (
              <button
                key={decade.id}
                type="button"
                onClick={() => handleSelectDecade(decade)}
                className={cn(
                  "flex cursor-pointer flex-col items-start rounded-lg border px-3 py-2 text-left transition-all",
                  isSelected
                    ? "border-f1-red bg-f1-red text-white shadow-sm"
                    : "border-f1-border bg-f1-bg-alt text-f1-text hover:border-f1-red/60 hover:bg-f1-surface-hover"
                )}
              >
                <span className="font-display text-sm font-black tracking-tight">
                  {isKo ? decade.labelKo : decade.labelEn}
                </span>
                <span
                  className={cn(
                    "font-mono text-[10px] tabular-nums",
                    isSelected ? "text-white/85" : "text-f1-text-muted"
                  )}
                >
                  {decade.rangeLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Decade Era Summary & Individual Year Pills */}
        {!showAllDecades ? (
          <div className="mt-4 flex flex-col gap-3 border-t border-f1-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-display text-sm font-black text-f1-text">
                  {isKo ? activeDecadeObj.labelKo : activeDecadeObj.labelEn} ·{" "}
                  {isKo
                    ? activeDecadeObj.eraTitleKo
                    : activeDecadeObj.eraTitleEn}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                {activeDecadeStats.topDriver ? (
                  <span className="rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1 text-f1-text-secondary">
                    <strong className="text-f1-text">WDC:</strong>{" "}
                    {activeDecadeStats.topDriver.name} (
                    {activeDecadeStats.topDriver.titles}
                    {isKo ? "회" : "x"})
                  </span>
                ) : null}
                {activeDecadeStats.topConstructor ? (
                  <span className="rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1 text-f1-text-secondary">
                    <strong className="text-f1-text">WCC:</strong>{" "}
                    {activeDecadeStats.topConstructor.name} (
                    {activeDecadeStats.topConstructor.titles}
                    {isKo ? "회" : "x"})
                  </span>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                {t.standings.pickYearLabel}:
              </span>
              {activeDecadeObj.years.map((year) => {
                const isYearActive =
                  selectedSeason === year && activeTab !== "archive";
                return (
                  <button
                    key={year}
                    type="button"
                    onClick={() =>
                      void loadSeason(year, { openDriversTab: true })
                    }
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-bold tabular-nums transition-colors",
                      isYearActive
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-border bg-f1-surface text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                    )}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </Card>

      {/* Primary View Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t.standings.title}
          className="inline-flex flex-wrap rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold"
        >
          {(
            [
              {
                key: "archive" as const,
                label: t.standings.tabDecadeArchive,
                count: showAllDecades
                  ? F1_HISTORICAL_SEASONS.length
                  : activeDecadeObj.years.length,
              },
              {
                key: "records" as const,
                label: isKo ? "역대 통산 기록" : "All-Time Records",
                count: F1_MILESTONE_RECORDS.length,
              },
              {
                key: "drivers" as const,
                label: `${selectedSeason} ${t.standings.tabDrivers}`,
                count: bundle.drivers.length,
              },
              {
                key: "constructors" as const,
                label: `${selectedSeason} ${t.standings.tabConstructors}`,
                count: bundle.constructors.length,
              },
              {
                key: "races" as const,
                label: `${selectedSeason} ${t.standings.tabRaceResults}`,
                count: bundle.raceResults.length,
              },
            ] satisfies { key: StandingsTab; label: string; count: number }[]
          ).map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-md px-3.5 py-2 tracking-wider uppercase transition-colors",
                  isActive
                    ? "bg-f1-red text-white shadow-sm"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-f1-surface text-f1-text-muted"
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="flex items-center gap-2 font-mono text-xs text-f1-text-muted">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-f1-red border-t-transparent" />
            <span>{t.standings.loadingSeason}</span>
          </div>
        ) : null}
      </div>

      {fetchError ? (
        <div className="rounded-lg border border-f1-red/40 bg-f1-red/10 px-4 py-3 text-sm text-f1-red">
          {fetchError}
        </div>
      ) : null}

      {/* TAB 1: 10-YEAR DECADE ARCHIVE (1950–2026) */}
      {activeTab === "archive" ? (
        <div className="space-y-6">
          {/* Quick Champion / Team Search across all 77 seasons */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="search"
              value={archiveQuery}
              onChange={(e) => setArchiveQuery(e.target.value)}
              placeholder={
                isKo
                  ? "역대 챔피언 · 팀 · 연도 검색 (예: Senna, Ferrari, Verstappen, 1988)..."
                  : "Search champion, team, or year (e.g. Senna, Ferrari, 1988)..."
              }
              className="w-full rounded-md border border-f1-border bg-f1-surface px-3.5 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:max-w-md"
            />
            {normalizedArchiveQuery ? (
              <div className="flex items-center gap-2 font-mono text-xs text-f1-text-muted">
                <span>
                  {isKo
                    ? `전체 77시즌 중 ${matchingArchiveCount}건 일치`
                    : `${matchingArchiveCount} matching seasons across 1950–2026`}
                </span>
                <button
                  type="button"
                  onClick={() => setArchiveQuery("")}
                  className="cursor-pointer font-bold text-f1-red hover:underline"
                >
                  {isKo ? "초기화" : "Clear"}
                </button>
              </div>
            ) : null}
          </div>

          {visibleDecades.map((decade) => {
            const rows = getHistoryByDecade(decade.id).filter((item) => {
              if (!normalizedArchiveQuery) return true;
              return (
                String(item.season).includes(normalizedArchiveQuery) ||
                item.wdcDriver.toLowerCase().includes(normalizedArchiveQuery) ||
                item.wdcTeam.toLowerCase().includes(normalizedArchiveQuery) ||
                (item.wccTeam?.toLowerCase().includes(normalizedArchiveQuery) ??
                  false)
              );
            });
            if (rows.length === 0) return null;
            const stats = getDecadeTopStats(decade.id);
            return (
              <Card key={decade.id} variant="default" className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-f1-border bg-f1-bg-alt px-4 py-3.5 sm:px-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-f1-red px-2 py-0.5 font-mono text-xs font-black text-white">
                        {decade.rangeLabel}
                      </span>
                      <h2 className="font-display text-base font-black tracking-tight text-f1-text sm:text-lg">
                        {isKo ? decade.labelKo : decade.labelEn} —{" "}
                        {isKo ? decade.eraTitleKo : decade.eraTitleEn}
                      </h2>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-f1-text-secondary">
                    {stats.topDriver ? (
                      <span className="rounded border border-f1-border bg-f1-surface px-2 py-0.5">
                        🏆 {stats.topDriver.name} ({stats.topDriver.titles}
                        {isKo ? "회" : "x"})
                      </span>
                    ) : null}
                    {stats.topConstructor ? (
                      <span className="rounded border border-f1-border bg-f1-surface px-2 py-0.5">
                        🏎️ {stats.topConstructor.name} (
                        {stats.topConstructor.titles}
                        {isKo ? "회" : "x"})
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-f1-border bg-f1-bg-alt/60 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                        <th className="w-20 px-4 py-2.5 text-center">
                          {t.standings.colSeason}
                        </th>
                        <th className="px-4 py-2.5">
                          {t.standings.colWdcChampion}
                        </th>
                        <th className="hidden px-4 py-2.5 sm:table-cell">
                          {t.standings.colTeam}
                        </th>
                        <th className="w-20 px-4 py-2.5 text-center">
                          {t.standings.colWins}
                        </th>
                        <th className="w-24 px-4 py-2.5 text-right">
                          {t.standings.colPoints}
                        </th>
                        <th className="px-4 py-2.5">
                          {t.standings.colWccChampion}
                        </th>
                        <th className="w-28 px-4 py-2.5 text-right">
                          {t.standings.colSeasonDetail}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-f1-border text-sm">
                      {rows.map((item) => {
                        const isCurrentSelected =
                          selectedSeason === item.season;
                        return (
                          <tr
                            key={item.season}
                            className={cn(
                              "transition-colors hover:bg-f1-bg-alt/70",
                              isCurrentSelected ? "bg-f1-red/[0.04]" : ""
                            )}
                          >
                            <td className="px-4 py-3 text-center font-mono text-sm font-black text-f1-text tabular-nums">
                              {item.season}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <span
                                  className="h-6 w-1 shrink-0 rounded-full"
                                  style={{ backgroundColor: item.wdcTeamColor }}
                                />
                                <div>
                                  <div className="font-display font-bold text-f1-text">
                                    {item.wdcDriver}
                                  </div>
                                  <div className="font-mono text-[10px] text-f1-text-muted">
                                    {item.wdcNationality}
                                    <span className="sm:hidden">
                                      {" "}
                                      · {item.wdcTeam}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="hidden px-4 py-3 text-xs font-medium text-f1-text-secondary sm:table-cell">
                              {item.wdcTeam}
                            </td>
                            <td className="px-4 py-3 text-center font-mono text-xs font-bold text-f1-text-secondary tabular-nums">
                              {item.wdcWins}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-sm font-black text-f1-text tabular-nums">
                              {item.wdcPoints}
                            </td>
                            <td className="px-4 py-3">
                              {item.wccTeam ? (
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                                      style={{
                                        backgroundColor:
                                          item.wccTeamColor ?? "#E10600",
                                      }}
                                    />
                                    <span className="text-xs font-bold text-f1-text">
                                      {item.wccTeam}
                                    </span>
                                  </div>
                                  {item.wccPoints !== null ? (
                                    <span className="font-mono text-xs text-f1-text-muted tabular-nums">
                                      {item.wccPoints} pts
                                    </span>
                                  ) : null}
                                </div>
                              ) : (
                                <span className="font-mono text-[11px] text-f1-text-muted">
                                  {t.standings.preWccBadge}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  void loadSeason(item.season, {
                                    openDriversTab: true,
                                  })
                                }
                                className="cursor-pointer rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1 font-display text-[11px] font-bold tracking-wider text-f1-text-secondary uppercase transition-colors hover:border-f1-red hover:text-f1-red"
                              >
                                {t.standings.inspectSeason} &rsaquo;
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* TAB 2: F1 ALL-TIME RECORDS & HALL OF FAME (1950–2026) */}
      {activeTab === "records" ? (
        <div className="space-y-6">
          {/* Driver All-Time Top 10 Leaderboards */}
          <Card variant="default" className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-f1-border bg-f1-bg-alt p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
                  <h2 className="font-display text-base font-black tracking-wide text-f1-text uppercase sm:text-lg">
                    {isKo
                      ? "드라이버 역대 통산 랭킹 Top 10 (1950–2026)"
                      : "All-Time Driver Leaderboards Top 10 (1950–2026)"}
                  </h2>
                </div>
                <span className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                  {isKo ? "녹색 배지 = 현역 드라이버" : "Green Badge = Active Driver"}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {DRIVER_RECORD_TABS.map((cat) => {
                  const isSelected = driverRecordCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setDriverRecordCategory(cat.id)}
                      className={cn(
                        "cursor-pointer rounded-md border px-3 py-1.5 font-display text-xs font-bold uppercase transition-colors",
                        isSelected
                          ? "border-f1-red bg-f1-red text-white shadow-xs"
                          : "border-f1-border bg-f1-surface text-f1-text-secondary hover:border-f1-red/50 hover:text-f1-text"
                      )}
                    >
                      {isKo ? cat.labelKo : cat.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-f1-border">
              {activeDriverLeaderboard.map((entry, idx) => {
                const pct = Math.max(
                  8,
                  Math.round((entry.value / maxDriverRecordVal) * 100)
                );
                return (
                  <div
                    key={`${driverRecordCategory}-${entry.name}-${idx}`}
                    className="grid grid-cols-1 gap-2 px-4 py-3 transition-colors hover:bg-f1-bg-alt/60 sm:grid-cols-[44px_1fr_180px] sm:items-center sm:gap-4 sm:px-5"
                  >
                    <div className="flex items-center justify-between sm:justify-center">
                      <span
                        className={cn(
                          "inline-flex h-7 w-7 items-center justify-center rounded border font-mono text-xs font-black",
                          PODIUM_BADGE_STYLES[entry.rank] ??
                            "border-f1-border bg-f1-bg-alt text-f1-text-secondary"
                        )}
                      >
                        {entry.rank}
                      </span>
                      <span className="font-mono text-sm font-black text-f1-text sm:hidden">
                        {entry.valueLabel ?? entry.value}{" "}
                        <span className="text-[11px] font-semibold text-f1-text-muted">
                          {isKo ? activeDriverMeta.unitKo : activeDriverMeta.unitEn}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-7 w-1 shrink-0 rounded-full"
                        style={{ backgroundColor: entry.accentColor }}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-black text-f1-text">
                            {entry.name}
                          </span>
                          <span className="font-mono text-[10px] text-f1-text-muted">
                            {entry.nationality}
                          </span>
                          {entry.active ? (
                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-700 uppercase dark:text-emerald-300">
                              ACTIVE
                            </span>
                          ) : null}
                        </div>
                        <p className="text-[11px] text-f1-text-secondary">
                          {isKo ? entry.eraNoteKo : entry.eraNoteEn}
                        </p>
                      </div>
                    </div>

                    <div className="hidden flex-col items-end gap-1 sm:flex">
                      <div className="font-mono text-sm font-black text-f1-text tabular-nums">
                        {entry.valueLabel ?? entry.value}{" "}
                        <span className="text-[11px] font-semibold text-f1-text-muted">
                          {isKo ? activeDriverMeta.unitKo : activeDriverMeta.unitEn}
                        </span>
                      </div>
                      <div className="h-1.5 w-36 overflow-hidden rounded-full bg-f1-bg-alt">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: entry.accentColor,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Constructor All-Time Titles & GP Wins */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {(
              [
                {
                  id: "wcc-titles",
                  titleKo: "컨스트럭터 챔피언십 최다 우승 (WCC)",
                  titleEn: "All-Time Constructors' Titles (WCC)",
                  unitKo: "회",
                  unitEn: "titles",
                  items: ALL_TIME_CONSTRUCTOR_TITLES,
                  maxVal: maxConstructorTitles,
                },
                {
                  id: "team-wins",
                  titleKo: "컨스트럭터 통산 그랑프리 우승",
                  titleEn: "All-Time Constructor GP Wins",
                  unitKo: "승",
                  unitEn: "wins",
                  items: ALL_TIME_CONSTRUCTOR_WINS,
                  maxVal: maxConstructorWins,
                },
              ] as const
            ).map((board) => (
              <Card key={board.id} variant="default" className="overflow-hidden">
                <div className="border-b border-f1-border bg-f1-bg-alt px-5 py-3.5">
                  <h3 className="font-display text-sm font-black tracking-wide text-f1-text uppercase sm:text-base">
                    {isKo ? board.titleKo : board.titleEn}
                  </h3>
                </div>
                <div className="divide-y divide-f1-border">
                  {board.items.map((team, idx) => {
                    const pct = Math.max(
                      10,
                      Math.round((team.value / board.maxVal) * 100)
                    );
                    return (
                      <div
                        key={`${board.id}-${team.name}-${idx}`}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="w-5 text-center font-mono text-xs font-black text-f1-text-muted">
                            {team.rank}
                          </span>
                          <span
                            className="h-6 w-1 shrink-0 rounded-full"
                            style={{ backgroundColor: team.accentColor }}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate font-display text-sm font-black text-f1-text">
                                {team.name}
                              </span>
                              {team.active ? (
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                              ) : null}
                            </div>
                            <div className="truncate text-[11px] text-f1-text-muted">
                              {isKo ? team.eraNoteKo : team.eraNoteEn}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <span className="font-mono text-xs font-black text-f1-text tabular-nums">
                            {team.valueLabel ?? team.value} {isKo ? board.unitKo : board.unitEn}
                          </span>
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-f1-bg-alt">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: team.accentColor,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>

          {/* 12 Legendary Single-Season, Age & Guinness Records */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="inline-block h-5 w-1.5 bg-f1-red" />
              <h2 className="font-display text-lg font-black tracking-wide text-f1-text uppercase">
                {isKo
                  ? "F1 전설의 대기록 · 최연소/최고령 · 기네스 기록 12선"
                  : "12 Iconic F1 Milestone, Age & World Records"}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {F1_MILESTONE_RECORDS.map((rec) => (
                <Card
                  key={rec.id}
                  variant="team"
                  teamColor={rec.accentColor}
                  className="flex flex-col justify-between p-4 sm:p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded px-2 py-0.5 font-mono text-[10px] font-black text-white uppercase"
                        style={{ backgroundColor: rec.accentColor }}
                      >
                        {isKo ? rec.categoryKo : rec.categoryEn}
                      </span>
                      <span className="font-mono text-sm font-black text-f1-red">
                        {rec.recordValue}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-sm font-black text-f1-text sm:text-base">
                      {isKo ? rec.titleKo : rec.titleEn}
                    </h3>
                    <div className="mt-1 font-display text-xs font-bold text-f1-text-secondary">
                      🏆 {isKo ? rec.holderKo : rec.holderEn}
                    </div>
                  </div>
                  <p className="mt-2.5 border-t border-f1-border pt-2.5 text-[11px] leading-relaxed text-f1-text-muted">
                    {isKo ? rec.detailKo : rec.detailEn}
                  </p>
                </Card>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* Archive-only fallback notice when viewing an older season without live full-grid feed */}
      {activeTab !== "archive" &&
      activeTab !== "records" &&
      bundle.source === "archive" ? (
        <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-4 py-3 text-xs text-f1-text-secondary">
          {t.standings.historicalSummaryNote}
        </div>
      ) : null}

      {/* Top 3 Podium Cards (Drivers / Constructors) */}
      {activeTab === "drivers" && bundle.drivers.length > 0 ? (
        <div
          className={cn(
            "grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-3",
            isLoading ? "opacity-60" : "opacity-100"
          )}
        >
          {bundle.drivers.slice(0, 3).map((driver) => {
            const content = (
              <div
                className="f1-bracket-team relative overflow-hidden bg-f1-surface p-4 transition-transform group-hover:-translate-y-0.5"
                style={{ "--team-color": driver.teamColor } as React.CSSProperties}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center rounded border px-2 py-0.5 font-display text-sm font-black",
                      PODIUM_BADGE_STYLES[driver.position] ??
                        "border-f1-border bg-f1-bg-alt text-f1-text"
                    )}
                  >
                    P{driver.position}
                  </span>
                  <div className="text-right">
                    <div className="font-mono text-2xl font-black text-f1-text tabular-nums">
                      {driver.points}
                    </div>
                    <div className="font-display text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                      {t.home.pts} · {driver.wins} {t.standings.colWins}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <span
                    className="h-9 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: driver.teamColor }}
                  />
                  <div className="min-w-0">
                    <div className="truncate font-display text-base font-black text-f1-text group-hover:text-f1-red">
                      {driver.name}
                    </div>
                    <div className="truncate text-xs text-f1-text-secondary">
                      {driver.teamName}
                    </div>
                  </div>
                </div>

                <div className="pointer-events-none absolute -right-1 -bottom-3 font-mono text-6xl font-black text-f1-text opacity-[0.05]">
                  {driver.number || driver.code}
                </div>
              </div>
            );

            return driver.localDriverId ? (
              <Link
                key={driver.driverId}
                href={`${ROUTES.drivers}/${driver.localDriverId}`}
                className="group block"
              >
                {content}
              </Link>
            ) : (
              <div key={driver.driverId} className="group">
                {content}
              </div>
            );
          })}
        </div>
      ) : null}

      {activeTab === "constructors" && bundle.constructors.length > 0 ? (
        <div
          className={cn(
            "grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-3",
            isLoading ? "opacity-60" : "opacity-100"
          )}
        >
          {bundle.constructors.slice(0, 3).map((team) => {
            const content = (
              <div
                className="f1-bracket-team relative overflow-hidden bg-f1-surface p-4 transition-transform group-hover:-translate-y-0.5"
                style={{ "--team-color": team.teamColor } as React.CSSProperties}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center rounded border px-2 py-0.5 font-display text-sm font-black",
                      PODIUM_BADGE_STYLES[team.position] ??
                        "border-f1-border bg-f1-bg-alt text-f1-text"
                    )}
                  >
                    P{team.position}
                  </span>
                  <div className="text-right">
                    <div className="font-mono text-2xl font-black text-f1-text tabular-nums">
                      {team.points}
                    </div>
                    <div className="font-display text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                      {t.home.pts} · {team.wins} {t.standings.colWins}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <span
                    className="h-9 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: team.teamColor }}
                  />
                  <div className="min-w-0">
                    <div className="truncate font-display text-base font-black text-f1-text group-hover:text-f1-red">
                      {team.name}
                    </div>
                    <div className="truncate text-xs text-f1-text-secondary">
                      {team.nationality}
                    </div>
                  </div>
                </div>

                <div className="pointer-events-none absolute -right-1 -bottom-3 font-mono text-6xl font-black text-f1-text opacity-[0.05]">
                  P{team.position}
                </div>
              </div>
            );

            return team.localTeamId ? (
              <Link
                key={team.teamId}
                href={`${ROUTES.teams}/${team.localTeamId}`}
                className="group block"
              >
                {content}
              </Link>
            ) : (
              <div key={team.teamId} className="group">
                {content}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Main Telemetry Table (Drivers / Constructors / Race Results) */}
      {activeTab !== "archive" && activeTab !== "records" ? (
        <Card
          variant="default"
          className={cn(
            "overflow-hidden transition-opacity",
            isLoading ? "opacity-60" : "opacity-100"
          )}
        >
          {/* DRIVERS STANDINGS TABLE */}
          {activeTab === "drivers" ? (
            bundle.drivers.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-f1-text-muted">
                {t.standings.emptyResults}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-f1-border bg-f1-bg-alt font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                      <th className="w-16 px-4 py-3 text-center">
                        {t.standings.colPos}
                      </th>
                      <th className="px-4 py-3">{t.standings.colDriver}</th>
                      <th className="hidden px-4 py-3 sm:table-cell">
                        {t.standings.colNationality}
                      </th>
                      <th className="px-4 py-3">{t.standings.colTeam}</th>
                      <th className="w-20 px-4 py-3 text-center">
                        {t.standings.colWins}
                      </th>
                      <th className="w-44 px-4 py-3 text-right">
                        {t.standings.colPoints}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-f1-border text-sm">
                    {bundle.drivers.map((row) => {
                      const gap = leaderDriverPoints - row.points;
                      const pct =
                        leaderDriverPoints > 0
                          ? Math.max(
                              4,
                              Math.round((row.points / leaderDriverPoints) * 100)
                            )
                          : 0;

                      return (
                        <tr
                          key={row.driverId}
                          className="transition-colors hover:bg-f1-bg-alt/70"
                        >
                          <td className="px-4 py-3 text-center font-mono text-sm font-black text-f1-text tabular-nums">
                            {row.position}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="h-6 w-1 shrink-0 rounded-full"
                                style={{ backgroundColor: row.teamColor }}
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  {row.localDriverId ? (
                                    <Link
                                      href={`${ROUTES.drivers}/${row.localDriverId}`}
                                      className="font-display font-bold text-f1-text transition-colors hover:text-f1-red"
                                    >
                                      {row.name}
                                    </Link>
                                  ) : (
                                    <span className="font-display font-bold text-f1-text">
                                      {row.name}
                                    </span>
                                  )}
                                  <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-muted">
                                    {row.code}
                                  </span>
                                  {row.number ? (
                                    <span className="hidden font-mono text-[11px] text-f1-text-muted md:inline">
                                      #{row.number}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="hidden px-4 py-3 text-xs text-f1-text-secondary sm:table-cell">
                            {row.nationality}
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-f1-text-secondary">
                            {row.localTeamId ? (
                              <Link
                                href={`${ROUTES.teams}/${row.localTeamId}`}
                                className="transition-colors hover:text-f1-red hover:underline"
                              >
                                {row.teamName}
                              </Link>
                            ) : (
                              row.teamName
                            )}
                          </td>
                          <td className="px-4 py-3 text-center font-mono text-xs font-bold text-f1-text-secondary tabular-nums">
                            {row.wins}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex flex-col items-end gap-1">
                              <div className="flex items-baseline gap-2">
                                <span className="font-mono text-sm font-black text-f1-text tabular-nums">
                                  {row.points}
                                </span>
                                <span className="font-mono text-[10px] text-f1-text-muted tabular-nums">
                                  {gap === 0 ? t.standings.gapLeader : `-${gap}`}
                                </span>
                              </div>
                              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-f1-bg-alt">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: row.teamColor,
                                  }}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : null}

          {/* CONSTRUCTORS STANDINGS TABLE */}
          {activeTab === "constructors" ? (
            bundle.season < FIRST_WCC_SEASON ? (
              <div className="px-6 py-12 text-center text-sm text-f1-text-secondary">
                {t.standings.preWccNotice}
              </div>
            ) : bundle.constructors.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-f1-text-muted">
                {t.standings.emptyResults}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[580px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-f1-border bg-f1-bg-alt font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                      <th className="w-16 px-4 py-3 text-center">
                        {t.standings.colPos}
                      </th>
                      <th className="px-4 py-3">{t.standings.colTeam}</th>
                      <th className="hidden px-4 py-3 sm:table-cell">
                        {t.standings.colNationality}
                      </th>
                      <th className="w-24 px-4 py-3 text-center">
                        {t.standings.colWins}
                      </th>
                      <th className="w-52 px-4 py-3 text-right">
                        {t.standings.colPoints}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-f1-border text-sm">
                    {bundle.constructors.map((row) => {
                      const gap = leaderTeamPoints - row.points;
                      const pct =
                        leaderTeamPoints > 0
                          ? Math.max(
                              4,
                              Math.round((row.points / leaderTeamPoints) * 100)
                            )
                          : 0;

                      return (
                        <tr
                          key={row.teamId}
                          className="transition-colors hover:bg-f1-bg-alt/70"
                        >
                          <td className="px-4 py-3.5 text-center font-mono text-sm font-black text-f1-text tabular-nums">
                            {row.position}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <span
                                className="h-6 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: row.teamColor }}
                              />
                              {row.localTeamId ? (
                                <Link
                                  href={`${ROUTES.teams}/${row.localTeamId}`}
                                  className="font-display font-bold text-f1-text transition-colors hover:text-f1-red"
                                >
                                  {row.name}
                                </Link>
                              ) : (
                                <span className="font-display font-bold text-f1-text">
                                  {row.name}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="hidden px-4 py-3.5 text-xs text-f1-text-secondary sm:table-cell">
                            {row.nationality}
                          </td>
                          <td className="px-4 py-3.5 text-center font-mono text-xs font-bold text-f1-text-secondary tabular-nums">
                            {row.wins}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="flex flex-col items-end gap-1">
                              <div className="flex items-baseline gap-2">
                                <span className="font-mono text-sm font-black text-f1-text tabular-nums">
                                  {row.points}
                                </span>
                                <span className="font-mono text-[10px] text-f1-text-muted tabular-nums">
                                  {gap === 0 ? t.standings.gapLeader : `-${gap}`}
                                </span>
                              </div>
                              <div className="h-1.5 w-32 overflow-hidden rounded-full bg-f1-bg-alt">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: row.teamColor,
                                  }}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : null}

          {/* GRAND PRIX RACE WINNERS TABLE */}
          {activeTab === "races" ? (
            bundle.raceResults.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-f1-text-muted">
                {t.standings.emptyResults}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-f1-border bg-f1-bg-alt font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                      <th className="w-16 px-4 py-3 text-center">
                        {t.standings.colRound}
                      </th>
                      <th className="px-4 py-3">{t.standings.colGrandPrix}</th>
                      <th className="w-28 px-4 py-3">{t.standings.colDate}</th>
                      <th className="px-4 py-3">{t.standings.colWinner}</th>
                      <th className="px-4 py-3">{t.standings.colTeam}</th>
                      <th className="w-20 px-4 py-3 text-center">
                        {t.standings.colLaps}
                      </th>
                      <th className="w-32 px-4 py-3 text-right">
                        {t.standings.colTime}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-f1-border text-sm">
                    {bundle.raceResults.map((race) => (
                      <tr
                        key={`${bundle.season}-r${race.round}`}
                        className="transition-colors hover:bg-f1-bg-alt/70"
                      >
                        <td className="px-4 py-3 text-center font-mono text-xs font-bold text-f1-text-muted tabular-nums">
                          R{String(race.round).padStart(2, "0")}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-display font-bold text-f1-text">
                            {race.raceName}
                          </div>
                          <div className="text-xs text-f1-text-muted">
                            {race.circuitName}
                            {race.country ? ` · ${race.country}` : ""}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-f1-text-secondary tabular-nums">
                          {race.date}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-5 w-1 shrink-0 rounded-full"
                              style={{ backgroundColor: race.teamColor }}
                            />
                            <span className="font-display font-bold text-f1-text">
                              {race.winnerName}
                            </span>
                            <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-muted">
                              {race.winnerCode}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-f1-text-secondary">
                          {race.teamName}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-xs text-f1-text-secondary tabular-nums">
                          {race.laps}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-f1-text-secondary tabular-nums">
                          {race.time}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
