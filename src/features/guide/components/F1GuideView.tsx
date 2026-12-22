"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Card } from "@/components/common/Card";
import {
  CAR_ANATOMY_PARTS,
  F1_GLOSSARY_TERMS,
  F1_KEY_METRICS,
  PIRELLI_TYRE_COMPOUNDS,
  PIT_STRATEGY_CONCEPTS,
  type GuideGlossaryCategory,
} from "@/features/guide/data/f1GuideData";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

type GuideTab = "overview" | "tyres" | "car" | "glossary";

const GLOSSARY_CATEGORIES: GuideGlossaryCategory[] = [
  "race",
  "strategy",
  "driving",
  "tech",
];

const GLOSSARY_CAT_COLORS: Record<GuideGlossaryCategory, string> = {
  race: "#E10600",
  strategy: "#D97706",
  driving: "#3671C6",
  tech: "#9333EA",
};

const POINTS_TOP10 = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1] as const;

function TyreRingIcon({ code, color }: { code: string; color: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-zinc-950 shadow-sm"
      style={{ boxShadow: `inset 0 0 0 3.5px ${color}` }}
    >
      <span
        className="font-mono text-sm font-black"
        style={{ color }}
      >
        {code}
      </span>
    </div>
  );
}

function LevelDots({ level, color }: { level: number; color: string }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${level} / 5`}>
      {Array.from({ length: 5 }).map((_, idx) => (
        <span
          key={idx}
          className="h-2 w-3.5 rounded-xs"
          style={{
            backgroundColor: idx < level ? color : "var(--f1-chip)",
          }}
        />
      ))}
    </div>
  );
}

export function F1GuideView() {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  const [activeTab, setActiveTab] = useState<GuideTab>("overview");
  const [glossaryCategory, setGlossaryCategory] = useState<
    GuideGlossaryCategory | "all"
  >("all");
  const [query, setQuery] = useState("");

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return F1_GLOSSARY_TERMS.filter((item) => {
      if (glossaryCategory !== "all" && item.category !== glossaryCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.termEn.toLowerCase().includes(q) ||
        item.termKo.toLowerCase().includes(q) ||
        item.descEn.toLowerCase().includes(q) ||
        item.descKo.toLowerCase().includes(q)
      );
    });
  }, [glossaryCategory, query]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b-2 border-f1-red pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-xs font-bold tracking-[0.16em] text-f1-red uppercase">
              {t.guide.eyebrow}
            </span>
            <span className="rounded-full border border-f1-border bg-f1-bg-alt px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              F1 101 · 2026 EDITION
            </span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-f1-text sm:text-4xl">
            {t.guide.title}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-f1-text-secondary">
            {t.guide.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-bold text-f1-text">
            {PIRELLI_TYRE_COMPOUNDS.length} {t.guide.kpiTyres}
          </span>
          <span className="rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-bold text-f1-text">
            {F1_GLOSSARY_TERMS.length} {t.guide.kpiTerms}
          </span>
        </div>
      </div>

      {/* Primary Tabs */}
      <div
        role="tablist"
        aria-label={t.guide.title}
        className="inline-flex flex-wrap rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold"
      >
        {(
          [
            { key: "overview" as const, label: t.guide.tabOverview, badge: "101" },
            {
              key: "tyres" as const,
              label: t.guide.tabTyres,
              badge: String(PIRELLI_TYRE_COMPOUNDS.length),
            },
            {
              key: "car" as const,
              label: t.guide.tabCar,
              badge: String(CAR_ANATOMY_PARTS.length),
            },
            {
              key: "glossary" as const,
              label: t.guide.tabGlossary,
              badge: String(F1_GLOSSARY_TERMS.length),
            },
          ] satisfies Array<{ key: GuideTab; label: string; badge: string }>
        ).map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-md px-3.5 py-2 tracking-wider uppercase transition-colors",
                active
                  ? "bg-f1-red text-white shadow-sm"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
                  active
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

      {/* ===================== TAB 1: WHAT IS F1 & WEEKEND FLOW ===================== */}
      {activeTab === "overview" ? (
        <div className="space-y-6">
          {/* What is F1 + WDC vs WCC */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card variant="red" className="space-y-3 p-5 sm:p-6 lg:col-span-6">
              <span className="inline-block rounded bg-f1-red px-2 py-0.5 font-mono text-[10px] font-black text-white uppercase">
                FORMULA ONE WORLD CHAMPIONSHIP
              </span>
              <h2 className="font-display text-xl font-black text-f1-text sm:text-2xl">
                {isKo
                  ? "포뮬러 1 (Formula 1)이란?"
                  : "What is Formula 1?"}
              </h2>
              <p className="text-sm leading-relaxed text-f1-text-secondary">
                {isKo
                  ? "포뮬러 1(F1)은 국제자동차연맹(FIA)이 주관하는 세계 최고 등급의 오픈휠 싱글시터 모터스포츠입니다. '포뮬러(Formula)'는 모든 참가 팀이 반드시 지켜야 하는 기술·경기 규정집을 뜻하며, 1950년 영국 실버스톤에서 출범해 현재 5대륙 24개 그랑프리 투어로 열립니다."
                  : "Formula 1 is the pinnacle of international single-seater, open-wheel motorsport sanctioned by the FIA. The 'Formula' refers to the strict technical and sporting rulebook every constructor must follow. Launched at Silverstone in 1950, F1 now races 24 Grands Prix across five continents."}
              </p>
            </Card>

            <Card variant="team" teamColor="#D97706" className="p-5 lg:col-span-3">
              <div className="font-mono text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
                WDC · DRIVERS
              </div>
              <h3 className="mt-1 font-display text-base font-black text-f1-text">
                {isKo ? "드라이버 챔피언십" : "Drivers' Championship"}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary">
                {isKo
                  ? "22명의 드라이버가 매 경기 획득한 개인 포인트를 시즌 전체 합산해 세계 최고의 드라이버 1명을 가립니다. 챔피언은 다음 시즌 등번호 #1을 사용할 권리를 얻습니다."
                  : "All 22 drivers compete individually across the season; the highest scorer is crowned World Drivers' Champion and earns the right to race with #1."}
              </p>
            </Card>

            <Card variant="team" teamColor="#3671C6" className="p-5 lg:col-span-3">
              <div className="font-mono text-[11px] font-bold tracking-widest text-blue-600 uppercase dark:text-blue-400">
                WCC · CONSTRUCTORS
              </div>
              <h3 className="mt-1 font-display text-base font-black text-f1-text">
                {isKo ? "컨스트럭터 챔피언십" : "Constructors' Championship"}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary">
                {isKo
                  ? "각 팀 소속 2명 드라이버의 점수를 모두 합산해 최고의 머신·팀을 가립니다. WCC 순위에 따라 수억 달러 규모의 F1 상금과 다음 시즌 풍동 개발 시간(ATR)이 배분됩니다."
                  : "Combines the points of both drivers from each of the 11 teams. WCC rankings determine hundreds of millions in prize money and next year's wind-tunnel handicap."}
              </p>
            </Card>
          </div>

          {/* 6 Headline KPI Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {F1_KEY_METRICS.map((m) => (
              <Card key={m.id} variant="team" teamColor={m.color} className="p-4">
                <div
                  className="font-mono text-[10px] font-bold tracking-wider uppercase"
                  style={{ color: m.color }}
                >
                  {isKo ? m.labelKo : m.labelEn}
                </div>
                <div className="mt-1.5 font-display text-xl font-black text-f1-text sm:text-2xl">
                  {m.value}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-f1-text-secondary">
                  {isKo ? m.subKo : m.subEn}
                </p>
              </Card>
            ))}
          </div>

          {/* 3-Day Grand Prix Flow + 22-Car Knockout Qualifying */}
          <Card variant="default" className="p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
              <h2 className="font-display text-lg font-black text-f1-text">
                {t.guide.weekendFlowTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {[
                {
                  day: "FRI",
                  color: "#767687",
                  title: isKo ? "금요일 · 자유 연습 (FP1 · FP2)" : "Friday · Free Practice (FP1 & FP2)",
                  body: isKo
                    ? "각 60분간 두 차례 연습 주행을 진행합니다. 순위 경쟁은 없으며 서킷 적응, 차량 셋업 조정, 결승용 롱런 타이어 마모 데이터를 수집합니다."
                    : "Two 60-minute practice sessions with no points on the line—teams dial in car balance, aerodynamic setup, and long-run tyre wear data.",
                },
                {
                  day: "SAT",
                  color: "#D97706",
                  title: isKo ? "토요일 · FP3 & 예선 (Q1·Q2·Q3)" : "Saturday · FP3 & Qualifying (Q1·Q2·Q3)",
                  body: isKo
                    ? "22명 기준 3단계 녹아웃 타임어택으로 출발 순서를 정합니다. Q1(18분, 하위 6명 탈락) → Q2(15분, 하위 6명 탈락) → Q3(12분, Top 10 폴 포지션 결정)."
                    : "Three-stage knockout time trial for the 22-car grid: Q1 (18m, slowest 6 out) → Q2 (15m, slowest 6 out) → Q3 (12m, Top 10 battle for Pole Position).",
                },
                {
                  day: "SUN",
                  color: "#E10600",
                  title: isKo ? "일요일 · 그랑프리 결승 (305 km)" : "Sunday · Grand Prix Race (305 km)",
                  body: isKo
                    ? "포메이션 랩으로 타이어를 예열한 뒤 스타트 신호등 빨간 불 5개가 모두 꺼지면(Lights Out!) 약 1시간 30분간의 결승 레이스가 펼쳐집니다."
                    : "After a warm-up formation lap, five red lights illuminate and go out ('Lights Out!') to launch ~305 km of wheel-to-wheel strategy and pit stops.",
                },
              ].map((step) => (
                <div
                  key={step.day}
                  className="rounded-xl border border-f1-border bg-f1-bg-alt p-4"
                >
                  <span
                    className="inline-block rounded px-2 py-0.5 font-mono text-[11px] font-black text-white"
                    style={{ backgroundColor: step.color }}
                  >
                    {step.day}
                  </span>
                  <h3 className="mt-2 font-display text-base font-black text-f1-text">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>

            {/* Points Scale Strip */}
            <div className="mt-5 rounded-xl border border-f1-border bg-f1-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
                  {isKo
                    ? "결승 레이스 포인트 배점 (Top 10)"
                    : "Grand Prix Points System (Top 10)"}
                </span>
                <span className="font-mono text-[11px] text-f1-text-muted">
                  {isKo
                    ? "스프린트(연 6회): 1~8위 8·7·6·5·4·3·2·1점"
                    : "Sprint (6 rounds): Top 8 score 8–7–6–5–4–3–2–1"}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
                {POINTS_TOP10.map((pts, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "rounded-lg border p-2 text-center",
                      idx === 0
                        ? "border-f1-red bg-f1-red text-white"
                        : idx < 3
                          ? "border-amber-500/40 bg-amber-500/10 text-f1-text"
                          : "border-f1-border bg-f1-bg-alt text-f1-text"
                    )}
                  >
                    <div
                      className={cn(
                        "font-mono text-[10px] font-bold",
                        idx === 0 ? "text-white/85" : "text-f1-text-muted"
                      )}
                    >
                      P{idx + 1}
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-black tabular-nums">
                      {pts}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* ===================== TAB 2: TYRES & PIT STRATEGY ===================== */}
      {activeTab === "tyres" ? (
        <div className="space-y-6">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
              <h2 className="font-display text-lg font-black text-f1-text">
                {t.guide.tyresSectionTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
              {PIRELLI_TYRE_COMPOUNDS.map((tyre) => (
                <Card
                  key={tyre.id}
                  variant="default"
                  className="flex flex-col justify-between p-4"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <TyreRingIcon code={tyre.code} color={tyre.ringColor} />
                      <div>
                        <h3 className="font-display text-base font-black text-f1-text">
                          {isKo ? tyre.nameKo : tyre.nameEn}
                        </h3>
                        <span className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                          {isKo ? tyre.surfaceKo : tyre.surfaceEn}
                        </span>
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-f1-text-secondary">
                      {isKo ? tyre.summaryKo : tyre.summaryEn}
                    </p>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-f1-border pt-3 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-f1-text-muted">
                        {isKo ? "그립 / 속도" : "GRIP / PACE"}
                      </span>
                      <LevelDots
                        level={tyre.gripLevel}
                        color={tyre.ringColor === "#E4E4E7" ? "#94A3B8" : tyre.ringColor}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-f1-text-muted">
                        {isKo ? "내구성" : "DURABILITY"}
                      </span>
                      <LevelDots
                        level={tyre.durabilityLevel}
                        color={tyre.ringColor === "#E4E4E7" ? "#94A3B8" : tyre.ringColor}
                      />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-block h-4 w-1.5 rounded-full bg-amber-500" />
              <h2 className="font-display text-lg font-black text-f1-text">
                {t.guide.strategySectionTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {PIT_STRATEGY_CONCEPTS.map((item) => (
                <Card
                  key={item.id}
                  variant="team"
                  teamColor={item.color}
                  className="p-5"
                >
                  <span
                    className="inline-block rounded px-2 py-0.5 font-mono text-[10px] font-black text-white"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.badge}
                  </span>
                  <h3 className="mt-2 font-display text-base font-black text-f1-text">
                    {isKo ? item.titleKo : item.titleEn}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
                    {isKo ? item.bodyKo : item.bodyEn}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* ===================== TAB 3: CAR ANATOMY & STEERING ===================== */}
      {activeTab === "car" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CAR_ANATOMY_PARTS.map((part) => (
            <Card
              key={part.id}
              variant="team"
              teamColor={part.color}
              className="p-5"
            >
              <span
                className="inline-block rounded px-2 py-0.5 font-mono text-[10px] font-black text-white"
                style={{ backgroundColor: part.color }}
              >
                {part.badge}
              </span>
              <h3 className="mt-2.5 font-display text-base font-black text-f1-text sm:text-lg">
                {isKo ? part.titleKo : part.titleEn}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
                {isKo ? part.bodyKo : part.bodyEn}
              </p>
            </Card>
          ))}
        </div>
      ) : null}

      {/* ===================== TAB 4: F1 GLOSSARY ===================== */}
      {activeTab === "glossary" ? (
        <div className="space-y-5">
          <Card variant="default" className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGlossaryCategory("all")}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 font-display text-xs font-bold transition-colors",
                  glossaryCategory === "all"
                    ? "bg-f1-red text-white"
                    : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {t.guide.filterAll} ({F1_GLOSSARY_TERMS.length})
              </button>
              {GLOSSARY_CATEGORIES.map((cat) => {
                const active = glossaryCategory === cat;
                const color = GLOSSARY_CAT_COLORS[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGlossaryCategory(cat)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-bold transition-colors",
                      active
                        ? "text-white"
                        : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
                    )}
                    style={active ? { backgroundColor: color } : undefined}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: active ? "#FFFFFF" : color }}
                    />
                    <span>{t.guide.glossaryCategories[cat]}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.guide.glossarySearchPlaceholder}
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none lg:w-64"
            />
          </Card>

          {filteredTerms.length === 0 ? (
            <Card variant="default" className="p-10 text-center text-sm text-f1-text-muted">
              {t.guide.glossaryEmpty}
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
              {filteredTerms.map((item) => {
                const color = GLOSSARY_CAT_COLORS[item.category];
                return (
                  <Card
                    key={item.id}
                    variant="team"
                    teamColor={color}
                    className="p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold tracking-wider uppercase" style={{ color }}>
                        {t.guide.glossaryCategories[item.category]}
                      </span>
                      <span className="font-mono text-[10px] text-f1-text-muted">
                        {isKo ? item.termEn : item.termKo}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-black text-f1-text">
                      {isKo ? item.termKo : item.termEn}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary">
                      {isKo ? item.descKo : item.descEn}
                    </p>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* Continue Exploring Cross-Links */}
      <Card variant="default" className="p-5">
        <div className="mb-3 font-display text-xs font-black tracking-[0.14em] text-f1-text-muted uppercase">
          {t.guide.exploreNextTitle}
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { href: ROUTES.races, label: t.nav.races, sub: "1950–2027" },
            { href: ROUTES.standings, label: t.nav.standings, sub: "WDC · WCC" },
            { href: ROUTES.regulations, label: t.nav.regulations, sub: "FIA Rules" },
            { href: ROUTES.drivers, label: t.nav.drivers, sub: "22 Drivers" },
            { href: ROUTES.teams, label: t.nav.teams, sub: "11 Teams" },
            { href: ROUTES.circuits, label: t.nav.circuits, sub: "World Map" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex flex-col rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2.5 transition-colors hover:border-f1-red hover:bg-f1-surface-hover"
            >
              <span className="font-display text-xs font-black text-f1-text uppercase">
                {link.label} &rsaquo;
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-f1-text-muted">
                {link.sub}
              </span>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
