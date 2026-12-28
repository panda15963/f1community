"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/common/Card";
import {
  ENGINE_EVOLUTION_SPECS,
  F1_REGULATION_MILESTONES,
  POINTS_EVOLUTION_SPECS,
  REGULATION_CATEGORY_COLORS,
  REGULATION_DECADES,
  SPEC_2026_COMPARISONS,
} from "@/features/regulations/data/f1RegulationsData";
import {
  F1_COMPLETE_RULEBOOK,
  RULEBOOK_CHAPTERS,
} from "@/features/regulations/data/f1CompleteRulebook";
import {
  BANNED_INNOVATIONS,
  F1_FLAG_RULES,
} from "@/features/regulations/data/f1SportingAndBannedData";
import type {
  RegulationCategory,
  RegulationDecade,
  RegulationImpact,
} from "@/features/regulations/types/regulation";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { CompleteRulebookSection } from "./CompleteRulebookSection";
import {
  BannedTechSection,
  FlagsPenaltiesSection,
  WeekendRaceRulesSection,
} from "./RegulationsExtraTabs";

type RegulationsViewTab =
  | "rulebook"
  | "timeline"
  | "reset2026"
  | "flagsPenalties"
  | "weekendRace"
  | "engines"
  | "pointsSafety"
  | "bannedTech";

const ALL_CATEGORIES: RegulationCategory[] = [
  "powerUnit",
  "aero",
  "safety",
  "points",
  "tiresPit",
  "sporting",
];

const IMPACT_STYLES: Record<RegulationImpact, string> = {
  revolutionary:
    "border-f1-red/40 bg-f1-red/12 text-f1-red dark:border-f1-red/50 dark:bg-f1-red/20",
  safety:
    "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/40 dark:text-emerald-300",
  major:
    "border-f1-border bg-f1-bg-alt text-f1-text-secondary dark:border-f1-carbon-border dark:text-zinc-300",
};

export function RegulationsHubView() {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  const [activeTab, setActiveTab] = useState<RegulationsViewTab>("rulebook");
  const [selectedDecade, setSelectedDecade] = useState<
    RegulationDecade | "all"
  >("all");
  const [selectedCategory, setSelectedCategory] = useState<
    RegulationCategory | "all"
  >("all");
  const [query, setQuery] = useState("");

  const filteredMilestones = useMemo(() => {
    const q = query.trim().toLowerCase();
    return F1_REGULATION_MILESTONES.filter((item) => {
      if (selectedDecade !== "all" && item.decade !== selectedDecade) {
        return false;
      }
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        String(item.year).includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.titleKo.toLowerCase().includes(q) ||
        item.summaryEn.toLowerCase().includes(q) ||
        item.summaryKo.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory, selectedDecade]);

  const groupedByDecade = useMemo(() => {
    const groups: Array<{
      decade: (typeof REGULATION_DECADES)[number];
      items: typeof filteredMilestones;
    }> = [];

    for (const decade of REGULATION_DECADES) {
      const items = filteredMilestones.filter((m) => m.decade === decade.id);
      if (items.length > 0) {
        groups.push({ decade, items });
      }
    }
    return groups;
  }, [filteredMilestones]);

  const safetyMilestones = useMemo(
    () => F1_REGULATION_MILESTONES.filter((m) => m.category === "safety"),
    []
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b-2 border-f1-red pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-xs font-bold tracking-[0.16em] text-f1-red uppercase">
              {t.regulations.eyebrow}
            </span>
            <span className="rounded-full border border-f1-border bg-f1-bg-alt px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              1950–2026 · {F1_REGULATION_MILESTONES.length}{" "}
              {t.regulations.milestoneCountSuffix}
            </span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-f1-text sm:text-4xl">
            {t.regulations.title}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-f1-text-secondary">
            {t.regulations.description}
          </p>
        </div>

        {/* Summary KPI Chips */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded-md border border-f1-red/40 bg-f1-red/10 px-3 py-1.5 font-black text-f1-red">
            ★ {F1_COMPLETE_RULEBOOK.length}{" "}
            {isKo ? `공식 규정 (${RULEBOOK_CHAPTERS.length}대 분야)` : `Rules (${RULEBOOK_CHAPTERS.length} Chapters)`}
          </span>
          <span className="rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-bold text-f1-text">
            {ENGINE_EVOLUTION_SPECS.length} {t.regulations.kpiEngineEras}
          </span>
          <span className="rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-bold text-f1-text">
            {F1_FLAG_RULES.length} {isKo ? "종 공식 깃발" : "Official Flags"}
          </span>
        </div>
      </div>

      {/* Primary View Tabs */}
      <div
        role="tablist"
        aria-label={t.regulations.title}
        className="inline-flex flex-wrap rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold"
      >
        {(
          [
            {
              key: "rulebook" as const,
              label: t.regulations.tabRulebook,
              badge: String(F1_COMPLETE_RULEBOOK.length),
            },
            {
              key: "timeline" as const,
              label: t.regulations.tabTimeline,
              badge: String(F1_REGULATION_MILESTONES.length),
            },
            {
              key: "reset2026" as const,
              label: t.regulations.tab2026Reset,
              badge: "NEW",
            },
            {
              key: "flagsPenalties" as const,
              label: t.regulations.tabFlagsPenalties,
              badge: String(F1_FLAG_RULES.length),
            },
            {
              key: "weekendRace" as const,
              label: t.regulations.tabWeekendRace,
              badge: "GP",
            },
            {
              key: "engines" as const,
              label: t.regulations.tabEngines,
              badge: String(ENGINE_EVOLUTION_SPECS.length),
            },
            {
              key: "pointsSafety" as const,
              label: t.regulations.tabPointsSafety,
              badge: `${POINTS_EVOLUTION_SPECS.length} / ${safetyMilestones.length}`,
            },
            {
              key: "bannedTech" as const,
              label: t.regulations.tabBannedTech,
              badge: String(BANNED_INNOVATIONS.length),
            },
          ] satisfies Array<{
            key: RegulationsViewTab;
            label: string;
            badge: string;
          }>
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
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* ===================== TAB 0: COMPLETE FIA RULEBOOK ===================== */}
      {activeTab === "rulebook" ? <CompleteRulebookSection /> : null}

      {/* ===================== TAB 1: FULL 1950–2026 TIMELINE ===================== */}
      {activeTab === "timeline" ? (
        <div className="space-y-6">
          {/* Filter Controls Card */}
          <Card variant="default" className="space-y-4 p-4 sm:p-5">
            {/* Decade Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                {t.regulations.filterDecade}:
              </span>
              <button
                type="button"
                onClick={() => setSelectedDecade("all")}
                className={cn(
                  "cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-bold transition-colors",
                  selectedDecade === "all"
                    ? "border-f1-red bg-f1-red text-white"
                    : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                )}
              >
                {t.regulations.filterAll} (1950–2026)
              </button>
              {REGULATION_DECADES.map((dec) => {
                const active = selectedDecade === dec.id;
                return (
                  <button
                    key={dec.id}
                    type="button"
                    onClick={() => setSelectedDecade(dec.id)}
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-bold transition-colors",
                      active
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                    )}
                  >
                    {isKo ? dec.labelKo : dec.labelEn}
                  </button>
                );
              })}
            </div>

            {/* Category Pills + Search */}
            <div className="flex flex-col gap-3 border-t border-f1-border pt-3.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                  {t.regulations.filterCategory}:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1 font-display text-xs font-bold transition-colors",
                    selectedCategory === "all"
                      ? "bg-f1-text text-f1-surface dark:bg-white dark:text-f1-carbon"
                      : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
                  )}
                >
                  {t.regulations.filterAll}
                </button>
                {ALL_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  const color = REGULATION_CATEGORY_COLORS[cat];
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-bold transition-colors",
                        active
                          ? "text-white shadow-sm"
                          : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
                      )}
                      style={active ? { backgroundColor: color } : undefined}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: active ? "#FFFFFF" : color,
                        }}
                      />
                      <span>{t.regulations.categories[cat]}</span>
                    </button>
                  );
                })}
              </div>

              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.regulations.searchPlaceholder}
                className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none lg:w-64"
              />
            </div>
          </Card>

          {/* Decade-Grouped Timeline */}
          {groupedByDecade.length === 0 ? (
            <Card variant="default" className="p-10 text-center">
              <p className="text-sm text-f1-text-muted">
                {t.regulations.emptySearch}
              </p>
            </Card>
          ) : (
            <div className="space-y-8">
              {groupedByDecade.map(({ decade, items }) => (
                <section key={decade.id} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="rounded bg-f1-red px-2.5 py-1 font-mono text-xs font-black text-white">
                      {decade.range}
                    </span>
                    <h2 className="font-display text-lg font-black tracking-tight text-f1-text sm:text-xl">
                      {isKo ? decade.labelKo : decade.labelEn}
                    </h2>
                    <span className="h-px flex-1 bg-f1-border" />
                    <span className="font-mono text-xs text-f1-text-muted">
                      {items.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {items.map((item) => {
                      const catColor = REGULATION_CATEGORY_COLORS[item.category];
                      const beforeText = isKo ? item.beforeKo : item.beforeEn;
                      const afterText = isKo ? item.afterKo : item.afterEn;
                      const isKeyMilestone =
                        item.impact === "revolutionary" ||
                        item.impact === "safety";
                      return (
                        <Card
                          key={item.id}
                          variant="team"
                          teamColor={catColor}
                          className={cn(
                            "flex flex-col justify-between p-4 sm:p-5",
                            isKeyMilestone
                              ? "border-2 border-f1-red/30 bg-gradient-to-br from-f1-red/[0.04] via-f1-surface to-f1-surface shadow-sm"
                              : ""
                          )}
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className="rounded px-2 py-0.5 font-mono text-xs font-black text-white tabular-nums"
                                  style={{ backgroundColor: catColor }}
                                >
                                  {item.year}
                                </span>
                                <span className="rounded bg-f1-chip px-2 py-0.5 font-display text-[11px] font-bold tracking-wider text-f1-text-secondary uppercase">
                                  {t.regulations.categories[item.category]}
                                </span>
                              </div>
                              <span
                                className={cn(
                                  "rounded border px-2 py-0.5 font-mono text-[10px] font-black tracking-wider uppercase",
                                  IMPACT_STYLES[item.impact]
                                )}
                              >
                                {isKeyMilestone ? "★ " : ""}
                                {t.regulations.impacts[item.impact]}
                              </span>
                            </div>

                            <h3
                              className={cn(
                                "mt-3 font-display leading-snug text-f1-text",
                                isKeyMilestone
                                  ? "text-base font-black sm:text-lg"
                                  : "text-base font-bold"
                              )}
                            >
                              {isKo ? item.titleKo : item.titleEn}
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
                              {isKo ? item.summaryKo : item.summaryEn}
                            </p>
                          </div>

                          {beforeText || afterText ? (
                            <div className="mt-4 grid grid-cols-1 gap-2 rounded-lg border border-f1-border bg-f1-bg-alt p-3 text-xs sm:grid-cols-2">
                              {beforeText ? (
                                <div>
                                  <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                                    {t.regulations.beforeLabel}
                                  </div>
                                  <div className="mt-0.5 font-medium text-f1-text-secondary">
                                    {beforeText}
                                  </div>
                                </div>
                              ) : null}
                              {afterText ? (
                                <div>
                                  <div className="font-mono text-[10px] font-bold tracking-wider text-f1-red uppercase">
                                    {t.regulations.afterLabel}
                                  </div>
                                  <div className="mt-0.5 font-bold text-f1-text">
                                    {afterText}
                                  </div>
                                </div>
                              ) : null}
                            </div>
                          ) : null}
                        </Card>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* ===================== TAB 2: 2026 REGULATION RESET (2025 vs 2026) ===================== */}
      {activeTab === "reset2026" ? (
        <div className="space-y-6">
          {/* 4 Spotlight Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                color: "#3671C6",
                eyebrow: isKo ? "민첩한 차체" : "NIMBLE CAR",
                value: "768 kg",
                sub: isKo
                  ? "최소 중량 -32 kg · 축거 -200 mm"
                  : "-32 kg Weight · -200 mm Wheelbase",
              },
              {
                color: "#E10600",
                eyebrow: isKo ? "50:50 하이브리드" : "50/50 HYBRID",
                value: "350 kW",
                sub: isKo
                  ? "MGU-K 3배 증강 · MGU-H 완전 폐지"
                  : "MGU-K Tripled · MGU-H Scrapped",
              },
              {
                color: "#D97706",
                eyebrow: isKo ? "가변 공력 · 추월" : "ACTIVE AERO",
                value: "X / Z Mode",
                sub: isKo
                  ? "전·후 윙 가변 + 전기 오버라이드 모드"
                  : "Movable Front/Rear Wings + Override",
              },
              {
                color: "#16A34A",
                eyebrow: isKo ? "탄소중립 연료" : "SUSTAINABLE FUEL",
                value: "100%",
                sub: isKo
                  ? "전량 차세대 탄소중립 합성/바이오 연료"
                  : "100% Advanced Sustainable Fuel",
              },
            ].map((card) => (
              <Card
                key={card.value}
                variant="team"
                teamColor={card.color}
                className="p-5"
              >
                <div
                  className="font-mono text-[11px] font-bold tracking-widest uppercase"
                  style={{ color: card.color }}
                >
                  {card.eyebrow}
                </div>
                <div className="mt-2 font-display text-3xl font-black text-f1-text">
                  {card.value}
                </div>
                <p className="mt-1.5 text-xs text-f1-text-secondary">
                  {card.sub}
                </p>
              </Card>
            ))}
          </div>

          {/* 2025 vs 2026 Comparison Table */}
          <Card variant="default" className="overflow-hidden">
            <div className="border-b border-f1-border bg-f1-bg-alt px-5 py-4">
              <h2 className="font-display text-lg font-black text-f1-text">
                {t.regulations.compare2026Title}
              </h2>
              <p className="mt-0.5 text-xs text-f1-text-secondary">
                {t.regulations.compare2026Subtitle}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-f1-border bg-f1-bg-alt/60 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                    <th className="px-4 py-3">{t.regulations.colItem}</th>
                    <th className="px-4 py-3">{t.regulations.col2025}</th>
                    <th className="px-4 py-3 text-f1-red">
                      {t.regulations.col2026}
                    </th>
                    <th className="w-32 px-4 py-3 text-right">
                      {t.regulations.colDelta}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-f1-border text-sm">
                  {SPEC_2026_COMPARISONS.map((row) => (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-f1-bg-alt/60"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-5 w-1 shrink-0 rounded-full"
                            style={{
                              backgroundColor:
                                REGULATION_CATEGORY_COLORS[row.category],
                            }}
                          />
                          <span className="font-display font-bold text-f1-text">
                            {isKo ? row.metricKo : row.metricEn}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-f1-text-secondary">
                        {isKo ? row.prev2025Ko : row.prev2025En}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-bold text-f1-text">
                        {isKo ? row.next2026Ko : row.next2026En}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span className="inline-block rounded border border-f1-red/40 bg-f1-red/10 px-2 py-0.5 font-mono text-[11px] font-black text-f1-red">
                          {row.deltaBadge}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* ===================== TAB: FLAGS & PENALTIES ===================== */}
      {activeTab === "flagsPenalties" ? <FlagsPenaltiesSection /> : null}

      {/* ===================== TAB: WEEKEND, TYRES, CLOCK & PU LIMITS ===================== */}
      {activeTab === "weekendRace" ? <WeekendRaceRulesSection /> : null}

      {/* ===================== TAB: BANNED TECH HALL OF FAME ===================== */}
      {activeTab === "bannedTech" ? <BannedTechSection /> : null}

      {/* ===================== TAB 3: ENGINE & POWER UNIT EVOLUTION ===================== */}
      {activeTab === "engines" ? (
        <Card variant="default" className="overflow-hidden">
          <div className="border-b border-f1-border bg-f1-bg-alt px-5 py-4">
            <h2 className="font-display text-lg font-black text-f1-text">
              {t.regulations.engineTableTitle}
            </h2>
            <p className="mt-0.5 text-xs text-f1-text-secondary">
              {t.regulations.engineTableSubtitle}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-f1-border bg-f1-bg-alt/60 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                  <th className="w-32 px-4 py-3">{t.regulations.colPeriod}</th>
                  <th className="px-4 py-3">{t.regulations.colArchitecture}</th>
                  <th className="w-40 px-4 py-3">
                    {t.regulations.colDisplacement}
                  </th>
                  <th className="w-36 px-4 py-3">{t.regulations.colOutput}</th>
                  <th className="w-36 px-4 py-3">
                    {t.regulations.colElectricRatio}
                  </th>
                  <th className="px-4 py-3">{t.regulations.colHighlight}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-f1-border text-sm">
                {ENGINE_EVOLUTION_SPECS.map((era) => {
                  const isCurrent = era.id === "eng-2026";
                  return (
                    <tr
                      key={era.id}
                      className={cn(
                        "transition-colors hover:bg-f1-bg-alt/60",
                        isCurrent ? "bg-f1-red/[0.04]" : ""
                      )}
                    >
                      <td className="px-4 py-3.5 font-mono text-xs font-black text-f1-text tabular-nums">
                        {era.period}
                      </td>
                      <td className="px-4 py-3.5 font-display text-xs font-bold text-f1-text">
                        {isKo ? era.architectureKo : era.architectureEn}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-f1-text-secondary">
                        {era.displacement}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-f1-text">
                        {era.peakOutput}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-20 overflow-hidden rounded-full bg-f1-bg-alt">
                            <div
                              className="h-full rounded-full bg-f1-red"
                              style={{ width: `${era.hybridSharePct}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] font-bold text-f1-text-secondary tabular-nums">
                            {era.hybridSharePct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-f1-text-secondary">
                        {isKo ? era.highlightKo : era.highlightEn}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {/* ===================== TAB 4: POINTS SYSTEM & SAFETY ===================== */}
      {activeTab === "pointsSafety" ? (
        <div className="space-y-6">
          {/* Points System Table */}
          <Card variant="default" className="overflow-hidden">
            <div className="border-b border-f1-border bg-f1-bg-alt px-5 py-4">
              <h2 className="font-display text-lg font-black text-f1-text">
                {t.regulations.pointsTableTitle}
              </h2>
              <p className="mt-0.5 text-xs text-f1-text-secondary">
                {t.regulations.pointsTableSubtitle}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-f1-border bg-f1-bg-alt/60 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                    <th className="w-28 px-4 py-3">
                      {t.regulations.colPeriod}
                    </th>
                    <th className="w-24 px-4 py-3 text-center">
                      {t.regulations.colPositions}
                    </th>
                    <th className="px-4 py-3">{t.regulations.colScale}</th>
                    <th className="w-36 px-4 py-3">
                      {t.regulations.colFastestLap}
                    </th>
                    <th className="px-4 py-3">{t.regulations.colNotes}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-f1-border text-sm">
                  {POINTS_EVOLUTION_SPECS.map((row) => {
                    const isCurrent = row.id === "pts-2025";
                    return (
                      <tr
                        key={row.id}
                        className={cn(
                          "transition-colors hover:bg-f1-bg-alt/60",
                          isCurrent ? "bg-f1-red/[0.04]" : ""
                        )}
                      >
                        <td className="px-4 py-3.5 font-mono text-xs font-black text-f1-text tabular-nums">
                          {row.period}
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-xs font-bold text-f1-red">
                          Top {row.scoringPositions}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-bold text-f1-text">
                          {row.scale}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-f1-text-secondary">
                          {isKo ? row.fastestLapKo : row.fastestLapEn}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-f1-text-secondary">
                          {isKo ? row.notesKo : row.notesEn}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Safety Evolution Cards */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-block h-4 w-1.5 rounded-full bg-emerald-500" />
              <h2 className="font-display text-lg font-black text-f1-text">
                {t.regulations.safetySectionTitle}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {safetyMilestones.map((item) => (
                <Card
                  key={item.id}
                  variant="team"
                  teamColor="#16A34A"
                  className="p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-emerald-600 px-2 py-0.5 font-mono text-xs font-black text-white tabular-nums">
                      {item.year}
                    </span>
                    <span className="font-mono text-[10px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                      FIA SAFETY
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-black text-f1-text">
                    {isKo ? item.titleKo : item.titleEn}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary">
                    {isKo ? item.summaryKo : item.summaryEn}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
