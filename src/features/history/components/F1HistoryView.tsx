"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Card } from "@/components/common/Card";
import { F1AccidentsMap } from "@/features/history/components/F1AccidentsMap";
import {
  resolveAccidentVenue,
  resolveAllAccidentVenues,
} from "@/features/history/data/accidentMapCoords";
import {
  AUTO_HISTORY_ERAS,
  F1_FATALITY_DECADES,
  F1_HISTORY_ERAS,
  F1_MAJOR_INCIDENTS,
  F1_MEMORIAL_ROLL,
  F1_TO_ROAD_TECH,
  type IncidentCategory,
  type MemorialEventType,
} from "@/features/history/data/f1HistoryData";
import {
  AUTO_BODY_DESIGN_EVOLUTION,
  AUTO_CHRONOLOGY_MILESTONES,
  AUTO_POWERTRAIN_EVOLUTION,
  EXTRA_F1_TO_ROAD_TECH,
  F1_ADDITIONAL_INCIDENTS,
  F1_CHRONOLOGY_MILESTONES,
  KOREAN_AUTO_MILESTONES,
  type AutoChronologyItem,
} from "@/features/history/data/f1HistoryExpandedData";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

const ALL_F1_INCIDENTS = [...F1_MAJOR_INCIDENTS, ...F1_ADDITIONAL_INCIDENTS].sort(
  (a, b) => a.year - b.year || a.date.localeCompare(b.date)
);

const ALL_F1_TO_ROAD_TECH = [...F1_TO_ROAD_TECH, ...EXTRA_F1_TO_ROAD_TECH];

const AUTO_CAT_LABELS: Record<
  AutoChronologyItem["category"],
  { ko: string; en: string; cls: string }
> = {
  powertrain: {
    ko: "동력원",
    en: "Powertrain",
    cls: "border-f1-red/35 bg-f1-red/10 text-f1-red",
  },
  safety: {
    ko: "안전",
    en: "Safety",
    cls: "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  chassis: {
    ko: "차체·구동",
    en: "Chassis",
    cls: "border-blue-500/35 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  korea: {
    ko: "한국차",
    en: "Korea",
    cls: "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  future: {
    ko: "미래 기술",
    en: "Future",
    cls: "border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  },
};

type HistoryTab = "f1" | "accidents" | "automobile";

const INCIDENT_DECADES = [
  "all",
  "1950s",
  "1960s",
  "1970s",
  "1980s",
  "1990s",
  "2000s",
  "2010s",
  "2020s",
] as const;

const CATEGORY_STYLES: Record<
  IncidentCategory,
  { badgeCls: string; labelKo: string; labelEn: string }
> = {
  fatality: {
    badgeCls:
      "border-zinc-500/50 bg-zinc-500/15 text-zinc-700 dark:border-zinc-400/40 dark:bg-zinc-400/15 dark:text-zinc-200",
    labelKo: "치명적 비극 · 추모",
    labelEn: "Fatal Tragedy",
  },
  survival: {
    badgeCls:
      "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    labelKo: "기적적 생존 · 대형 충돌",
    labelEn: "Miraculous Survival",
  },
  title_collision: {
    badgeCls:
      "border-amber-500/45 bg-amber-500/12 text-amber-700 dark:text-amber-300",
    labelKo: "타이틀 결정 충돌",
    labelEn: "Title Collision",
  },
  turning_point: {
    badgeCls: "border-f1-red/45 bg-f1-red/12 text-f1-red",
    labelKo: "안전 전환점",
    labelEn: "Safety Turning Point",
  },
};

const MEMORIAL_EVENT_LABELS: Record<
  MemorialEventType,
  { ko: string; en: string; cls: string }
> = {
  gp: {
    ko: "GP 주말",
    en: "GP Weekend",
    cls: "bg-f1-red/12 text-f1-red border-f1-red/30",
  },
  indy500: {
    ko: "인디 500 (50–60)",
    en: "Indy 500 (50–60)",
    cls: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  test: {
    ko: "테스트",
    en: "F1 Test",
    cls: "bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30",
  },
  non_champ: {
    ko: "비챔피언십 F1",
    en: "Non-Champ F1",
    cls: "bg-zinc-500/12 text-zinc-700 dark:text-zinc-300 border-zinc-500/30",
  },
};

export function F1HistoryView() {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [activeTab, setActiveTab] = useState<HistoryTab>("f1");
  const [f1ChronoEra, setF1ChronoEra] = useState<string>("all");
  const [f1ChronoLandmarkOnly, setF1ChronoLandmarkOnly] = useState(false);
  const [f1ChronoQuery, setF1ChronoQuery] = useState("");
  const [incidentCategory, setIncidentCategory] = useState<
    IncidentCategory | "all"
  >("all");
  const [incidentDecade, setIncidentDecade] =
    useState<(typeof INCIDENT_DECADES)[number]>("all");
  const [incidentQuery, setIncidentQuery] = useState("");
  const [memorialFilter, setMemorialFilter] = useState<
    MemorialEventType | "all"
  >("all");
  const [memorialQuery, setMemorialQuery] = useState("");
  const [showFullMemorial, setShowFullMemorial] = useState(false);
  const [autoChronoCat, setAutoChronoCat] = useState<
    AutoChronologyItem["category"] | "all"
  >("all");
  const [autoLandmarkOnly, setAutoLandmarkOnly] = useState(false);
  const [autoChronoQuery, setAutoChronoQuery] = useState("");
  const [focusedMapVenueId, setFocusedMapVenueId] = useState<string | null>(
    null
  );
  const [mapFocusNonce, setMapFocusNonce] = useState(0);
  const accidentsMapRef = useRef<HTMLDivElement | null>(null);

  const handleJumpToAccidentMap = (rawCircuit: string) => {
    const venue =
      resolveAllAccidentVenues(rawCircuit)[0] ??
      resolveAccidentVenue(rawCircuit);
    if (!venue) return;
    setFocusedMapVenueId(venue.id);
    setMapFocusNonce((prev) => prev + 1);
    accidentsMapRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const filteredF1Chrono = useMemo(() => {
    const q = f1ChronoQuery.trim().toLowerCase();
    return F1_CHRONOLOGY_MILESTONES.filter((ev) => {
      if (f1ChronoEra !== "all" && ev.eraId !== f1ChronoEra) return false;
      if (f1ChronoLandmarkOnly && !ev.isLandmark) return false;
      if (!q) return true;
      return (
        String(ev.year).includes(q) ||
        ev.titleKo.toLowerCase().includes(q) ||
        ev.titleEn.toLowerCase().includes(q) ||
        ev.detailKo.toLowerCase().includes(q) ||
        ev.detailEn.toLowerCase().includes(q)
      );
    });
  }, [f1ChronoEra, f1ChronoLandmarkOnly, f1ChronoQuery]);

  const filteredAutoChrono = useMemo(() => {
    const q = autoChronoQuery.trim().toLowerCase();
    return AUTO_CHRONOLOGY_MILESTONES.filter((item) => {
      if (autoChronoCat !== "all" && item.category !== autoChronoCat) {
        return false;
      }
      if (autoLandmarkOnly && !item.isLandmark) return false;
      if (!q) return true;
      return (
        String(item.year).includes(q) ||
        item.titleKo.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.detailKo.toLowerCase().includes(q) ||
        item.detailEn.toLowerCase().includes(q)
      );
    });
  }, [autoChronoCat, autoChronoQuery, autoLandmarkOnly]);

  const filteredIncidents = useMemo(() => {
    const q = incidentQuery.trim().toLowerCase();
    return ALL_F1_INCIDENTS.filter((item) => {
      if (incidentCategory !== "all" && item.category !== incidentCategory) {
        return false;
      }
      if (incidentDecade !== "all" && item.decade !== incidentDecade) {
        return false;
      }
      if (!q) return true;
      return (
        String(item.year).includes(q) ||
        item.titleKo.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.driversKo.toLowerCase().includes(q) ||
        item.driversEn.toLowerCase().includes(q) ||
        item.circuitKo.toLowerCase().includes(q) ||
        item.circuitEn.toLowerCase().includes(q) ||
        item.whatHappenedKo.toLowerCase().includes(q) ||
        item.whatHappenedEn.toLowerCase().includes(q) ||
        item.safetyLegacyKo.toLowerCase().includes(q) ||
        item.safetyLegacyEn.toLowerCase().includes(q)
      );
    });
  }, [incidentCategory, incidentDecade, incidentQuery]);

  const filteredMemorial = useMemo(() => {
    const q = memorialQuery.trim().toLowerCase();
    return F1_MEMORIAL_ROLL.filter(
      ([year, date, driver, constructor, circuit, eventType]) => {
        if (memorialFilter !== "all" && eventType !== memorialFilter) {
          return false;
        }
        if (!q) return true;
        return (
          String(year).includes(q) ||
          date.toLowerCase().includes(q) ||
          driver.toLowerCase().includes(q) ||
          constructor.toLowerCase().includes(q) ||
          circuit.toLowerCase().includes(q)
        );
      }
    );
  }, [memorialFilter, memorialQuery]);

  const visibleMemorial =
    showFullMemorial || memorialQuery.trim() || memorialFilter !== "all"
      ? filteredMemorial
      : filteredMemorial.slice(0, 14);

  const maxDecadeTotal = Math.max(
    ...F1_FATALITY_DECADES.map((d) => d.gpWeekends + d.indyAndOther)
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b-2 border-f1-red pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-xs font-bold tracking-[0.16em] text-f1-red uppercase">
              {isKo
                ? "F1 헤리티지 · 안전 아카이브 · 자동차사"
                : "F1 HERITAGE · SAFETY ARCHIVE · AUTOMOTIVE HISTORY"}
            </span>
            <span className="rounded-full border border-f1-border bg-f1-bg-alt px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              1769 – 2026
            </span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-f1-text sm:text-4xl">
            {isKo
              ? "F1 역사 · 역대 사고 · 자동차 변천사"
              : "F1 History, Accidents & Automobile Heritage"}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-f1-text-secondary">
            {isKo
              ? "1906년 최초의 그랑프리부터 2026년 액티브 에어로 시대까지의 F1 역사, 안전 공학을 탄생시킨 역대 주요 사고·추모 기록, 그리고 1769년 증기차에서 현대 전기차·F1 기술 전이까지 이어지는 자동차 257년사를 한곳에 정리했습니다."
              : "Explore the complete story of Formula One (1906–2026), a respectful archive of F1's landmark accidents and safety legacy, and 257 years of automobile evolution from steam carriages to EVs and F1-to-road technology."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-bold text-f1-text">
            {F1_CHRONOLOGY_MILESTONES.length}{" "}
            {isKo ? "개 F1 연표" : "F1 Milestones"}
          </span>
          <span className="rounded-md border border-f1-red/40 bg-f1-red/10 px-3 py-1.5 font-bold text-f1-red">
            {ALL_F1_INCIDENTS.length} {isKo ? "건 사고" : "Incidents"} ·{" "}
            {F1_MEMORIAL_ROLL.length} {isKo ? "명 추모" : "Memorial"}
          </span>
          <span className="rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-bold text-f1-text">
            {AUTO_CHRONOLOGY_MILESTONES.length}{" "}
            {isKo ? "대 자동차 발명" : "Auto Landmarks"}
          </span>
        </div>
      </div>

      {/* Primary Section Tabs */}
      <div
        role="tablist"
        aria-label={isKo ? "역사 아카이브 탭" : "History archive sections"}
        className="flex flex-wrap gap-2"
      >
        {(
          [
            {
              id: "f1",
              labelKo: "🏁 F1 역사 (1906–2026)",
              labelEn: "🏁 F1 History (1906–2026)",
            },
            {
              id: "accidents",
              labelKo: "🛡️ F1 역대 사고 & 안전 유산",
              labelEn: "🛡️ F1 Accidents & Safety Archive",
            },
            {
              id: "automobile",
              labelKo: "🚗 자동차 역사 (1769–2026+) & F1 기술",
              labelEn: "🚗 Automobile History & F1 Tech",
            },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "cursor-pointer rounded-md border px-4 py-2 font-display text-xs font-black tracking-wider uppercase transition-colors sm:text-sm",
                isActive
                  ? "border-f1-red bg-f1-red text-white shadow-sm"
                  : "border-f1-border bg-f1-surface text-f1-text-secondary hover:border-f1-red/50 hover:text-f1-text"
              )}
            >
              {isKo ? tab.labelKo : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: F1 HISTORY ==================== */}
      {activeTab === "f1" ? (
        <div className="space-y-6">
          {/* Quick Milestone Ribbon */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                year: "1950",
                labelKo: "실버스톤 첫 월드 챔피언십",
                labelEn: "First World Championship at Silverstone",
              },
              {
                year: "1962 / 1981",
                labelKo: "알루미늄 → 카본 모노코크 혁명",
                labelEn: "Aluminium to Carbon Monocoque",
              },
              {
                year: "1994 / 2018",
                labelKo: "이몰라 안전 개혁 & 헤일로 도입",
                labelEn: "Imola Safety Reset & Halo Era",
              },
              {
                year: "2026",
                labelKo: "액티브 에어로 · 50/50 전동화 · 11팀",
                labelEn: "Active Aero · 50/50 Hybrid · 11 Teams",
              },
            ].map((m) => (
              <Card key={m.year} variant="default" className="p-4">
                <div className="font-mono text-lg font-black text-f1-red">
                  {m.year}
                </div>
                <div className="mt-1 text-xs font-semibold text-f1-text">
                  {isKo ? m.labelKo : m.labelEn}
                </div>
              </Card>
            ))}
          </div>

          {/* 8 Chronological F1 Era Cards */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {F1_HISTORY_ERAS.map((era) => (
              <Card
                key={era.id}
                variant="default"
                className="relative overflow-hidden p-5 sm:p-6"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1.5"
                  style={{ backgroundColor: era.accentHex }}
                />
                <div className="pl-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-black tracking-wider text-f1-red">
                      {era.period}
                    </span>
                    <span className="rounded-full border border-f1-border bg-f1-bg-alt px-2.5 py-0.5 font-display text-[10px] font-bold tracking-wider text-f1-text-secondary uppercase">
                      {isKo ? era.badgeKo : era.badgeEn}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-black tracking-tight text-f1-text">
                    {isKo ? era.titleKo : era.titleEn}
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
                    {isKo ? era.summaryKo : era.summaryEn}
                  </p>

                  <div className="mt-4 space-y-1.5 rounded-lg border border-f1-border bg-f1-bg-alt p-3 text-xs">
                    <div>
                      <span className="font-display font-bold text-f1-text-muted uppercase">
                        {isKo ? "대표 인물 · " : "Icons · "}
                      </span>
                      <span className="font-medium text-f1-text">
                        {isKo ? era.legendsKo : era.legendsEn}
                      </span>
                    </div>
                    <div>
                      <span className="font-display font-bold text-f1-text-muted uppercase">
                        {isKo ? "전설의 머신 · " : "Iconic Cars · "}
                      </span>
                      <span className="font-mono text-[11px] text-f1-text-secondary">
                        {era.iconicCars}
                      </span>
                    </div>
                  </div>

                  <ul className="mt-3.5 space-y-1.5 text-xs text-f1-text-secondary">
                    {(isKo ? era.turningPointsKo : era.turningPointsEn).map(
                      (pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-f1-red" />
                          <span>{pt}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              </Card>
            ))}
          </div>

          {/* Complete 1906–2026 F1 Chronological Timeline */}
          <Card variant="default" className="overflow-hidden p-0">
            <div className="space-y-3 border-b border-f1-border bg-f1-bg-alt p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-base font-black tracking-wide text-f1-text uppercase sm:text-lg">
                    {isKo
                      ? `F1 역사 전체 연표 (1906–2026 · ${F1_CHRONOLOGY_MILESTONES.length}대 사건)`
                      : `Complete F1 Chronology (1906–2026 · ${F1_CHRONOLOGY_MILESTONES.length} Milestones)`}
                  </h2>
                  <p className="mt-0.5 text-xs text-f1-text-secondary">
                    {isKo
                      ? "1906년 최초 프랑스 그랑프리부터 2026년 11개 팀·액티브 에어로 시대까지 결정적 순간을 연도순으로 정리했습니다."
                      : "Every defining Formula One moment from the 1906 French GP to the 2026 Active-Aero reset."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setF1ChronoLandmarkOnly((prev) => !prev)}
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1.5 font-display text-xs font-black transition-colors",
                      f1ChronoLandmarkOnly
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-red/40 bg-f1-red/10 text-f1-red hover:bg-f1-red/20"
                    )}
                  >
                    {isKo ? "★ 핵심 분기점만" : "★ Landmarks Only"}
                  </button>
                  <input
                    type="search"
                    value={f1ChronoQuery}
                    onChange={(e) => setF1ChronoQuery(e.target.value)}
                    placeholder={
                      isKo ? "연도, 세나, 터보, 헤일로 검색..." : "Search year, Senna, Halo..."
                    }
                    className="w-full rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-56"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setF1ChronoEra("all")}
                  className={cn(
                    "cursor-pointer rounded px-2.5 py-1 font-mono text-[11px] font-bold transition-colors",
                    f1ChronoEra === "all"
                      ? "bg-f1-text text-f1-surface"
                      : "bg-f1-surface text-f1-text-secondary hover:text-f1-text"
                  )}
                >
                  {isKo ? "전체 시대" : "ALL ERAS"}
                </button>
                {F1_HISTORY_ERAS.map((era) => (
                  <button
                    key={era.id}
                    type="button"
                    onClick={() => setF1ChronoEra(era.id)}
                    className={cn(
                      "cursor-pointer rounded px-2.5 py-1 font-mono text-[11px] font-bold transition-colors",
                      f1ChronoEra === era.id
                        ? "bg-f1-red text-white"
                        : "bg-f1-surface text-f1-text-secondary hover:text-f1-text"
                    )}
                  >
                    {era.period}
                  </button>
                ))}
                <span className="ml-auto font-mono text-[11px] text-f1-text-muted">
                  {filteredF1Chrono.length} {isKo ? "건" : "events"}
                </span>
              </div>
            </div>

            {filteredF1Chrono.length === 0 ? (
              <div className="p-8 text-center text-xs text-f1-text-muted">
                {isKo
                  ? "검색 조건에 일치하는 F1 역사 사건이 없습니다."
                  : "No F1 historical milestones match your filter."}
              </div>
            ) : (
              <div className="divide-y divide-f1-border">
                {filteredF1Chrono.map((ev) => (
                  <div
                    key={ev.id}
                    className={cn(
                      "grid grid-cols-1 gap-1.5 px-5 py-3 sm:grid-cols-[88px_1fr] sm:items-start sm:gap-4",
                      ev.isLandmark
                        ? "border-l-4 border-l-f1-red bg-f1-red/[0.04]"
                        : "hover:bg-f1-bg-alt/50"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-black text-f1-red tabular-nums">
                        {ev.year}
                      </span>
                      {ev.isLandmark ? (
                        <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white sm:hidden">
                          ★ {isKo ? "핵심" : "KEY"}
                        </span>
                      ) : null}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={cn(
                            "font-display text-xs text-f1-text sm:text-sm",
                            ev.isLandmark ? "font-black" : "font-bold"
                          )}
                        >
                          {isKo ? ev.titleKo : ev.titleEn}
                        </h3>
                        {ev.isLandmark ? (
                          <span className="hidden rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white sm:inline">
                            ★ {isKo ? "핵심 분기점" : "LANDMARK"}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-f1-text-secondary">
                        {isKo ? ev.detailKo : ev.detailEn}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Cross-links to deep archives */}
          <Card
            variant="default"
            className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <h3 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                {isKo
                  ? "연도별 실제 기록과 규정도 함께 탐색해 보세요"
                  : "Explore Year-by-Year Season Data & Rulebooks"}
              </h3>
              <p className="mt-0.5 text-xs text-f1-text-secondary">
                {isKo
                  ? "1950년 초대 시즌부터 2027년까지 모든 그랑프리 일정, 역대 챔피언 순위, 시대별 FIA 규정집이 연동되어 있습니다."
                  : "Browse all 78 seasons of race calendars (1950–2027), WDC/WCC standings, and FIA regulations."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={ROUTES.races}
                className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-display text-xs font-bold text-f1-text hover:border-f1-red hover:text-f1-red"
              >
                {isKo ? "1950–2027 캘린더 →" : "1950–2027 Calendar →"}
              </Link>
              <Link
                href={ROUTES.standings}
                className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-display text-xs font-bold text-f1-text hover:border-f1-red hover:text-f1-red"
              >
                {isKo ? "1950–2026 순위 →" : "1950–2026 Standings →"}
              </Link>
              <Link
                href={ROUTES.regulations}
                className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-display text-xs font-bold text-f1-text hover:border-f1-red hover:text-f1-red"
              >
                {isKo ? "FIA 규정집 →" : "FIA Regulations →"}
              </Link>
            </div>
          </Card>
        </div>
      ) : null}

      {/* ==================== TAB 2: F1 ACCIDENTS & SAFETY ARCHIVE ==================== */}
      {activeTab === "accidents" ? (
        <div className="space-y-6">
          {/* Memorial & Safety Context Banner */}
          <Card variant="red" className="p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="max-w-3xl">
                <div className="font-mono text-[11px] font-bold tracking-[0.16em] text-f1-red uppercase">
                  {isKo
                    ? "IN MEMORIAM · SAFETY WRITTEN IN LESSONS"
                    : "IN MEMORIAM · SAFETY WRITTEN IN LESSONS"}
                </div>
                <h2 className="mt-1 font-display text-lg font-black text-f1-text">
                  {isKo
                    ? "비극을 잊지 않고 공학으로 생명을 지켜낸 F1 안전의 역사"
                    : "How Every Tragedy & Near-Miss Transformed F1 Into a Survival-Cell Marvel"}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary">
                  {isKo
                    ? "초창기 F1은 매 시즌 드라이버가 목숨을 잃던 가장 위험한 스포츠였지만, 모든 사고의 원인을 철저히 분석해 카본 서바이벌 셀·HANS·VSC·헤일로(Halo)를 도입한 결과 2000년대 이후 25년간 GP 사망자가 1명(2014 쥘 비앙키)으로 줄어들었고 75G·67G 충돌에서도 생존하는 수준에 도달했습니다."
                    : "Early Formula One claimed drivers every season, yet forensic engineering after each tragedy created carbon survival cells, HANS, VSC, and the titanium Halo—reducing fatalities from 15+ per decade to near-zero while allowing drivers to walk away from 75G and 67G impacts."}
                </p>
              </div>
              <div className="grid shrink-0 grid-cols-2 gap-2 font-mono text-center">
                <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-3.5 py-2.5">
                  <div className="text-lg font-black text-f1-text">
                    {F1_MEMORIAL_ROLL.length}
                  </div>
                  <div className="text-[10px] text-f1-text-muted">
                    {isKo ? "추모 드라이버 (52–15)" : "Fatalities (52–15)"}
                  </div>
                </div>
                <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5">
                  <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                    0
                  </div>
                  <div className="text-[10px] text-emerald-700 dark:text-emerald-300">
                    {isKo ? "2020년대 사망자" : "2020s Fatalities"}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* All-Seasons Interactive F1 Accidents World Map */}
          <div ref={accidentsMapRef} className="scroll-mt-24">
            <F1AccidentsMap
              incidents={filteredIncidents}
              memorialRoll={filteredMemorial}
              activeDecade={incidentDecade}
              focusedVenueId={focusedMapVenueId}
              focusNonce={mapFocusNonce}
            />
          </div>

          {/* Decade Fatality Reduction Visual Chart */}
          <Card variant="default" className="p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-black tracking-wide text-f1-text uppercase">
                {isKo
                  ? "10년별 F1 드라이버 사망 추이 & 안전 혁신"
                  : "F1 Driver Fatalities by Decade & Safety Breakthroughs"}
              </h3>
              <div className="flex items-center gap-3 font-mono text-[10px] text-f1-text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-f1-red" />
                  {isKo ? "GP 주말" : "GP Weekends"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
                  {isKo ? "인디 500 · 테스트 · 비챔피언십" : "Indy 500 / Test / Non-Champ"}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {F1_FATALITY_DECADES.map((row) => {
                const total = row.gpWeekends + row.indyAndOther;
                const gpWidth = (row.gpWeekends / maxDecadeTotal) * 100;
                const otherWidth = (row.indyAndOther / maxDecadeTotal) * 100;
                return (
                  <div
                    key={row.decade}
                    className="grid grid-cols-1 gap-1.5 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 sm:grid-cols-[72px_180px_1fr] sm:items-center sm:gap-3"
                  >
                    <div className="flex items-center justify-between sm:block">
                      <span className="font-mono text-xs font-black text-f1-text">
                        {row.decade}
                      </span>
                      <span className="font-mono text-xs font-bold text-f1-red sm:hidden">
                        {total}
                        {isKo ? "명" : ""}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex h-3 flex-1 overflow-hidden rounded-full bg-f1-chip">
                        {gpWidth > 0 ? (
                          <div
                            className="h-full bg-f1-red"
                            style={{ width: `${gpWidth}%` }}
                          />
                        ) : null}
                        {otherWidth > 0 ? (
                          <div
                            className="h-full bg-amber-500"
                            style={{ width: `${otherWidth}%` }}
                          />
                        ) : null}
                      </div>
                      <span className="hidden w-9 text-right font-mono text-xs font-black text-f1-text sm:inline">
                        {total}
                      </span>
                    </div>

                    <p className="text-[11px] text-f1-text-secondary">
                      {isKo ? row.safetyShiftKo : row.safetyShiftEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Filter & Search Bar for Major Incidents */}
          <Card variant="default" className="space-y-3 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "all", ko: "전체", en: "All" },
                    { id: "fatality", ko: "치명적 비극", en: "Fatalities" },
                    { id: "survival", ko: "기적적 생존", en: "Survivals" },
                    {
                      id: "title_collision",
                      ko: "타이틀 충돌",
                      en: "Title Collisions",
                    },
                    {
                      id: "turning_point",
                      ko: "안전 전환점",
                      en: "Turning Points",
                    },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setIncidentCategory(cat.id)}
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1 font-display text-[11px] font-bold uppercase transition-colors",
                      incidentCategory === cat.id
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                    )}
                  >
                    {isKo ? cat.ko : cat.en}
                  </button>
                ))}
              </div>

              <input
                type="search"
                value={incidentQuery}
                onChange={(e) => setIncidentQuery(e.target.value)}
                placeholder={
                  isKo
                    ? "드라이버, 서킷, 연도, 헤일로 검색..."
                    : "Search driver, circuit, year, Halo..."
                }
                className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-64"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 border-t border-f1-border pt-2.5">
              <span className="mr-1 font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                {isKo ? "연대:" : "Decade:"}
              </span>
              {INCIDENT_DECADES.map((dec) => (
                <button
                  key={dec}
                  type="button"
                  onClick={() => setIncidentDecade(dec)}
                  className={cn(
                    "cursor-pointer rounded px-2 py-0.5 font-mono text-[11px] font-bold transition-colors",
                    incidentDecade === dec
                      ? "bg-f1-text text-f1-surface"
                      : "bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                  )}
                >
                  {dec === "all" ? (isKo ? "전체" : "ALL") : dec}
                </button>
              ))}
              <span className="ml-auto font-mono text-[11px] text-f1-text-muted">
                {filteredIncidents.length} {isKo ? "건" : "items"}
              </span>
            </div>
          </Card>

          {/* Detailed Incident Cards */}
          {filteredIncidents.length === 0 ? (
            <Card variant="default" className="p-8 text-center text-sm text-f1-text-muted">
              {isKo
                ? "조건에 일치하는 사고 기록이 없습니다."
                : "No incidents match your filter."}
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filteredIncidents.map((inc) => {
                const catStyle = CATEGORY_STYLES[inc.category];
                return (
                  <Card
                    key={inc.id}
                    variant="default"
                    className="flex flex-col justify-between p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-black text-f1-red">
                            {inc.date}
                          </span>
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 font-display text-[10px] font-bold uppercase",
                              catStyle.badgeCls
                            )}
                          >
                            {isKo ? catStyle.labelKo : catStyle.labelEn}
                          </span>
                        </div>
                        {inc.gForce ? (
                          <span className="rounded bg-f1-red/12 px-2 py-0.5 font-mono text-[10px] font-black text-f1-red">
                            ⚡ {inc.gForce}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="mt-2 font-display text-base font-black text-f1-text">
                        {isKo ? inc.titleKo : inc.titleEn}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-f1-text-muted">
                        <span>📍 {isKo ? inc.circuitKo : inc.circuitEn}</span>
                        <span>👤 {isKo ? inc.driversKo : inc.driversEn}</span>
                        <button
                          type="button"
                          onClick={() => handleJumpToAccidentMap(inc.circuitEn)}
                          className="ml-auto cursor-pointer rounded border border-f1-border bg-f1-bg-alt px-2 py-0.5 font-mono text-[10px] font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red"
                        >
                          {isKo ? "🗺️ 지도 보기" : "🗺️ Show on Map"}
                        </button>
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-f1-text-secondary">
                        {isKo ? inc.whatHappenedKo : inc.whatHappenedEn}
                      </p>
                    </div>

                    <div className="mt-4 rounded-lg border border-f1-border bg-f1-bg-alt p-3">
                      <div className="font-display text-[10px] font-black tracking-wider text-f1-red uppercase">
                        {isKo
                          ? "🛡️ 이 사고가 바꾼 안전 규정 · 유산"
                          : "🛡️ Safety Legacy & Rule Changes"}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-f1-text">
                        {isKo ? inc.safetyLegacyKo : inc.safetyLegacyEn}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Complete Chronological Memorial Roll Table (1952–2015) */}
          <Card variant="default" className="overflow-hidden p-0">
            <div className="flex flex-col gap-3 border-b border-f1-border bg-f1-bg-alt p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-base font-black text-f1-text uppercase">
                  {isKo
                    ? `F1 역대 추모 전체 명단 (1952–2015 · 총 ${F1_MEMORIAL_ROLL.length}명)`
                    : `Complete F1 Driver Fatality Memorial Roll (1952–2015 · ${F1_MEMORIAL_ROLL.length} Drivers)`}
                </h3>
                <p className="mt-0.5 text-xs text-f1-text-secondary">
                  {isKo
                    ? "월드 챔피언십 GP 주말, 1950–1960 챔피언십 인디 500, F1 테스트 및 비챔피언십 F1 경기에서 희생된 모든 드라이버 기록입니다."
                    : "Includes World Championship GP weekends, 1950–1960 Championship Indy 500s, official/private F1 testing, and non-championship F1 races."}
                </p>
              </div>
              <input
                type="search"
                value={memorialQuery}
                onChange={(e) => setMemorialQuery(e.target.value)}
                placeholder={
                  isKo ? "이름, 팀, 서킷 검색..." : "Search name, team, track..."
                }
                className="w-full rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-56"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 border-b border-f1-border px-5 py-2.5">
              {(["all", "gp", "indy500", "test", "non_champ"] as const).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setMemorialFilter(type)}
                    className={cn(
                      "cursor-pointer rounded border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors",
                      memorialFilter === type
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                    )}
                  >
                    {type === "all"
                      ? isKo
                        ? `전체 (${F1_MEMORIAL_ROLL.length})`
                        : `All (${F1_MEMORIAL_ROLL.length})`
                      : isKo
                        ? MEMORIAL_EVENT_LABELS[type].ko
                        : MEMORIAL_EVENT_LABELS[type].en}
                  </button>
                )
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-xs">
                <thead>
                  <tr className="border-b border-f1-border bg-f1-surface font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                    <th className="px-4 py-2.5">{isKo ? "날짜" : "Date"}</th>
                    <th className="px-4 py-2.5">{isKo ? "드라이버" : "Driver"}</th>
                    <th className="px-4 py-2.5">{isKo ? "컨스트럭터" : "Constructor"}</th>
                    <th className="px-4 py-2.5">{isKo ? "서킷" : "Circuit"}</th>
                    <th className="px-4 py-2.5">{isKo ? "구분" : "Event"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-f1-border">
                  {visibleMemorial.map(
                    ([, date, driver, constructor, circuit, eventType]) => {
                      const badge = MEMORIAL_EVENT_LABELS[eventType];
                      return (
                        <tr
                          key={`${date}-${driver}`}
                          className="transition-colors hover:bg-f1-surface-hover"
                        >
                          <td className="px-4 py-2 font-mono text-[11px] text-f1-text-muted">
                            {date}
                          </td>
                          <td className="px-4 py-2 font-display font-bold text-f1-text">
                            {driver}
                          </td>
                          <td className="px-4 py-2 text-f1-text-secondary">
                            {constructor}
                          </td>
                          <td className="px-4 py-2 text-f1-text-secondary">
                            <button
                              type="button"
                              onClick={() => handleJumpToAccidentMap(circuit)}
                              className="inline-flex cursor-pointer items-center gap-1 text-left transition-colors hover:text-f1-red hover:underline"
                              title={isKo ? "지도에서 위치 보기" : "Locate on map"}
                            >
                              <span>{circuit}</span>
                              <span className="font-mono text-[10px] text-f1-red">
                                ↗
                              </span>
                            </button>
                          </td>
                          <td className="px-4 py-2">
                            <span
                              className={cn(
                                "inline-block rounded border px-2 py-0.5 font-mono text-[10px] font-bold",
                                badge.cls
                              )}
                            >
                              {isKo ? badge.ko : badge.en}
                            </span>
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>

            {filteredMemorial.length > 14 &&
            !memorialQuery.trim() &&
            memorialFilter === "all" ? (
              <div className="border-t border-f1-border bg-f1-bg-alt p-3 text-center">
                <button
                  type="button"
                  onClick={() => setShowFullMemorial((prev) => !prev)}
                  className="cursor-pointer rounded-md border border-f1-border bg-f1-surface px-4 py-1.5 font-display text-xs font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red"
                >
                  {showFullMemorial
                    ? isKo
                      ? "접기 ▲"
                      : "Show Less ▲"
                    : isKo
                      ? `전체 ${filteredMemorial.length}명 명단 모두 보기 ▼`
                      : `Show All ${filteredMemorial.length} Drivers ▼`}
                </button>
              </div>
            ) : null}
          </Card>
        </div>
      ) : null}

      {/* ==================== TAB 3: AUTOMOBILE HISTORY & F1 TECH TRANSFER ==================== */}
      {activeTab === "automobile" ? (
        <div className="space-y-6">
          {/* Automobile History KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                year: "1769",
                labelKo: "퀴뇨 최초 자력 주행 증기차",
                labelEn: "Cugnot's First Steam Vehicle",
              },
              {
                year: "1886",
                labelKo: "벤츠 페이턴트 모터바겐 특허",
                labelEn: "Benz Patent-Motorwagen",
              },
              {
                year: "1908 / 1959",
                labelKo: "포드 모델 T & 볼보 3점식 벨트",
                labelEn: "Model T & Volvo 3-Point Belt",
              },
              {
                year: "1997 / 2026",
                labelKo: "프리우스 하이브리드 → EV · SDV",
                labelEn: "Prius Hybrid → EV & SDV Era",
              },
            ].map((stat) => (
              <Card key={stat.year} variant="default" className="p-4">
                <div className="font-mono text-lg font-black text-f1-red">
                  {stat.year}
                </div>
                <div className="mt-1 text-xs font-semibold text-f1-text">
                  {isKo ? stat.labelKo : stat.labelEn}
                </div>
              </Card>
            ))}
          </div>

          {/* 7 Automobile History Era Cards */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {AUTO_HISTORY_ERAS.map((era) => (
              <Card
                key={era.id}
                variant="default"
                className="relative overflow-hidden p-5 sm:p-6"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1.5"
                  style={{ backgroundColor: era.accentHex }}
                />
                <div className="pl-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-black tracking-wider text-f1-red">
                      {era.period}
                    </span>
                    <span className="rounded-full border border-f1-border bg-f1-bg-alt px-2.5 py-0.5 font-display text-[10px] font-bold tracking-wider text-f1-text-secondary uppercase">
                      {isKo ? era.badgeKo : era.badgeEn}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-black tracking-tight text-f1-text">
                    {isKo ? era.titleKo : era.titleEn}
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
                    {isKo ? era.summaryKo : era.summaryEn}
                  </p>

                  <div className="mt-3 rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs">
                    <span className="font-display font-bold text-f1-text-muted uppercase">
                      {isKo ? "핵심 개척자 · " : "Pioneers · "}
                    </span>
                    <span className="font-medium text-f1-text">
                      {isKo ? era.pioneersKo : era.pioneersEn}
                    </span>
                  </div>

                  <ul className="mt-3 space-y-1.5 text-xs text-f1-text-secondary">
                    {(isKo ? era.landmarksKo : era.landmarksEn).map((lm) => (
                      <li key={lm} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-f1-red" />
                        <span>{lm}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            ))}
          </div>

          {/* 7-Stage Powertrain Evolution Table */}
          <Card variant="default" className="overflow-hidden p-0">
            <div className="border-b border-f1-border bg-f1-bg-alt px-5 py-4">
              <h2 className="font-display text-lg font-black text-f1-text">
                {isKo
                  ? "자동차 동력원(파워트레인) 7단계 대변천사 (1769–2026+)"
                  : "7-Stage Automobile Powertrain Evolution (1769–2026+)"}
              </h2>
              <p className="mt-0.5 text-xs text-f1-text-secondary">
                {isKo
                  ? "증기기관과 초기 전기·가솔린 경쟁을 거쳐 대량 내연기관, 하이브리드, 800V 전기차, 전고체·수소·100% e-Fuel까지의 진화입니다."
                  : "From 1769 steam carriages through mass ICE, EFI/turbos, hybrids, 800V EVs, and solid-state / e-Fuel."}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-f1-border bg-f1-surface font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                    <th className="w-28 px-4 py-3">{isKo ? "시대" : "Period"}</th>
                    <th className="w-56 px-4 py-3">{isKo ? "동력 세대" : "Powertrain Era"}</th>
                    <th className="px-4 py-3">{isKo ? "대표 모델" : "Iconic Vehicles"}</th>
                    <th className="px-4 py-3">{isKo ? "효율 · 기술 특징" : "Key Breakthrough"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-f1-border">
                  {AUTO_POWERTRAIN_EVOLUTION.map((row) => {
                    const isCurrent = row.id === "pt-bev" || row.id === "pt-future";
                    return (
                      <tr
                        key={row.id}
                        className={cn(
                          "transition-colors hover:bg-f1-bg-alt/60",
                          isCurrent ? "bg-f1-red/[0.04]" : ""
                        )}
                      >
                        <td className="px-4 py-3 font-mono font-black text-f1-red">
                          {row.period}
                        </td>
                        <td className="px-4 py-3 font-display font-black text-f1-text">
                          {isKo ? row.stageKo : row.stageEn}
                        </td>
                        <td className="px-4 py-3 text-f1-text-secondary">
                          {isKo ? row.representativeKo : row.representativeEn}
                        </td>
                        <td className="px-4 py-3 text-f1-text-secondary">
                          <span className="font-bold text-f1-text">
                            {isKo ? row.shareOrRoleKo : row.shareOrRoleEn}
                          </span>
                          {" — "}
                          {isKo ? row.efficiencyNoteKo : row.efficiencyNoteEn}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* 7-Stage Body & Chassis Design Evolution */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="inline-block h-5 w-1.5 bg-f1-red" />
              <h2 className="font-display text-lg font-black tracking-wide text-f1-text uppercase">
                {isKo
                  ? "자동차 차체 · 디자인 · 섀시 7단계 변천"
                  : "7-Stage Body, Design & Chassis Evolution"}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-4">
              {AUTO_BODY_DESIGN_EVOLUTION.map((stage) => (
                <Card key={stage.id} variant="default" className="p-4">
                  <div className="font-mono text-xs font-black text-f1-red">
                    {stage.period}
                  </div>
                  <h3 className="mt-1 font-display text-sm font-black text-f1-text">
                    {isKo ? stage.styleKo : stage.styleEn}
                  </h3>
                  <div className="mt-1.5 rounded bg-f1-bg-alt px-2 py-1 text-[11px] font-bold text-f1-text-secondary">
                    {isKo ? stage.chassisKo : stage.chassisEn}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary">
                    {isKo ? stage.highlightKo : stage.highlightEn}
                  </p>
                  <div className="mt-2 font-mono text-[10px] text-f1-text-muted">
                    {stage.icons}
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Korean Automotive History Strip */}
          <Card variant="default" className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-black tracking-wide text-f1-text uppercase sm:text-lg">
                {isKo
                  ? "🇰🇷 대한민국 자동차 변천사 (1955 시발 → 2026 글로벌 Top 3 & 800V EV)"
                  : "🇰🇷 South Korean Automotive History (1955 Sibal → 2026 Global Top 3)"}
              </h2>
              <span className="font-mono text-xs font-bold text-f1-red">
                1955 – 2026
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {KOREAN_AUTO_MILESTONES.map((kr) => (
                <div
                  key={kr.year}
                  className="rounded-lg border border-f1-border bg-f1-bg-alt p-3.5"
                >
                  <div className="font-mono text-xs font-black text-f1-red">
                    {kr.year}
                  </div>
                  <div className="mt-1 font-display text-sm font-black text-f1-text">
                    {isKo ? kr.modelKo : kr.modelEn}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-f1-text-secondary">
                    {isKo ? kr.significanceKo : kr.significanceEn}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Searchable 30 World & Korean Auto Landmarks (1769–2026+) */}
          <Card variant="default" className="overflow-hidden p-0">
            <div className="space-y-3 border-b border-f1-border bg-f1-bg-alt p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-base font-black tracking-wide text-f1-text uppercase sm:text-lg">
                    {isKo
                      ? `세계 · 한국 자동차 핵심 발명 연표 (1769–2026 · ${AUTO_CHRONOLOGY_MILESTONES.length}선)`
                      : `Complete Automobile Invention Timeline (1769–2026 · ${AUTO_CHRONOLOGY_MILESTONES.length} Landmarks)`}
                  </h2>
                  <p className="mt-0.5 text-xs text-f1-text-secondary">
                    {isKo
                      ? "동력원·안전·차체·한국차·미래 기술 분야별 모든 결정적 발명을 연도순으로 검색할 수 있습니다."
                      : "Search every major breakthrough in powertrains, safety, chassis engineering, Korea, and future mobility."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAutoLandmarkOnly((prev) => !prev)}
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1.5 font-display text-xs font-black transition-colors",
                      autoLandmarkOnly
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-red/40 bg-f1-red/10 text-f1-red hover:bg-f1-red/20"
                    )}
                  >
                    {isKo ? "★ 핵심 발명만" : "★ Core Only"}
                  </button>
                  <input
                    type="search"
                    value={autoChronoQuery}
                    onChange={(e) => setAutoChronoQuery(e.target.value)}
                    placeholder={
                      isKo ? "벤츠, 안전벨트, ABS, 포니, EV 검색..." : "Search Benz, ABS, Prius, EV..."
                    }
                    className="w-full rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-56"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  ["all", "powertrain", "safety", "chassis", "korea", "future"] as const
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAutoChronoCat(cat)}
                    className={cn(
                      "cursor-pointer rounded px-2.5 py-1 font-display text-[11px] font-bold transition-colors",
                      autoChronoCat === cat
                        ? "bg-f1-red text-white"
                        : "bg-f1-surface text-f1-text-secondary hover:text-f1-text"
                    )}
                  >
                    {cat === "all"
                      ? isKo
                        ? "전체"
                        : "All"
                      : isKo
                        ? AUTO_CAT_LABELS[cat].ko
                        : AUTO_CAT_LABELS[cat].en}
                  </button>
                ))}
                <span className="ml-auto font-mono text-[11px] text-f1-text-muted">
                  {filteredAutoChrono.length} {isKo ? "건" : "items"}
                </span>
              </div>
            </div>

            {filteredAutoChrono.length === 0 ? (
              <div className="p-8 text-center text-xs text-f1-text-muted">
                {isKo
                  ? "검색 조건에 일치하는 자동차 발명 기록이 없습니다."
                  : "No automobile invention landmarks match your filter."}
              </div>
            ) : (
              <div className="divide-y divide-f1-border">
                {filteredAutoChrono.map((item) => {
                  const catBadge = AUTO_CAT_LABELS[item.category];
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "grid grid-cols-1 gap-1.5 px-5 py-3 sm:grid-cols-[88px_1fr] sm:items-start sm:gap-4",
                        item.isLandmark
                          ? "border-l-4 border-l-f1-red bg-f1-red/[0.04]"
                          : "hover:bg-f1-bg-alt/50"
                      )}
                    >
                      <div className="font-mono text-sm font-black text-f1-red tabular-nums">
                        {item.year}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={cn(
                              "font-display text-xs text-f1-text sm:text-sm",
                              item.isLandmark ? "font-black" : "font-bold"
                            )}
                          >
                            {isKo ? item.titleKo : item.titleEn}
                          </h3>
                          <span
                            className={cn(
                              "rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold",
                              catBadge.cls
                            )}
                          >
                            {isKo ? catBadge.ko : catBadge.en}
                          </span>
                          {item.isLandmark ? (
                            <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                              ★ {isKo ? "핵심" : "KEY"}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-f1-text-secondary">
                          {isKo ? item.detailKo : item.detailEn}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* F1-to-Road Technology Transfer */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="inline-block h-5 w-1.5 bg-f1-red" />
              <h2 className="font-display text-lg font-black tracking-wide text-f1-text uppercase">
                {isKo
                  ? `F1에서 일반 양산차로 전해진 ${ALL_F1_TO_ROAD_TECH.length}대 핵심 기술`
                  : `${ALL_F1_TO_ROAD_TECH.length} Core F1 Innovations That Reached Everyday Road Cars`}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {ALL_F1_TO_ROAD_TECH.map((tech) => (
                <Card key={tech.id} variant="default" className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-black text-f1-text">
                      {isKo ? tech.nameKo : tech.nameEn}
                    </h3>
                    <span className="shrink-0 rounded bg-f1-red/12 px-2 py-0.5 font-mono text-[10px] font-bold text-f1-red">
                      {tech.yearIntroduced}
                    </span>
                  </div>
                  <div className="mt-2.5 space-y-2 text-xs">
                    <div className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2">
                      <span className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                        {isKo ? "F1 기원" : "F1 Origin"}
                      </span>
                      <p className="mt-0.5 text-f1-text-secondary">
                        {isKo ? tech.f1OriginKo : tech.f1OriginEn}
                      </p>
                    </div>
                    <div className="rounded-md border border-emerald-500/30 bg-emerald-500/8 px-3 py-2">
                      <span className="font-mono text-[10px] font-bold text-emerald-700 uppercase dark:text-emerald-300">
                        {isKo ? "양산차 적용" : "Road Car Impact"}
                      </span>
                      <p className="mt-0.5 text-f1-text">
                        {isKo ? tech.roadImpactKo : tech.roadImpactEn}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
