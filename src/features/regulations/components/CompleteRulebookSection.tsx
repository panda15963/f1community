"use client";

import { Fragment, useMemo, useState } from "react";
import { Card } from "@/components/common/Card";
import {
  F1_COMPLETE_RULEBOOK,
  RULEBOOK_CHAPTERS,
} from "@/features/regulations/data/f1CompleteRulebook";
import type {
  RulebookChapterId,
  RuleImportance,
} from "@/features/regulations/types/regulation";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

/** Safely renders inline **bold** segments without dangerouslySetInnerHTML */
function renderFormattedText(text: string, emphasizeCritical: boolean) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      const content = part.slice(2, -2);
      return (
        <strong
          key={idx}
          className={
            emphasizeCritical
              ? "rounded bg-f1-red/12 px-1 py-0.5 font-extrabold text-f1-text dark:bg-f1-red/20"
              : "font-bold text-f1-text"
          }
        >
          {content}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function CompleteRulebookSection() {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [selectedChapter, setSelectedChapter] = useState<
    RulebookChapterId | "all"
  >("all");
  const [importanceFilter, setImportanceFilter] = useState<
    RuleImportance | "all"
  >("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    let critical = 0;
    let major = 0;
    let standard = 0;
    for (const rule of F1_COMPLETE_RULEBOOK) {
      if (rule.importance === "critical") critical += 1;
      else if (rule.importance === "major") major += 1;
      else standard += 1;
    }
    return {
      total: F1_COMPLETE_RULEBOOK.length,
      critical,
      major,
      standard,
    };
  }, []);

  const filteredRules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return F1_COMPLETE_RULEBOOK.filter((rule) => {
      if (selectedChapter !== "all" && rule.chapter !== selectedChapter) {
        return false;
      }
      if (importanceFilter !== "all" && rule.importance !== importanceFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rule.articleRef.toLowerCase().includes(q) ||
        rule.titleKo.toLowerCase().includes(q) ||
        rule.titleEn.toLowerCase().includes(q) ||
        rule.keyRuleKo.toLowerCase().includes(q) ||
        rule.keyRuleEn.toLowerCase().includes(q) ||
        rule.detailKo.toLowerCase().includes(q) ||
        rule.detailEn.toLowerCase().includes(q)
      );
    });
  }, [importanceFilter, query, selectedChapter]);

  const groupedChapters = useMemo(() => {
    return RULEBOOK_CHAPTERS.map((chapter) => ({
      chapter,
      rules: filteredRules.filter((r) => r.chapter === chapter.id),
    })).filter((g) => g.rules.length > 0);
  }, [filteredRules]);

  return (
    <div className="space-y-6">
      {/* Importance Legend & Quick Toggle Strip */}
      <Card
        variant="default"
        className="space-y-4 border-2 border-f1-red/25 bg-gradient-to-r from-f1-red/[0.04] via-f1-surface to-f1-surface p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-f1-red px-2 py-0.5 font-mono text-[10px] font-black tracking-wider text-white uppercase">
                {isKo ? "FIA 통합 규정집 전체" : "COMPLETE FIA RULEBOOK"}
              </span>
              <span className="font-mono text-xs font-bold text-f1-text-secondary">
                {RULEBOOK_CHAPTERS.length} {isKo ? "대분류 · 총" : "CHAPTERS ·"}{" "}
                {counts.total} {isKo ? "개 공식 규정" : "OFFICIAL RULES"}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
              {isKo ? (
                <>
                  경기 운영·주행 매너·피트/타이어·실격 검차·파워유닛/안전·재정/라이선스까지{" "}
                  <strong className="font-extrabold text-f1-text">
                    F1의 모든 공식 규정
                  </strong>
                  을 한곳에 모았습니다.{" "}
                  <strong className="rounded bg-f1-red/12 px-1 py-0.5 font-extrabold text-f1-red">
                    ★ 핵심 · 필수 규정
                  </strong>
                  은 붉은 강조 테두리와 굵은 핵심 조항 박스로 구분되어 있습니다.
                </>
              ) : (
                <>
                  Every official FIA Formula 1 regulation across sporting, driving
                  standards, pit/tyres, scrutineering, technical, and financial
                  rules.{" "}
                  <strong className="rounded bg-f1-red/12 px-1 py-0.5 font-extrabold text-f1-red">
                    ★ CRITICAL RULES
                  </strong>{" "}
                  (auto-DSQ, race bans, and race-deciding rules) are highlighted
                  with bold callouts and red borders.
                </>
              )}
            </p>
          </div>

          {/* Importance Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setImportanceFilter("all")}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1.5 font-display text-xs font-bold transition-colors",
                importanceFilter === "all"
                  ? "border-f1-text bg-f1-text text-f1-surface dark:border-white dark:bg-white dark:text-f1-carbon"
                  : "border-f1-border bg-f1-surface text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {isKo ? `전체 (${counts.total})` : `All (${counts.total})`}
            </button>
            <button
              type="button"
              onClick={() =>
                setImportanceFilter(
                  importanceFilter === "critical" ? "all" : "critical"
                )
              }
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1.5 font-display text-xs font-black transition-colors",
                importanceFilter === "critical"
                  ? "border-f1-red bg-f1-red text-white shadow-sm"
                  : "border-f1-red/50 bg-f1-red/10 text-f1-red hover:bg-f1-red/20"
              )}
            >
              {isKo
                ? `★ 핵심 규정만 (${counts.critical})`
                : `★ Critical Only (${counts.critical})`}
            </button>
            <button
              type="button"
              onClick={() =>
                setImportanceFilter(
                  importanceFilter === "major" ? "all" : "major"
                )
              }
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1.5 font-display text-xs font-bold transition-colors",
                importanceFilter === "major"
                  ? "border-amber-600 bg-amber-600 text-white"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
              )}
            >
              {isKo ? `주요 (${counts.major})` : `Major (${counts.major})`}
            </button>
            <button
              type="button"
              onClick={() =>
                setImportanceFilter(
                  importanceFilter === "standard" ? "all" : "standard"
                )
              }
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1.5 font-display text-xs font-bold transition-colors",
                importanceFilter === "standard"
                  ? "border-zinc-600 bg-zinc-700 text-white"
                  : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {isKo ? `일반 (${counts.standard})` : `Standard (${counts.standard})`}
            </button>
          </div>
        </div>

        {/* Chapter Filter + Search */}
        <div className="flex flex-col gap-3 border-t border-f1-border pt-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedChapter("all")}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 font-display text-xs font-bold transition-colors",
                selectedChapter === "all"
                  ? "bg-f1-red text-white shadow-sm"
                  : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {isKo ? "전체 챕터" : "All Chapters"}
            </button>
            {RULEBOOK_CHAPTERS.map((ch) => {
              const active = selectedChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChapter(ch.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-bold transition-colors",
                    active
                      ? "text-white shadow-sm"
                      : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
                  )}
                  style={active ? { backgroundColor: ch.color } : undefined}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: active ? "#FFFFFF" : ch.color }}
                  />
                  <span>
                    {ch.code}{" "}
                    {isKo
                      ? ch.titleKo.split("·")[0].trim()
                      : ch.titleEn.split(",")[0].trim()}
                  </span>
                </button>
              );
            })}
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isKo
                ? "실격, 1.0L, 플랭크, 트랙 리미트, 커퓨, 80km/h 검색..."
                : "Search DSQ, plank, 1.0L, track limits, curfew..."
            }
            className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none lg:w-72"
          />
        </div>
      </Card>

      {/* Rulebook Chapters */}
      {groupedChapters.length === 0 ? (
        <Card variant="default" className="p-10 text-center">
          <p className="text-sm text-f1-text-muted">
            {isKo
              ? "검색 조건에 일치하는 규정이 없습니다."
              : "No regulations match your current search or filter."}
          </p>
        </Card>
      ) : (
        <div className="space-y-8">
          {groupedChapters.map(({ chapter, rules }) => {
            const criticalInChapter = rules.filter(
              (r) => r.importance === "critical"
            ).length;
            return (
              <section key={chapter.id} className="space-y-3.5">
                {/* Chapter Header */}
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className="rounded px-2.5 py-1 font-mono text-xs font-black text-white"
                      style={{ backgroundColor: chapter.color }}
                    >
                      {chapter.code}
                    </span>
                    <h2 className="font-display text-lg font-black tracking-tight text-f1-text sm:text-xl">
                      {isKo ? chapter.titleKo : chapter.titleEn}
                    </h2>
                    {criticalInChapter > 0 ? (
                      <span className="rounded-full border border-f1-red/40 bg-f1-red/12 px-2 py-0.5 font-mono text-[10px] font-black text-f1-red">
                        ★ {isKo ? `핵심 ${criticalInChapter}건` : `${criticalInChapter} CRITICAL`}
                      </span>
                    ) : null}
                  </div>
                  <span className="font-mono text-xs text-f1-text-muted">
                    {rules.length} {isKo ? "개 조항" : "RULES"}
                  </span>
                </div>
                <p className="text-xs text-f1-text-secondary">
                  {isKo ? chapter.subtitleKo : chapter.subtitleEn}
                </p>

                {/* Rule Cards */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {rules.map((rule) => {
                    const isCritical = rule.importance === "critical";
                    const isMajor = rule.importance === "major";
                    const alertTag = isKo ? rule.alertTagKo : rule.alertTagEn;
                    const consequence = isKo
                      ? rule.consequenceKo
                      : rule.consequenceEn;

                    return (
                      <div
                        key={rule.id}
                        className={cn(
                          "flex flex-col justify-between rounded-xl p-4 transition-all sm:p-5",
                          isCritical
                            ? "border-2 border-f1-red/50 border-l-[6px] border-l-f1-red bg-gradient-to-br from-f1-red/[0.06] via-f1-surface to-f1-surface shadow-md dark:from-f1-red/[0.12]"
                            : isMajor
                              ? "border border-f1-border border-l-4 bg-f1-surface shadow-xs"
                              : "border border-f1-border/80 bg-f1-surface/90"
                        )}
                        style={
                          isMajor
                            ? { borderLeftColor: chapter.color }
                            : undefined
                        }
                      >
                        <div>
                          {/* Top Metadata Row */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {isCritical ? (
                                <span className="inline-flex items-center gap-1 rounded bg-f1-red px-2 py-0.5 font-mono text-[10px] font-black tracking-wider text-white uppercase shadow-xs">
                                  ★ {isKo ? "핵심 규정" : "CRITICAL"}
                                </span>
                              ) : isMajor ? (
                                <span className="inline-flex items-center rounded border border-amber-500/40 bg-amber-500/12 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-amber-700 uppercase dark:text-amber-300">
                                  {isKo ? "주요 규정" : "MAJOR"}
                                </span>
                              ) : (
                                <span className="inline-flex items-center rounded border border-f1-border bg-f1-bg-alt px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                                  {isKo ? "일반 규정" : "STANDARD"}
                                </span>
                              )}

                              {alertTag ? (
                                <span className="rounded border border-f1-red/40 bg-f1-red/12 px-2 py-0.5 font-mono text-[10px] font-black text-f1-red uppercase">
                                  {alertTag}
                                </span>
                              ) : null}
                            </div>

                            <span className="font-mono text-[10px] font-bold text-f1-text-muted">
                              {rule.articleRef}
                            </span>
                          </div>

                          {/* Title */}
                          <h3
                            className={cn(
                              "mt-3 font-display leading-snug text-f1-text",
                              isCritical
                                ? "text-base font-black sm:text-lg"
                                : isMajor
                                  ? "text-base font-extrabold"
                                  : "text-sm font-bold sm:text-base"
                            )}
                          >
                            {isKo ? rule.titleKo : rule.titleEn}
                          </h3>

                          {/* Highlighted Golden Rule Callout */}
                          <div
                            className={cn(
                              "mt-2.5 rounded-lg border-l-[3px] px-3 py-2 text-xs leading-relaxed",
                              isCritical
                                ? "border-l-f1-red bg-f1-red/10 font-extrabold text-f1-text dark:bg-f1-red/18"
                                : isMajor
                                  ? "border-l-amber-500 bg-amber-500/8 font-bold text-f1-text"
                                  : "border-l-f1-border bg-f1-bg-alt font-semibold text-f1-text-secondary"
                            )}
                          >
                            {isKo ? rule.keyRuleKo : rule.keyRuleEn}
                          </div>

                          {/* Detailed Body with **bold** highlights */}
                          <p className="mt-3 text-xs leading-relaxed text-f1-text-secondary sm:text-[13px]">
                            {renderFormattedText(
                              isKo ? rule.detailKo : rule.detailEn,
                              isCritical
                            )}
                          </p>
                        </div>

                        {/* Optional Real-World Consequence / Example */}
                        {consequence ? (
                          <div className="mt-3.5 rounded-md border border-f1-red/30 bg-f1-bg-alt px-3 py-2 text-[11px] font-bold text-f1-text">
                            <span className="font-mono text-[10px] font-black tracking-wider text-f1-red uppercase">
                              {isKo ? "실전 적용 · 사례: " : "ENFORCEMENT: "}
                            </span>
                            {consequence}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
