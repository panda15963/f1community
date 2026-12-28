"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { GlossaryTerm } from "@/features/guide/data/f1GuideData";
import type { F1MajorIncident } from "@/features/history/data/f1HistoryData";
import type { F1RulebookEntry } from "@/features/regulations/types/regulation";
import { ROUTES } from "@/lib/constants/routes";
import { SEED_DRIVERS, SEED_RACES, SEED_TEAMS } from "@/lib/data/f1SeedData";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

interface LazyArchiveIndex {
  rules: F1RulebookEntry[];
  incidents: F1MajorIncident[];
  glossary: GlossaryTerm[];
}

let cachedArchiveIndex: LazyArchiveIndex | null = null;

interface SearchResultItem {
  id: string;
  group: "pages" | "drivers" | "teams" | "races" | "regulations" | "history" | "glossary";
  title: string;
  subtitle: string;
  href: string;
  badge?: string;
}

const GROUP_META: Record<
  SearchResultItem["group"],
  { ko: string; en: string }
> = {
  pages: { ko: "바로가기 페이지", en: "Pages" },
  drivers: { ko: "2026 드라이버", en: "2026 Drivers" },
  teams: { ko: "컨스트럭터 팀", en: "Constructors" },
  races: { ko: "그랑프리 · 서킷", en: "Races & Circuits" },
  regulations: { ko: "FIA 공식 규정", en: "FIA Regulations" },
  history: { ko: "역대 사고 · 역사", en: "History & Accidents" },
  glossary: { ko: "F1 용어 사전", en: "Glossary" },
};

export function GlobalSearchButton() {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [archiveIndex, setArchiveIndex] = useState<LazyArchiveIndex | null>(
    () => cachedArchiveIndex
  );
  const inputRef = useRef<HTMLInputElement>(null);

  const closeModal = () => {
    setOpen(false);
    setQuery("");
    setSelectedIndex(0);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => {
          if (prev) {
            setQuery("");
            setSelectedIndex(0);
          }
          return !prev;
        });
      }
      if (event.key === "Escape") {
        setOpen(false);
        setQuery("");
        setSelectedIndex(0);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    let active = true;
    if (!cachedArchiveIndex) {
      void Promise.all([
        import("@/features/regulations/data/f1CompleteRulebook"),
        import("@/features/history/data/f1HistoryData"),
        import("@/features/history/data/f1HistoryExpandedData"),
        import("@/features/guide/data/f1GuideData"),
      ]).then(([rbMod, hMod, hExpMod, gMod]) => {
        cachedArchiveIndex = {
          rules: rbMod.F1_COMPLETE_RULEBOOK,
          incidents: [
            ...hMod.F1_MAJOR_INCIDENTS,
            ...hExpMod.F1_ADDITIONAL_INCIDENTS,
          ],
          glossary: gMod.F1_GLOSSARY_TERMS,
        };
        if (active) setArchiveIndex(cachedArchiveIndex);
      });
    }
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [open]);

  const quickPages: SearchResultItem[] = useMemo(
    () => [
      { id: "pg-live", group: "pages", title: isKo ? "라이브 타이밍 & 워치 파티" : "Live Timing & Watch Party", subtitle: "/live · OpenF1 실시간 타워 + 채팅", href: ROUTES.live, badge: "LIVE" },
      { id: "pg-fantasy", group: "pages", title: isKo ? "F1 판타지 리그 ($100M 팀 빌더)" : "F1 Fantasy League ($100M Builder)", subtitle: "/fantasy · 드라이버 5 + 팀 2 조합", href: ROUTES.fantasy, badge: "NEW" },
      { id: "pg-arcade", group: "pages", title: isKo ? "F1 아케이드 (스타트 반응속도 · 퀴즈)" : "F1 Arcade (Lights Out & Quiz)", subtitle: "/arcade · 리액션 테스트 & 24문제 퀴즈", href: ROUTES.arcade, badge: "PLAY" },
      { id: "pg-compare", group: "pages", title: isKo ? "H2H 비교 · 팀메이트 맞대결 · 이적 시장" : "H2H Compare, Teammates & Contracts", subtitle: "/compare · 1:1 레이더 + 계약 만료표", href: ROUTES.compare },
      { id: "pg-regulations", group: "pages", title: isKo ? "FIA 공식 전체 규정집 (35개 조항)" : "Complete FIA Rulebook (35 Rules)", subtitle: "/regulations · 실격 검차 · 깃발 10종", href: ROUTES.regulations },
      { id: "pg-history", group: "pages", title: isKo ? "F1 역사 · 역대 사고 39건 · 자동차사" : "F1 History, 39 Accidents & Auto Evolution", subtitle: "/history · 1769–2026 전체 연표", href: ROUTES.history },
      { id: "pg-standings", group: "pages", title: isKo ? "역대 순위 · 통산 기록 명예의 전당" : "Standings & All-Time Records", subtitle: "/standings · 1950–2026 77시즌", href: ROUTES.standings },
      { id: "pg-guide", group: "pages", title: isKo ? "F1 입문 가이드 (F1 101)" : "F1 Basics & Fan Guide", subtitle: "/guide · 중계 · 타이어 · 용어 42선", href: ROUTES.guide },
      { id: "pg-simulator", group: "pages", title: isKo ? "챔피언십 우승 시뮬레이터" : "Championship Simulator", subtitle: "/simulator · 잔여 경기 경우의 수", href: ROUTES.simulator },
      { id: "pg-predictions", group: "pages", title: isKo ? "레이스 승부 예측 & DOTD" : "Race Predictions & DOTD", subtitle: "/predictions · 포디움 예측 랭킹", href: ROUTES.predictions },
      { id: "pg-lounge", group: "pages", title: isKo ? "패독 라운지 (14개 채팅방 & DM)" : "Paddock Lounge & DMs", subtitle: "/lounge · 11개 팀 팬 채팅방", href: ROUTES.lounge },
      { id: "pg-radio", group: "pages", title: isKo ? "팀 무전 & 글로벌 라디오" : "Team Radio & Global Radio", subtitle: "/radio · OpenF1 무전 & Spotify", href: ROUTES.radio },
    ],
    [isKo]
  );

  const results: SearchResultItem[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickPages.slice(0, 8);

    const hits: SearchResultItem[] = [];

    for (const p of quickPages) {
      if (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
      ) {
        hits.push(p);
      }
    }

    for (const d of SEED_DRIVERS) {
      if (
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.teamName.toLowerCase().includes(q) ||
        String(d.number) === q
      ) {
        hits.push({
          id: `drv-${d.id}`,
          group: "drivers",
          title: `#${d.number} ${d.name} (${d.code})`,
          subtitle: `${d.teamName} · ${d.points} pts`,
          href: `${ROUTES.drivers}/${d.id}`,
          badge: d.code,
        });
      }
      if (hits.length >= 24) break;
    }

    for (const team of SEED_TEAMS) {
      if (
        team.name.toLowerCase().includes(q) ||
        team.powerUnit.toLowerCase().includes(q) ||
        team.base.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `team-${team.id}`,
          group: "teams",
          title: team.name,
          subtitle: `${team.powerUnit} · ${team.base}`,
          href: `${ROUTES.teams}/${team.id}`,
          badge: "TEAM",
        });
      }
    }

    for (const r of SEED_RACES) {
      if (
        r.name.toLowerCase().includes(q) ||
        r.circuitName.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `race-${r.id}`,
          group: "races",
          title: `R${r.round} ${r.name}`,
          subtitle: `${r.circuitName} · ${r.raceDate}`,
          href: `${ROUTES.races}/${r.id}`,
          badge: `R${r.round}`,
        });
      }
    }

    for (const rule of archiveIndex?.rules ?? []) {
      if (
        rule.titleKo.toLowerCase().includes(q) ||
        rule.titleEn.toLowerCase().includes(q) ||
        rule.keyRuleKo.toLowerCase().includes(q) ||
        rule.articleRef.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `rule-${rule.id}`,
          group: "regulations",
          title: isKo ? rule.titleKo : rule.titleEn,
          subtitle: isKo ? rule.keyRuleKo : rule.keyRuleEn,
          href: ROUTES.regulations,
          badge: rule.importance === "critical" ? "★ 핵심" : rule.articleRef,
        });
      }
    }

    for (const inc of archiveIndex?.incidents ?? []) {
      if (
        String(inc.year).includes(q) ||
        inc.titleKo.toLowerCase().includes(q) ||
        inc.titleEn.toLowerCase().includes(q) ||
        inc.driversKo.toLowerCase().includes(q) ||
        inc.circuitKo.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `inc-${inc.id}`,
          group: "history",
          title: isKo ? inc.titleKo : inc.titleEn,
          subtitle: `${inc.date} · ${isKo ? inc.circuitKo : inc.circuitEn}`,
          href: ROUTES.history,
          badge: String(inc.year),
        });
      }
    }

    for (const term of archiveIndex?.glossary ?? []) {
      if (
        term.termKo.toLowerCase().includes(q) ||
        term.termEn.toLowerCase().includes(q) ||
        term.descKo.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `term-${term.id}`,
          group: "glossary",
          title: isKo ? `${term.termKo} (${term.termEn})` : term.termEn,
          subtitle: isKo ? term.descKo : term.descEn,
          href: ROUTES.guide,
          badge: "101",
        });
      }
    }

    return hits.slice(0, 18);
  }, [archiveIndex, isKo, query, quickPages]);

  const safeIndex = Math.min(selectedIndex, Math.max(0, results.length - 1));

  const handleNavigate = (href: string) => {
    closeModal();
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={isKo ? "통합 검색 (Ctrl+K)" : "Global Search (Ctrl+K)"}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-f1-border bg-f1-bg-alt px-2 text-f1-text-secondary transition-colors hover:border-f1-red hover:text-f1-text sm:h-9 sm:px-2.5 dark:border-f1-carbon-border dark:bg-f1-carbon-deep dark:text-zinc-300"
      >
        <svg
          className="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span className="hidden text-xs font-semibold lg:inline">
          {isKo ? "검색" : "Search"}
        </span>
        <kbd className="hidden rounded border border-f1-border bg-f1-surface px-1 py-0.5 font-mono text-[9px] font-bold text-f1-text-muted xl:inline dark:border-f1-carbon-border dark:bg-f1-carbon">
          ⌘K
        </kbd>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-black/60 px-3 pt-[max(4rem,var(--f1-safe-top)+2rem)] backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={isKo ? "F1 통합 검색" : "F1 Global Search"}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-f1-border border-t-2 border-t-f1-red bg-f1-surface shadow-2xl dark:border-f1-carbon-border dark:bg-f1-carbon">
            {/* Search Input */}
            <div className="flex items-center gap-2.5 border-b border-f1-border px-4 py-3 dark:border-f1-carbon-border">
              <svg
                className="h-4 w-4 shrink-0 text-f1-red"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSelectedIndex((prev) =>
                      results.length > 0 ? (prev + 1) % results.length : 0
                    );
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSelectedIndex((prev) =>
                      results.length > 0
                        ? (prev - 1 + results.length) % results.length
                        : 0
                    );
                  } else if (e.key === "Enter" && results[safeIndex]) {
                    e.preventDefault();
                    handleNavigate(results[safeIndex].href);
                  }
                }}
                placeholder={
                  isKo
                    ? "드라이버, 팀, 서킷, 규정(플랭크·1.0L), 사고(세나·그로장), 용어(언더컷) 검색..."
                    : "Search drivers, teams, races, FIA rules, accidents, glossary..."
                }
                className="w-full bg-transparent text-sm text-f1-text placeholder:text-f1-text-muted focus:outline-none dark:text-white"
              />
              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded border border-f1-border px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-muted hover:text-f1-text"
              >
                ESC
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <p className="p-8 text-center text-xs text-f1-text-muted">
                  {isKo
                    ? `"${query}"에 해당하는 F1 데이터가 없습니다.`
                    : `No F1 results found for "${query}".`}
                </p>
              ) : (
                <div className="space-y-1">
                  {results.map((item, idx) => {
                    const active = idx === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => handleNavigate(item.href)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                          active
                            ? "bg-f1-red/12 text-f1-text dark:bg-f1-red/20 dark:text-white"
                            : "text-f1-text-secondary hover:bg-f1-bg-alt"
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-display text-xs font-black text-f1-text sm:text-sm dark:text-white">
                              {item.title}
                            </span>
                            <span className="shrink-0 rounded bg-f1-chip px-1.5 py-0.5 font-mono text-[9px] font-bold text-f1-text-muted">
                              {isKo
                                ? GROUP_META[item.group].ko
                                : GROUP_META[item.group].en}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-f1-text-muted">
                            {item.subtitle}
                          </p>
                        </div>
                        {item.badge ? (
                          <span className="shrink-0 rounded border border-f1-red/35 bg-f1-red/10 px-1.5 py-0.5 font-mono text-[10px] font-black text-f1-red">
                            {item.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer hints */}
            <div className="flex items-center justify-between border-t border-f1-border bg-f1-bg-alt px-4 py-2 font-mono text-[10px] text-f1-text-muted dark:border-f1-carbon-border dark:bg-f1-carbon-deep">
              <span>↑↓ {isKo ? "이동" : "Navigate"} · Enter {isKo ? "열기" : "Open"}</span>
              <span>F1 Community · Instant Search</span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
