"use client";

import { Card } from "@/components/common/Card";
import {
  ATR_ALLOCATION_SCALE,
  BANNED_INNOVATIONS,
  F1_FLAG_RULES,
  F1_PENALTY_RULES,
  PU_COMPONENT_ALLOCATIONS,
  SHORTENED_RACE_POINTS_RULES,
} from "@/features/regulations/data/f1SportingAndBannedData";
import type {
  F1FlagRule,
  F1PenaltyRule,
} from "@/features/regulations/types/regulation";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

function FlagSwatch({ pattern }: { pattern: F1FlagRule["pattern"] }) {
  if (pattern === "checkered") {
    return (
      <div
        aria-hidden="true"
        className="grid h-8 w-12 shrink-0 grid-cols-4 grid-rows-3 overflow-hidden rounded border border-f1-border shadow-xs"
      >
        {Array.from({ length: 12 }).map((_, idx) => {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          const isBlack = (row + col) % 2 === 0;
          return (
            <span
              key={idx}
              className={isBlack ? "bg-zinc-900" : "bg-white"}
            />
          );
        })}
      </div>
    );
  }

  if (pattern === "blackOrange") {
    return (
      <div
        aria-hidden="true"
        className="flex h-8 w-12 shrink-0 items-center justify-center rounded border border-zinc-700 bg-zinc-950 shadow-xs"
      >
        <span className="h-4 w-4 rounded-full bg-orange-500" />
      </div>
    );
  }

  if (pattern === "blackWhite") {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-12 shrink-0 rounded border border-f1-border shadow-xs"
        style={{
          background:
            "linear-gradient(135deg, #111116 0%, #111116 50%, #FFFFFF 50%, #FFFFFF 100%)",
        }}
      />
    );
  }

  if (pattern === "yellowRed") {
    return (
      <div
        aria-hidden="true"
        className="grid h-8 w-12 shrink-0 grid-cols-5 overflow-hidden rounded border border-amber-600 shadow-xs"
      >
        <span className="bg-amber-400" />
        <span className="bg-f1-red" />
        <span className="bg-amber-400" />
        <span className="bg-f1-red" />
        <span className="bg-amber-400" />
      </div>
    );
  }

  if (pattern === "white") {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-12 shrink-0 rounded border border-zinc-400 bg-white shadow-xs"
      />
    );
  }

  const solidColors: Record<
    Exclude<
      F1FlagRule["pattern"],
      "checkered" | "blackOrange" | "blackWhite" | "yellowRed" | "white"
    >,
    string
  > = {
    green: "bg-emerald-500 border-emerald-600",
    yellow: "bg-amber-400 border-amber-500",
    red: "bg-f1-red border-red-700",
    blue: "bg-blue-600 border-blue-700",
    black: "bg-zinc-950 border-zinc-700",
  };

  return (
    <div
      aria-hidden="true"
      className={cn(
        "h-8 w-12 shrink-0 rounded border shadow-xs",
        solidColors[pattern]
      )}
    />
  );
}

const PENALTY_SEVERITY_STYLES: Record<F1PenaltyRule["severity"], string> = {
  minor:
    "border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300",
  major:
    "border-orange-500/40 bg-orange-500/12 text-orange-700 dark:text-orange-300",
  severe: "border-f1-red/50 bg-f1-red/12 text-f1-red",
};

export function FlagsPenaltiesSection() {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  return (
    <div className="space-y-6">
      {/* 8 Official FIA Flags */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block h-4 w-1.5 rounded-full bg-f1-red" />
            <h2 className="font-display text-lg font-black text-f1-text">
              {t.regulations.flagsSectionTitle}
            </h2>
          </div>
          <span className="font-mono text-xs text-f1-text-muted">
            {F1_FLAG_RULES.length} {isKo ? "종" : "FLAGS"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {F1_FLAG_RULES.map((flag) => (
            <Card
              key={flag.id}
              variant="default"
              className={cn(
                "flex flex-col justify-between p-4",
                flag.isCritical
                  ? "border-2 border-f1-red/45 bg-gradient-to-br from-f1-red/[0.06] via-f1-surface to-f1-surface shadow-sm"
                  : ""
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <FlagSwatch pattern={flag.pattern} />
                    <h3
                      className={cn(
                        "font-display text-sm leading-snug text-f1-text",
                        flag.isCritical ? "font-black" : "font-bold"
                      )}
                    >
                      {isKo ? flag.nameKo : flag.nameEn}
                    </h3>
                  </div>
                  {flag.isCritical ? (
                    <span className="shrink-0 rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white uppercase">
                      ★ {isKo ? "핵심" : "KEY"}
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-f1-text-secondary">
                  {isKo ? flag.meaningKo : flag.meaningEn}
                </p>
              </div>
              <div
                className={cn(
                  "mt-3 rounded-md border px-3 py-2 text-[11px] leading-relaxed text-f1-text",
                  flag.isCritical
                    ? "border-f1-red/35 bg-f1-red/10 font-bold"
                    : "border-f1-border bg-f1-bg-alt"
                )}
              >
                <span className="font-mono text-[10px] font-black tracking-wider text-f1-red uppercase">
                  {isKo ? "드라이버 의무: " : "ACTION: "}
                </span>
                {isKo ? flag.driverActionKo : flag.driverActionEn}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Safety Car vs VSC Strip */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card variant="team" teamColor="#D97706" className="p-5">
          <div className="font-mono text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            SC · SAFETY CAR
          </div>
          <h3 className="mt-1 font-display text-base font-black text-f1-text">
            {isKo
              ? "세이프티 카 (SC) 출동 규정"
              : "Physical Safety Car (SC) Protocol"}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary">
            {isKo
              ? "대형 사고나 트랙 정리 필요 시 실제 세이프티 카가 선두 앞에 합류해 전 차량을 대열로 묶고 추월을 금지합니다. 피트스톱 시간 손실이 평소의 약 절반으로 줄어 전략적 '공짜 피트스톱' 변수가 발생하며, 랩다운 차량은 재개 전 선두를 추월해 대열 후미로 합류(Unlap)할 수 있습니다."
              : "Deployed when heavy recovery or barrier work is required. The field bunches behind the Safety Car with overtaking prohibited, cutting pit-stop time loss nearly in half. Lapped cars may be instructed to unlap themselves before the rolling restart."}
          </p>
        </Card>

        <Card variant="team" teamColor="#0891B2" className="p-5">
          <div className="font-mono text-[11px] font-bold tracking-widest text-cyan-600 uppercase dark:text-cyan-400">
            VSC · VIRTUAL SAFETY CAR
          </div>
          <h3 className="mt-1 font-display text-base font-black text-f1-text">
            {isKo
              ? "버추얼 세이프티 카 (VSC) 규정"
              : "Virtual Safety Car (VSC) Delta Protocol"}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary">
            {isKo
              ? "실제 차량 출동 없이 모든 드라이버가 스티어링 대시보드 델타 타임에 맞춰 즉시 약 35% 감속해 기존 격차를 그대로 유지합니다. 종료 예고 후 10~15초 사이 불규칙한 시점에 그린 플래그로 전환됩니다."
              : "Neutralizes the race without bunching the pack—every driver must stay above a mandatory dashboard delta (~35% slower) across every mini-sector. Ends at a randomized moment 10–15 seconds after the 'VSC Ending' message."}
          </p>
        </Card>
      </div>

      {/* Penalties & Super Licence Points Table */}
      <Card variant="default" className="overflow-hidden">
        <div className="border-b border-f1-border bg-f1-bg-alt px-5 py-4">
          <h2 className="font-display text-lg font-black text-f1-text">
            {t.regulations.penaltiesTableTitle}
          </h2>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {t.regulations.penaltiesTableSubtitle}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-f1-border bg-f1-bg-alt/60 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                <th className="w-56 px-4 py-3">{t.regulations.colPenalty}</th>
                <th className="w-24 px-4 py-3 text-center">
                  {t.regulations.colSeverity}
                </th>
                <th className="px-4 py-3">{t.regulations.colExecution}</th>
                <th className="px-4 py-3">{t.regulations.colTriggers}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-f1-border text-sm">
              {F1_PENALTY_RULES.map((pen) => {
                const isSevere = pen.severity === "severe";
                return (
                  <tr
                    key={pen.id}
                    className={cn(
                      "transition-colors hover:bg-f1-bg-alt/60",
                      isSevere ? "bg-f1-red/[0.05]" : ""
                    )}
                  >
                    <td className="px-4 py-3.5 font-display text-xs font-black text-f1-text">
                      <div className="flex items-center gap-1.5">
                        {isSevere ? (
                          <span className="text-f1-red" aria-hidden="true">
                            ★
                          </span>
                        ) : null}
                        <span>{isKo ? pen.nameKo : pen.nameEn}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={cn(
                          "inline-block rounded border px-2 py-0.5 font-mono text-[10px] font-bold uppercase",
                          PENALTY_SEVERITY_STYLES[pen.severity]
                        )}
                      >
                        {pen.severity === "minor"
                          ? isKo
                            ? "경징계"
                            : "MINOR"
                          : pen.severity === "major"
                            ? isKo
                              ? "중징계"
                              : "MAJOR"
                            : isKo
                              ? "★ 최고수위"
                              : "★ SEVERE"}
                      </span>
                    </td>
                    <td
                      className={cn(
                        "px-4 py-3.5 text-xs",
                        isSevere
                          ? "font-bold text-f1-text"
                          : "text-f1-text-secondary"
                      )}
                    >
                      {isKo ? pen.executionKo : pen.executionEn}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-f1-text-secondary">
                      {isKo ? pen.commonTriggersKo : pen.commonTriggersEn}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function WeekendRaceRulesSection() {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  const coreRuleCards = [
    {
      color: "#E10600",
      badge: "107% RULE",
      title: isKo ? "퀄리파잉 107% 규정" : "107% Qualifying Rule",
      body: isKo
        ? "Q1에서 최속 랩타임의 107% 이내 기록을 세우지 못하면 원칙적으로 결선 출전 불가(단, 연습주행에서 충분한 페이스를 입증하면 스튜어드 재량 출전 허용)."
        : "Any driver failing to set a Q1 lap within 107% of the fastest Q1 time is excluded from starting unless stewards grant permission based on strong practice pace.",
    },
    {
      color: "#3671C6",
      badge: "PARC FERMÉ",
      title: isKo ? "파크 페르메 (셋업 봉인)" : "Parc Fermé Conditions",
      body: isKo
        ? "예선(Q1) 시작 시점부터 결선 스타트까지 서스펜션·기어비·공력 셋업 변경이 엄격히 금지됩니다. 임의 변경 시 피트레인 스타트 페널티가 부과됩니다(스프린트 주말에는 스프린트 종료 후 일시 해제)."
        : "From the moment a car leaves the pit lane in Qualifying until race start, setup changes are frozen. Breaking Parc Fermé forces a pit-lane start (Sprint weekends reopen Parc Fermé between Sprint and GP Qualifying).",
    },
    {
      color: "#9333EA",
      badge: "TYRE RULES",
      title: isKo ? "타이어 할당 & 2종 컴파운드 의무" : "Tyre Allocation & 2-Compound Rule",
      body: isKo
        ? "일반 주말 드라이 타이어 13세트(스프린트 12세트)가 지급됩니다. 마른 노면 레이스에서는 반드시 서로 다른 2종류 이상의 드라이 컴파운드(예: 미디엄+하드)를 사용해야 하며, 웨트·인터미디어트 사용 시 면제됩니다."
        : "13 dry sets per Standard weekend (12 on Sprint weekends) chosen from Pirelli's C1–C6 range. Dry Grands Prix require running at least 2 different dry slick compounds unless Wet or Intermediate tyres are used.",
    },
    {
      color: "#D97706",
      badge: "305 KM · 2H / 3H",
      title: isKo ? "레이스 거리 & 최대 시간 상한" : "Race Distance & Clock Limits",
      body: isKo
        ? "모든 그랑프리는 305km를 넘는 최소 랩수로 진행됩니다(모나코 예외: 260km). 실제 주행은 최대 2시간, 레드플래그 중단 시간을 포함한 전체 경기 시간은 최대 3시간을 넘길 수 없습니다."
        : "Every Grand Prix runs the minimum laps exceeding 305 km (Monaco exception: 260 km). Active racing is capped at 2 hours, and the total clock including Red Flag suspensions cannot exceed 3 hours.",
    },
    {
      color: "#16A34A",
      badge: "SUPER LICENCE",
      title: isKo ? "슈퍼라이선스 40점 & 루키 FP1 의무" : "Super Licence (40 pts) & Rookie FP1",
      body: isKo
        ? "F1 출전을 위해 만 18세 이상, 최근 3년간 FIA 하위 카테고리(F2·F3 등) 포인트 40점 이상과 F1 머신 300km 주행이 필요합니다. 각 팀은 시즌 중 차량당 2회(팀당 총 4회) 루키 드라이버를 FP1에 의무 출전시켜야 합니다."
        : "Requires age 18+, 40 FIA Super Licence points over 3 seasons, and 300 km in an F1 car. Every team must also field rookie drivers (≤2 GP starts) in 2 FP1 sessions per car (4 per team) each season.",
    },
    {
      color: "#0891B2",
      badge: "COST CAP · ATR",
      title: isKo ? "예산 상한제 & 풍동 핸디캡 (ATR)" : "Cost Cap & ATR Aero Handicap",
      body: isKo
        ? "팀 운영비는 엄격한 예산 상한제(드라이버·상위 임원 3인 연봉·마케팅 제외)로 통제됩니다. 공력 개발(풍동/CFD) 시간은 전 시즌 WCC 1위 70%부터 최하위·신규 팀 115%까지 순위 역비례로 차등 배분됩니다."
        : "Team expenditure is capped annually (excluding drivers, top 3 executives, and marketing). Wind tunnel & CFD testing time uses a sliding handicap from 70% for the WCC champion up to 115% for the lowest-ranked or new constructor.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Standard vs Sprint Weekend Format */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card variant="team" teamColor="#E10600" className="p-5">
          <div className="font-mono text-[11px] font-bold tracking-widest text-f1-red uppercase">
            STANDARD GRAND PRIX WEEKEND
          </div>
          <h3 className="mt-1 font-display text-base font-black text-f1-text">
            {isKo ? "일반 그랑프리 주말 포맷 (3일)" : "Standard 3-Day Weekend Format"}
          </h3>
          <ol className="mt-3 space-y-2 text-xs text-f1-text-secondary">
            <li className="flex items-center gap-2">
              <span className="w-12 shrink-0 rounded bg-f1-bg-alt px-1.5 py-0.5 text-center font-mono font-bold text-f1-text">
                FRI
              </span>
              <span>
                {isKo
                  ? "FP1 (60분) → FP2 (60분) — 타이어·롱런 데이터 수집"
                  : "FP1 (60m) → FP2 (60m) — setup & long-run tyre work"}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-12 shrink-0 rounded bg-f1-bg-alt px-1.5 py-0.5 text-center font-mono font-bold text-f1-text">
                SAT
              </span>
              <span>
                {isKo
                  ? "FP3 (60분) → 그랑프리 퀄리파잉 (Q1·Q2·Q3 / 파크 페르메 개시)"
                  : "FP3 (60m) → Grand Prix Qualifying (Q1·Q2·Q3, Parc Fermé begins)"}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-12 shrink-0 rounded bg-f1-red px-1.5 py-0.5 text-center font-mono font-bold text-white">
                SUN
              </span>
              <span className="font-bold text-f1-text">
                {isKo
                  ? "그랑프리 본선 레이스 (305 km · Top 10 25~1점)"
                  : "Grand Prix Race (305 km · Top 10 25–1 pts)"}
              </span>
            </li>
          </ol>
        </Card>

        <Card variant="team" teamColor="#D97706" className="p-5">
          <div className="font-mono text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            F1 SPRINT WEEKEND (6 ROUNDS / SEASON)
          </div>
          <h3 className="mt-1 font-display text-base font-black text-f1-text">
            {isKo ? "스프린트 주말 포맷 (연 6회)" : "F1 Sprint Weekend Format"}
          </h3>
          <ol className="mt-3 space-y-2 text-xs text-f1-text-secondary">
            <li className="flex items-center gap-2">
              <span className="w-12 shrink-0 rounded bg-f1-bg-alt px-1.5 py-0.5 text-center font-mono font-bold text-f1-text">
                FRI
              </span>
              <span>
                {isKo
                  ? "FP1 (단독 60분) → 스프린트 퀄리파잉 (SQ1·SQ2·SQ3: 12/10/8분)"
                  : "Single FP1 (60m) → Sprint Qualifying (SQ1·SQ2·SQ3: 12/10/8m)"}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-12 shrink-0 rounded bg-amber-500 px-1.5 py-0.5 text-center font-mono font-bold text-white">
                SAT
              </span>
              <span>
                {isKo
                  ? "스프린트 (100 km · Top 8 8~1점) → 파크 페르메 일시 해제 → GP 퀄리파잉"
                  : "Sprint (100 km · Top 8 8–1 pts) → Parc Fermé Reopens → GP Qualifying"}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-12 shrink-0 rounded bg-f1-red px-1.5 py-0.5 text-center font-mono font-bold text-white">
                SUN
              </span>
              <span className="font-bold text-f1-text">
                {isKo
                  ? "그랑프리 본선 레이스 (305 km · 풀 포인트)"
                  : "Grand Prix Race (305 km · Full Points)"}
              </span>
            </li>
          </ol>
        </Card>
      </div>

      {/* 6 Core Operational Rule Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {coreRuleCards.map((item) => (
          <Card
            key={item.badge}
            variant="team"
            teamColor={item.color}
            className="p-4 sm:p-5"
          >
            <span
              className="inline-block rounded px-2 py-0.5 font-mono text-[10px] font-black text-white"
              style={{ backgroundColor: item.color }}
            >
              {item.badge}
            </span>
            <h3 className="mt-2.5 font-display text-base font-black text-f1-text">
              {item.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary">
              {item.body}
            </p>
          </Card>
        ))}
      </div>

      {/* Shortened Race Reduced Points Table */}
      <Card variant="default" className="overflow-hidden">
        <div className="border-b border-f1-border bg-f1-bg-alt px-5 py-4">
          <h2 className="font-display text-lg font-black text-f1-text">
            {t.regulations.shortenedRaceTitle}
          </h2>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {t.regulations.shortenedRaceSubtitle}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-f1-border bg-f1-bg-alt/60 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                <th className="w-60 px-4 py-3">{t.regulations.colDistance}</th>
                <th className="px-4 py-3">{t.regulations.colScale}</th>
                <th className="px-4 py-3">{t.regulations.colNotes}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-f1-border text-sm">
              {SHORTENED_RACE_POINTS_RULES.map((rule) => (
                <tr
                  key={rule.id}
                  className="transition-colors hover:bg-f1-bg-alt/60"
                >
                  <td className="px-4 py-3 text-xs font-bold text-f1-text">
                    {isKo ? rule.distanceKo : rule.distanceEn}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-f1-red">
                    {rule.scale}
                  </td>
                  <td className="px-4 py-3 text-xs text-f1-text-secondary">
                    {isKo ? rule.noteKo : rule.noteEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* PU Component Limits & Grid Penalties */}
      <Card variant="default" className="overflow-hidden">
        <div className="border-b border-f1-border bg-f1-bg-alt px-5 py-4">
          <h2 className="font-display text-lg font-black text-f1-text">
            {t.regulations.puLimitTitle}
          </h2>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {t.regulations.puLimitSubtitle}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left">
            <thead>
              <tr className="border-b border-f1-border bg-f1-bg-alt/60 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                <th className="px-4 py-3">{t.regulations.colComponent}</th>
                <th className="w-36 px-4 py-3 text-center">
                  {t.regulations.colSeasonLimit}
                </th>
                <th className="w-36 px-4 py-3 text-center">
                  {t.regulations.colFirstExtra}
                </th>
                <th className="w-36 px-4 py-3 text-center">
                  {t.regulations.colNextExtra}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-f1-border text-sm">
              {PU_COMPONENT_ALLOCATIONS.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-f1-bg-alt/60"
                >
                  <td className="px-4 py-3 font-display text-xs font-bold text-f1-text">
                    {isKo ? row.componentKo : row.componentEn}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-xs font-black text-f1-text">
                    {row.seasonLimit}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-xs font-bold text-f1-red">
                    {row.firstExtraPenalty}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                    {row.subsequentPenalty}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ATR Wind Tunnel & CFD Sliding Scale Table */}
      <Card variant="default" className="overflow-hidden">
        <div className="border-b border-f1-border bg-f1-bg-alt px-5 py-4">
          <h2 className="font-display text-lg font-black text-f1-text">
            {t.regulations.atrTitle}
          </h2>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {t.regulations.atrSubtitle}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse text-left">
            <thead>
              <tr className="border-b border-f1-border bg-f1-bg-alt/60 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                <th className="w-52 px-4 py-3">{t.regulations.colWccPos}</th>
                <th className="px-4 py-3">{t.regulations.colAtrPct}</th>
                <th className="w-40 px-4 py-3 text-right">
                  {t.regulations.colWindTunnelRuns}
                </th>
                <th className="w-40 px-4 py-3 text-right">
                  {t.regulations.colCfdItems}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-f1-border text-sm">
              {ATR_ALLOCATION_SCALE.map((row) => {
                const isBaseline = row.allocationPct === 100;
                const barWidth = Math.round((row.allocationPct / 115) * 100);
                const note = isKo ? row.noteKo : row.noteEn;
                return (
                  <tr
                    key={row.id}
                    className={cn(
                      "transition-colors hover:bg-f1-bg-alt/60",
                      isBaseline ? "bg-f1-red/[0.04]" : ""
                    )}
                  >
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-xs font-bold text-f1-text">
                          {isKo ? row.wccPosKo : row.wccPosEn}
                        </span>
                        {note ? (
                          <span className="rounded bg-f1-chip px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-secondary">
                            {note}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-f1-bg-alt">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              row.allocationPct <= 80
                                ? "bg-f1-red"
                                : row.allocationPct <= 100
                                  ? "bg-amber-500"
                                  : "bg-emerald-500"
                            )}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-black text-f1-text tabular-nums">
                          {row.allocationPct}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-f1-text tabular-nums">
                      {row.windTunnelRuns.toLocaleString("en-US")} {isKo ? "회" : "runs"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-f1-text-secondary tabular-nums">
                      {row.cfdGeometries.toLocaleString("en-US")} CFD
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function BannedTechSection() {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-4 py-3 text-xs text-f1-text-secondary">
        {t.regulations.bannedTechIntro}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {BANNED_INNOVATIONS.map((item) => (
          <Card
            key={item.id}
            variant="team"
            teamColor={item.teamColor}
            className="flex flex-col justify-between p-4 sm:p-5"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-f1-chip px-2 py-0.5 font-mono text-[11px] font-bold text-f1-text">
                    {item.yearsActive}
                  </span>
                  <span className="text-xs font-bold text-f1-text-secondary">
                    {item.pioneerTeam}
                  </span>
                </div>
                <span className="rounded border border-f1-red/40 bg-f1-red/12 px-2 py-0.5 font-mono text-[10px] font-black text-f1-red uppercase">
                  {isKo ? `${item.bannedYear} 금지` : `BANNED ${item.bannedYear}`}
                </span>
              </div>

              <h3 className="mt-3 font-display text-base font-black text-f1-text sm:text-lg">
                {isKo ? item.nameKo : item.nameEn}
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
                {isKo ? item.howItWorkedKo : item.howItWorkedEn}
              </p>
            </div>

            <div className="mt-4 rounded-lg border border-f1-border bg-f1-bg-alt p-3 text-xs">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-red uppercase">
                {t.regulations.whyBannedLabel}
              </div>
              <p className="mt-0.5 leading-relaxed text-f1-text">
                {isKo ? item.whyBannedKo : item.whyBannedEn}
              </p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
