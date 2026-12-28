"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Card } from "@/components/common/Card";
import {
  BROADCAST_GRAPHIC_TIPS,
  CAR_ANATOMY_PARTS,
  DRIVER_CAREER_LADDER,
  DRIVER_GEAR_ITEMS,
  F1_GLOSSARY_TERMS,
  F1_KEY_METRICS,
  PIRELLI_C_SPECTRUM,
  PIRELLI_TYRE_COMPOUNDS,
  PIT_STRATEGY_CONCEPTS,
  QUICK_FLAGS,
  TEAM_ROLES_BREAKDOWN,
  type GuideGlossaryCategory,
} from "@/features/guide/data/f1GuideData";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

type GuideTab = "overview" | "watch" | "tyres" | "car" | "glossary";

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
      <span className="font-mono text-sm font-black" style={{ color }}>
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

      {/* Primary Tabs (5 sections) */}
      <div
        role="tablist"
        aria-label={t.guide.title}
        className="inline-flex flex-wrap gap-1 rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold"
      >
        {(
          [
            { key: "overview" as const, label: t.guide.tabOverview, badge: "101" },
            {
              key: "watch" as const,
              label: isKo ? "중계 · 깃발 · 팀 역할" : "Broadcast & Roles",
              badge: "TV",
            },
            {
              key: "tyres" as const,
              label: t.guide.tabTyres,
              badge: "C1–C6",
            },
            {
              key: "car" as const,
              label: isKo ? "머신 · 드라이버 장비" : "Car & Driver Gear",
              badge: String(CAR_ANATOMY_PARTS.length + DRIVER_GEAR_ITEMS.length),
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

      {/* ===================== TAB 1: WHAT IS F1, WEEKEND & CAREER LADDER ===================== */}
      {activeTab === "overview" ? (
        <div className="space-y-6">
          {/* What is F1 + WDC vs WCC */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card variant="red" className="space-y-3 p-5 sm:p-6 lg:col-span-6">
              <span className="inline-block rounded bg-f1-red px-2 py-0.5 font-mono text-[10px] font-black text-white uppercase">
                FORMULA ONE WORLD CHAMPIONSHIP
              </span>
              <h2 className="font-display text-xl font-black text-f1-text sm:text-2xl">
                {isKo ? "포뮬러 1 (Formula 1)이란?" : "What is Formula 1?"}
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

          {/* 3-Day Grand Prix Flow + Sprint Weekend Comparison + Points */}
          <Card variant="default" className="space-y-5 p-5 sm:p-6">
            <div className="flex items-center gap-2">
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
                  title: isKo
                    ? "금요일 · 자유 연습 (FP1 · FP2)"
                    : "Friday · Free Practice (FP1 & FP2)",
                  body: isKo
                    ? "각 60분간 두 차례 연습 주행을 진행합니다. 순위 경쟁은 없으며 서킷 적응, 차량 셋업 조정, 결승용 롱런 타이어 마모 데이터를 수집합니다."
                    : "Two 60-minute practice sessions with no points on the line—teams dial in car balance, aerodynamic setup, and long-run tyre wear data.",
                },
                {
                  day: "SAT",
                  color: "#D97706",
                  title: isKo
                    ? "토요일 · FP3 & 예선 (Q1·Q2·Q3)"
                    : "Saturday · FP3 & Qualifying (Q1·Q2·Q3)",
                  body: isKo
                    ? "22명 기준 3단계 녹아웃 타임어택으로 출발 순서를 정합니다. Q1(18분, 하위 6명 탈락) → Q2(15분, 하위 6명 탈락) → Q3(12분, Top 10 폴 포지션 결정)."
                    : "Three-stage knockout time trial for the 22-car grid: Q1 (18m, slowest 6 out) → Q2 (15m, slowest 6 out) → Q3 (12m, Top 10 battle for Pole Position).",
                },
                {
                  day: "SUN",
                  color: "#E10600",
                  title: isKo
                    ? "일요일 · 그랑프리 결승 (305 km)"
                    : "Sunday · Grand Prix Race (305 km)",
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

            {/* Sprint Weekend vs Standard Weekend */}
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/[0.06] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-xs font-black tracking-wider text-amber-700 uppercase dark:text-amber-300">
                  ⚡{" "}
                  {isKo
                    ? "스프린트 주말 (연 6회 개최)은 일정이 다릅니다!"
                    : "Sprint Weekends (6 Rounds/Season) Run a Different Format"}
                </span>
                <span className="font-mono text-[10px] font-bold text-f1-text-muted">
                  {isKo ? "100 km · 약 30분 · 의무 피트스톱 없음" : "100 km · ~30 min · No mandatory pit stop"}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
                <div className="rounded-lg border border-f1-border bg-f1-surface p-3">
                  <div className="font-mono text-[10px] font-bold text-f1-red">
                    FRI
                  </div>
                  <div className="mt-0.5 font-display font-bold text-f1-text">
                    {isKo ? "FP1 (1회) + 스프린트 예선 (SQ)" : "FP1 (only 1) + Sprint Qualifying"}
                  </div>
                  <p className="mt-1 text-[11px] text-f1-text-secondary">
                    {isKo
                      ? "단 1시간 연습 후 바로 단축 예선(SQ1 12분·SQ2 10분·SQ3 8분) 돌입"
                      : "Just 60 min of practice before rapid shootout (12m / 10m / 8m)"}
                  </p>
                </div>
                <div className="rounded-lg border border-f1-border bg-f1-surface p-3">
                  <div className="font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    SAT
                  </div>
                  <div className="mt-0.5 font-display font-bold text-f1-text">
                    {isKo ? "스프린트 레이스 + 본선 예선" : "Sprint Race + GP Qualifying"}
                  </div>
                  <p className="mt-1 text-[11px] text-f1-text-secondary">
                    {isKo
                      ? "오전 100km 단거리 결승(1~8위 8~1점) 후 오후 본선 예선 진행"
                      : "100 km morning Sprint (Top 8 score 8–1 pts), then main GP Qualifying"}
                  </p>
                </div>
                <div className="rounded-lg border border-f1-border bg-f1-surface p-3">
                  <div className="font-mono text-[10px] font-bold text-f1-red">
                    SUN
                  </div>
                  <div className="mt-0.5 font-display font-bold text-f1-text">
                    {isKo ? "메인 그랑프리 결승 (305 km)" : "Main Grand Prix (305 km)"}
                  </div>
                  <p className="mt-1 text-[11px] text-f1-text-secondary">
                    {isKo
                      ? "토요일 오후 본선 예선 결과대로 출발하는 풀 그랑프리 결승"
                      : "Full 305 km Grand Prix starting from Saturday's GP Qualifying grid"}
                  </p>
                </div>
              </div>
            </div>

            {/* Points Scale Strip */}
            <div className="rounded-xl border border-f1-border bg-f1-surface p-4">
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

          {/* Road to F1 Career Ladder */}
          <Card variant="default" className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
                <h2 className="font-display text-lg font-black text-f1-text">
                  {isKo
                    ? "F1 드라이버가 되는 길 (카트 → F4 → F3 → F2 → F1)"
                    : "The Road to F1: Driver Career Ladder"}
                </h2>
              </div>
              <span className="font-mono text-[11px] text-f1-text-muted">
                {isKo ? "전 세계 단 22개 시트" : "Only 22 seats worldwide"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
              {DRIVER_CAREER_LADDER.map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-xl border border-f1-border bg-f1-bg-alt p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded px-1.5 py-0.5 font-mono text-[10px] font-black text-white"
                      style={{ backgroundColor: item.color }}
                    >
                      STEP {item.step}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-f1-text-muted">
                      {item.ageRange}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-black text-f1-text">
                    {isKo ? item.titleKo : item.titleEn}
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-f1-text-secondary">
                    {isKo ? item.descKo : item.descEn}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      {/* ===================== TAB 2: BROADCAST GRAPHICS, FLAGS & TEAM ROLES ===================== */}
      {activeTab === "watch" ? (
        <div className="space-y-6">
          {/* How to read TV Timing Tower & Sectors */}
          <Card variant="default" className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
                <h2 className="font-display text-lg font-black text-f1-text">
                  {isKo
                    ? "TV 중계 화면(타이밍 타워) 1분 만에 읽는 법"
                    : "How to Read the F1 Broadcast Graphics"}
                </h2>
              </div>
              <span className="font-mono text-[11px] text-f1-text-muted">
                {isKo
                  ? "처음 볼 때 가장 헷갈리는 6가지 표시"
                  : "6 essentials for watching live races"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
              {BROADCAST_GRAPHIC_TIPS.map((tip) => (
                <div
                  key={tip.id}
                  className="rounded-xl border border-f1-border bg-f1-bg-alt p-4"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-3 w-3 rounded-xs"
                      style={{ backgroundColor: tip.swatchColor }}
                    />
                    <span
                      className="font-mono text-[11px] font-black tracking-wider uppercase"
                      style={{ color: tip.swatchColor }}
                    >
                      {tip.code}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-black text-f1-text">
                    {isKo ? tip.titleKo : tip.titleEn}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-f1-text-secondary">
                    {isKo ? tip.descKo : tip.descEn}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* SC / VSC / Red Flag + Quick 5 Flags */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card variant="default" className="p-5 sm:p-6 lg:col-span-6">
              <div className="mb-4 flex items-center gap-2">
                <span className="inline-block h-4 w-1.5 rounded-full bg-amber-500" />
                <h2 className="font-display text-base font-black text-f1-text sm:text-lg">
                  {isKo
                    ? "사고 발생 시 3단계 대응 (VSC · SC · 레드 플래그)"
                    : "Race Interruptions: VSC vs Safety Car vs Red Flag"}
                </h2>
              </div>

              <div className="space-y-3">
                {[
                  {
                    badge: "VSC",
                    color: "#D97706",
                    title: isKo
                      ? "가상 세이프티 카 (Virtual Safety Car)"
                      : "Virtual Safety Car (VSC)",
                    body: isKo
                      ? "실제 차는 나오지 않고, 모든 드라이버가 핸들 델타 타임에 맞춰 속도를 약 35~40% 줄입니다. 차량 간 원래 격차가 그대로 유지됩니다."
                      : "No physical car enters; all drivers cut speed by ~35–40% to a dashboard delta, preserving existing gaps between cars.",
                  },
                  {
                    badge: "SC",
                    color: "#EAB308",
                    title: isKo
                      ? "세이프티 카 (Safety Car)"
                      : "Safety Car (Physical)",
                    body: isKo
                      ? "실제 세이프티 카가 트랙에 출동해 선두부터 전 차량을 한 줄로 모읍니다. 벌어졌던 20초 격차도 0초로 사라져 극적인 재출발(롤링 스타트)이 벌어집니다."
                      : "A physical Mercedes/Aston Martin leads the pack in single file, wiping out huge gaps and setting up dramatic restarts.",
                  },
                  {
                    badge: "RED",
                    color: "#E10600",
                    title: isKo
                      ? "레드 플래그 (Red Flag · 경기 중단)"
                      : "Red Flag (Session Suspended)",
                    body: isKo
                      ? "방호벽 파손·폭우 등으로 주행 불가 시 경기를 멈추고 전원 피트로 복귀합니다. 이때 타이어 무료 교체·경미한 파손 수리가 허용되며 보통 스탠딩 스타트로 재개합니다."
                      : "Cars return to pit lane during heavy crashes or storms. Teams may freely swap tyres and repair minor damage before a restart.",
                  },
                ].map((item) => (
                  <div
                    key={item.badge}
                    className="rounded-lg border border-f1-border bg-f1-bg-alt p-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="rounded px-2 py-0.5 font-mono text-[10px] font-black text-white"
                        style={{ backgroundColor: item.color }}
                      >
                        {item.badge}
                      </span>
                      <h3 className="font-display text-sm font-black text-f1-text">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card variant="default" className="p-5 sm:p-6 lg:col-span-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
                  <h2 className="font-display text-base font-black text-f1-text sm:text-lg">
                    {isKo ? "입문자 필수 깃발 5종" : "5 Essential Track Flags"}
                  </h2>
                </div>
                <Link
                  href={ROUTES.regulations}
                  className="font-display text-xs font-bold text-f1-red hover:underline"
                >
                  {isKo ? "8종 전체 규정 보기 →" : "Full 8-Flag Rules →"}
                </Link>
              </div>

              <div className="space-y-2.5">
                {QUICK_FLAGS.map((flag) => (
                  <div
                    key={flag.id}
                    className="flex items-start gap-3 rounded-lg border border-f1-border bg-f1-bg-alt p-3"
                  >
                    <div
                      aria-hidden="true"
                      className="mt-0.5 h-6 w-9 shrink-0 rounded-xs border border-black/15 shadow-xs"
                      style={
                        flag.secondaryColor
                          ? {
                              backgroundImage: `repeating-conic-gradient(${flag.color} 0% 25%, ${flag.secondaryColor} 0% 50%)`,
                              backgroundSize: "10px 10px",
                            }
                          : { backgroundColor: flag.color }
                      }
                    />
                    <div className="min-w-0">
                      <div className="font-display text-xs font-black text-f1-text">
                        {isKo ? flag.nameKo : flag.nameEn}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-f1-text-secondary">
                        {isKo ? flag.meaningKo : flag.meaningEn}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Who Runs an F1 Team & 20-Person Pit Crew */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-block h-4 w-1.5 rounded-full bg-blue-600" />
              <h2 className="font-display text-lg font-black text-f1-text">
                {isKo
                  ? "F1 팀은 누가 움직이나요? (피트월 & 20명 피트 크루)"
                  : "Inside an F1 Team: Pit Wall & 20-Mechanic Pit Crew"}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {TEAM_ROLES_BREAKDOWN.map((role) => (
                <Card
                  key={role.id}
                  variant="team"
                  teamColor={role.color}
                  className="p-5"
                >
                  <span
                    className="inline-block rounded px-2 py-0.5 font-mono text-[10px] font-black text-white"
                    style={{ backgroundColor: role.color }}
                  >
                    {role.badge}
                  </span>
                  <h3 className="mt-2 font-display text-base font-black text-f1-text">
                    {isKo ? role.titleKo : role.titleEn}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
                    {isKo ? role.bodyKo : role.bodyEn}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* ===================== TAB 3: TYRES & PIT STRATEGY ===================== */}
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
                        color={
                          tyre.ringColor === "#E4E4E7"
                            ? "#94A3B8"
                            : tyre.ringColor
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-f1-text-muted">
                        {isKo ? "내구성" : "DURABILITY"}
                      </span>
                      <LevelDots
                        level={tyre.durabilityLevel}
                        color={
                          tyre.ringColor === "#E4E4E7"
                            ? "#94A3B8"
                            : tyre.ringColor
                        }
                      />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Pirelli C1-C6 Secret + Mandatory 2-Compound Dry Rule */}
          <Card variant="default" className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
                <h2 className="font-display text-base font-black text-f1-text sm:text-lg">
                  {isKo
                    ? "피렐리 C1~C6의 비밀 & 드라이 2종 의무 사용 규칙"
                    : "The C1–C6 Compound Secret & Mandatory 2-Compound Rule"}
                </h2>
              </div>
              <span className="rounded bg-f1-red/12 px-2 py-0.5 font-mono text-[10px] font-black text-f1-red">
                {isKo
                  ? "마른 결승 = 최소 2종 타이어 필수"
                  : "Dry Race = Min 2 Dry Compounds"}
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary">
              {isKo
                ? "실제 피렐리 드라이 타이어는 가장 단단한 C1부터 가장 부드러운 C6까지 6종입니다. 피렐리가 서킷 노면 마모도에 맞춰 매 경기 3종만 골라 흰색(하드)·노란색(미디엄)·빨간색(소프트)으로 칠해 공급합니다. 그래서 모나코의 하드(C3/C4)가 실버스톤의 소프트(C3)보다 오히려 부드럽습니다! 또한 비가 오지 않는 결승에서는 반드시 서로 다른 드라이 컴파운드 2종 이상을 사용해야(최소 1회 피트스톱 의무) 합니다."
                : "Pirelli actually builds 6 dry compounds from C1 (hardest) to C6 (softest) and nominates 3 per weekend—painting them White (Hard), Yellow (Medium), and Red (Soft). In any dry Grand Prix, every driver MUST use at least two different dry compounds (forcing at least one pit stop)."}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {PIRELLI_C_SPECTRUM.map((spec, idx) => (
                <div
                  key={spec.code}
                  className="rounded-lg border border-f1-border bg-f1-bg-alt p-3 text-center"
                >
                  <div className="font-mono text-base font-black text-f1-text">
                    {spec.code}
                  </div>
                  <div
                    className={cn(
                      "mt-0.5 text-[11px] font-bold",
                      idx <= 1
                        ? "text-f1-text-secondary"
                        : idx <= 3
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-f1-red"
                    )}
                  >
                    {isKo ? spec.feelKo : spec.feelEn}
                  </div>
                  <div className="mt-1 text-[10px] text-f1-text-muted">
                    {isKo ? spec.exampleKo : spec.exampleEn}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-block h-4 w-1.5 rounded-full bg-amber-500" />
              <h2 className="font-display text-lg font-black text-f1-text">
                {t.guide.strategySectionTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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

      {/* ===================== TAB 4: CAR ANATOMY & DRIVER SAFETY GEAR ===================== */}
      {activeTab === "car" ? (
        <div className="space-y-6">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
              <h2 className="font-display text-lg font-black text-f1-text">
                {isKo
                  ? "F1 머신 핵심 구조 해부 (2026 기준)"
                  : "Anatomy of a 2026 Formula 1 Car"}
              </h2>
            </div>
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
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-block h-4 w-1.5 rounded-full bg-emerald-600" />
              <h2 className="font-display text-lg font-black text-f1-text">
                {isKo
                  ? "드라이버 보호 장비 & 5G 극한 체력"
                  : "Driver Safety Gear & Extreme 5G Fitness"}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {DRIVER_GEAR_ITEMS.map((gear) => (
                <Card
                  key={gear.id}
                  variant="team"
                  teamColor={gear.color}
                  className="p-5"
                >
                  <span
                    className="inline-block rounded px-2 py-0.5 font-mono text-[10px] font-black text-white"
                    style={{ backgroundColor: gear.color }}
                  >
                    {gear.badge}
                  </span>
                  <h3 className="mt-2 font-display text-base font-black text-f1-text">
                    {isKo ? gear.titleKo : gear.titleEn}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
                    {isKo ? gear.bodyKo : gear.bodyEn}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* ===================== TAB 5: F1 GLOSSARY (42 TERMS) ===================== */}
      {activeTab === "glossary" ? (
        <div className="space-y-5">
          <Card
            variant="default"
            className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
          >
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
            <Card
              variant="default"
              className="p-10 text-center text-sm text-f1-text-muted"
            >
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
                      <span
                        className="font-mono text-[10px] font-bold tracking-wider uppercase"
                        style={{ color }}
                      >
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
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {[
            { href: ROUTES.races, label: t.nav.races, sub: "1950–2027" },
            { href: ROUTES.standings, label: t.nav.standings, sub: "WDC · WCC" },
            { href: ROUTES.regulations, label: t.nav.regulations, sub: "FIA Rules" },
            { href: ROUTES.history, label: t.nav.history, sub: "1769–2026" },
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
