"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import {
  DriverContractsTrackerSection,
  TeammateH2hBoardSection,
} from "@/features/compare/components/TeammateAndContractsSection";
import { DriverPortrait } from "@/features/driver/components/DriverPortrait";
import type { Driver } from "@/features/driver/types/driver";
import { F1CarLiverySvg } from "@/features/team/components/F1CarLiverySvg";
import type { Team } from "@/features/team/types/team";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

interface HeadToHeadCompareViewProps {
  drivers: Driver[];
  teams: Team[];
}

interface DriverCareerRecord {
  titles: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  starts: number;
  paceRating: number; // 0-100
  racecraft: number; // 0-100
  consistency: number; // 0-100
}

interface TeamCareerRecord {
  titles: number;
  wins: number;
  podiums: number;
  poles: number;
  founded: number;
  aeroRating: number;
  puRating: number;
  pitStopRating: number;
}

const DRIVER_CAREER_STATS: Record<string, DriverCareerRecord> = {
  "max-verstappen": { titles: 4, wins: 65, podiums: 115, poles: 42, fastestLaps: 34, starts: 215, paceRating: 98, racecraft: 97, consistency: 96 },
  "lando-norris": { titles: 1, wins: 11, podiums: 36, poles: 14, fastestLaps: 14, starts: 152, paceRating: 94, racecraft: 91, consistency: 92 },
  "charles-leclerc": { titles: 0, wins: 9, podiums: 46, poles: 27, fastestLaps: 11, starts: 171, paceRating: 96, racecraft: 92, consistency: 89 },
  "lewis-hamilton": { titles: 7, wins: 105, podiums: 202, poles: 104, fastestLaps: 67, starts: 380, paceRating: 95, racecraft: 97, consistency: 95 },
  "oscar-piastri": { titles: 0, wins: 6, podiums: 20, poles: 4, fastestLaps: 5, starts: 70, paceRating: 91, racecraft: 92, consistency: 91 },
  "george-russell": { titles: 0, wins: 4, podiums: 19, poles: 6, fastestLaps: 9, starts: 152, paceRating: 92, racecraft: 89, consistency: 91 },
  "kimi-antonelli": { titles: 0, wins: 0, podiums: 2, poles: 0, fastestLaps: 1, starts: 24, paceRating: 88, racecraft: 85, consistency: 82 },
  "fernando-alonso": { titles: 2, wins: 32, podiums: 106, poles: 22, fastestLaps: 26, starts: 425, paceRating: 91, racecraft: 98, consistency: 94 },
  "carlos-sainz": { titles: 0, wins: 4, podiums: 27, poles: 6, fastestLaps: 4, starts: 230, paceRating: 89, racecraft: 91, consistency: 92 },
  "alex-albon": { titles: 0, wins: 0, podiums: 2, poles: 0, fastestLaps: 0, starts: 128, paceRating: 86, racecraft: 87, consistency: 88 },
  "pierre-gasly": { titles: 0, wins: 1, podiums: 5, poles: 0, fastestLaps: 3, starts: 177, paceRating: 86, racecraft: 86, consistency: 85 },
  "esteban-ocon": { titles: 0, wins: 1, podiums: 4, poles: 0, fastestLaps: 1, starts: 180, paceRating: 84, racecraft: 86, consistency: 85 },
  "nico-hulkenberg": { titles: 0, wins: 0, podiums: 1, poles: 1, fastestLaps: 2, starts: 251, paceRating: 86, racecraft: 84, consistency: 87 },
  "lance-stroll": { titles: 0, wins: 0, podiums: 3, poles: 1, fastestLaps: 0, starts: 190, paceRating: 79, racecraft: 80, consistency: 78 },
  "liam-lawson": { titles: 0, wins: 0, podiums: 0, poles: 0, fastestLaps: 0, starts: 35, paceRating: 84, racecraft: 85, consistency: 82 },
  "isack-hadjar": { titles: 0, wins: 0, podiums: 0, poles: 0, fastestLaps: 0, starts: 24, paceRating: 84, racecraft: 83, consistency: 81 },
  "ollie-bearman": { titles: 0, wins: 0, podiums: 0, poles: 0, fastestLaps: 0, starts: 27, paceRating: 85, racecraft: 84, consistency: 82 },
  "gabriel-bortoleto": { titles: 0, wins: 0, podiums: 0, poles: 0, fastestLaps: 0, starts: 24, paceRating: 84, racecraft: 83, consistency: 83 },
  "franco-colapinto": { titles: 0, wins: 0, podiums: 0, poles: 0, fastestLaps: 0, starts: 30, paceRating: 84, racecraft: 84, consistency: 80 },
  "arvid-lindblad": { titles: 0, wins: 0, podiums: 0, poles: 0, fastestLaps: 0, starts: 1, paceRating: 82, racecraft: 81, consistency: 79 },
  "sergio-perez": { titles: 0, wins: 6, podiums: 39, poles: 3, fastestLaps: 12, starts: 281, paceRating: 85, racecraft: 89, consistency: 84 },
  "valtteri-bottas": { titles: 0, wins: 10, podiums: 67, poles: 20, fastestLaps: 19, starts: 246, paceRating: 86, racecraft: 84, consistency: 88 },
};

const TEAM_CAREER_STATS: Record<string, TeamCareerRecord> = {
  mclaren: { titles: 10, wins: 195, podiums: 535, poles: 168, founded: 1966, aeroRating: 96, puRating: 94, pitStopRating: 95 },
  ferrari: { titles: 16, wins: 248, podiums: 830, poles: 253, founded: 1950, aeroRating: 93, puRating: 94, pitStopRating: 91 },
  "red-bull": { titles: 6, wins: 124, podiums: 286, poles: 105, founded: 2005, aeroRating: 95, puRating: 91, pitStopRating: 97 },
  mercedes: { titles: 8, wins: 129, podiums: 301, poles: 140, founded: 1954, aeroRating: 91, puRating: 96, pitStopRating: 92 },
  "aston-martin": { titles: 0, wins: 0, podiums: 9, poles: 0, founded: 2021, aeroRating: 88, puRating: 90, pitStopRating: 86 },
  williams: { titles: 9, wins: 114, podiums: 313, poles: 128, founded: 1977, aeroRating: 84, puRating: 94, pitStopRating: 88 },
  alpine: { titles: 2, wins: 21, podiums: 60, poles: 20, founded: 1981, aeroRating: 82, puRating: 92, pitStopRating: 85 },
  "racing-bulls": { titles: 0, wins: 2, podiums: 5, poles: 1, founded: 2006, aeroRating: 84, puRating: 90, pitStopRating: 87 },
  haas: { titles: 0, wins: 0, podiums: 0, poles: 1, founded: 2016, aeroRating: 83, puRating: 93, pitStopRating: 84 },
  audi: { titles: 0, wins: 0, podiums: 0, poles: 0, founded: 2026, aeroRating: 82, puRating: 85, pitStopRating: 84 },
  cadillac: { titles: 0, wins: 0, podiums: 0, poles: 0, founded: 2026, aeroRating: 78, puRating: 91, pitStopRating: 81 },
};

const DEFAULT_DRIVER_STATS: DriverCareerRecord = {
  titles: 0,
  wins: 0,
  podiums: 0,
  poles: 0,
  fastestLaps: 0,
  starts: 10,
  paceRating: 82,
  racecraft: 82,
  consistency: 82,
};

const DEFAULT_TEAM_STATS: TeamCareerRecord = {
  titles: 0,
  wins: 0,
  podiums: 0,
  poles: 0,
  founded: 2026,
  aeroRating: 80,
  puRating: 85,
  pitStopRating: 82,
};

interface RadarAxis {
  label: string;
  a: number; // 0..100
  b: number; // 0..100
}

function DualRadarChart({
  axes,
  colorA,
  colorB,
  labelA,
  labelB,
}: {
  axes: RadarAxis[];
  colorA: string;
  colorB: string;
  labelA: string;
  labelB: string;
}) {
  const cx = 140;
  const cy = 128;
  const r = 86;
  const count = axes.length;

  const pointAt = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * r * ratio,
      y: cy + Math.sin(angle) * r * ratio,
    };
  };

  const toPoly = (values: number[]) =>
    values
      .map((val, idx) => {
        const pt = pointAt(idx, Math.max(0.08, Math.min(1, val / 100)));
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 280 256"
        className="h-60 w-full max-w-[300px]"
        role="img"
        aria-label={`${labelA} vs ${labelB} radar chart`}
      >
        {[0.25, 0.5, 0.75, 1].map((ring) => (
          <polygon
            key={ring}
            points={axes
              .map((_, idx) => {
                const pt = pointAt(idx, ring);
                return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
              })
              .join(" ")}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
        ))}

        {axes.map((axis, idx) => {
          const end = pointAt(idx, 1);
          const lbl = pointAt(idx, 1.2);
          return (
            <g key={axis.label}>
              <line
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-f1-text-secondary font-mono text-[9px] font-bold uppercase"
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        <polygon
          points={toPoly(axes.map((x) => x.a))}
          fill={colorA}
          fillOpacity="0.24"
          stroke={colorA}
          strokeWidth="2.2"
        />
        <polygon
          points={toPoly(axes.map((x) => x.b))}
          fill={colorB}
          fillOpacity="0.22"
          stroke={colorB}
          strokeWidth="2.2"
          strokeDasharray="4 2"
        />
      </svg>

      <div className="mt-1 flex flex-wrap items-center justify-center gap-4 font-mono text-[11px] font-bold">
        <span className="inline-flex items-center gap-1.5 text-f1-text">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: colorA }}
          />
          {labelA}
        </span>
        <span className="inline-flex items-center gap-1.5 text-f1-text">
          <span
            className="h-2.5 w-2.5 rounded-full border border-white/40"
            style={{ backgroundColor: colorB }}
          />
          {labelB}
        </span>
      </div>
    </div>
  );
}

function StatCompareRow({
  label,
  valueA,
  valueB,
  colorA,
  colorB,
  suffix = "",
}: {
  label: string;
  valueA: number;
  valueB: number;
  colorA: string;
  colorB: string;
  suffix?: string;
}) {
  const max = Math.max(valueA, valueB, 1);
  const pctA = Math.round((valueA / max) * 100);
  const pctB = Math.round((valueB / max) * 100);
  const aWins = valueA > valueB;
  const bWins = valueB > valueA;

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-3 items-center text-xs">
        <span
          className={cn(
            "font-mono text-sm tabular-nums",
            aWins ? "font-black text-f1-text" : "font-semibold text-f1-text-secondary"
          )}
        >
          {valueA.toLocaleString()}
          {suffix}
        </span>
        <span className="text-center font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
          {label}
        </span>
        <span
          className={cn(
            "text-right font-mono text-sm tabular-nums",
            bWins ? "font-black text-f1-text" : "font-semibold text-f1-text-secondary"
          )}
        >
          {valueB.toLocaleString()}
          {suffix}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <div className="flex h-2 justify-end overflow-hidden rounded-full bg-f1-bg-alt">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pctA}%`, backgroundColor: colorA }}
          />
        </div>
        <div className="flex h-2 justify-start overflow-hidden rounded-full bg-f1-bg-alt">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pctB}%`, backgroundColor: colorB }}
          />
        </div>
      </div>
    </div>
  );
}

export function HeadToHeadCompareView({
  drivers,
  teams,
}: HeadToHeadCompareViewProps) {
  const searchParams = useSearchParams();
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const initialParam = searchParams.get("mode");
  const initialMode: "drivers" | "teams" | "teammates" | "contracts" =
    initialParam === "teams" ||
    initialParam === "teammates" ||
    initialParam === "contracts"
      ? initialParam
      : "drivers";
  const [mode, setMode] = useState<
    "drivers" | "teams" | "teammates" | "contracts"
  >(initialMode);

  const [driverAId, setDriverAId] = useState<string>(
    () =>
      drivers.find((d) => d.id === searchParams.get("a"))?.id ??
      drivers[0]?.id ??
      "max-verstappen"
  );
  const [driverBId, setDriverBId] = useState<string>(
    () =>
      drivers.find((d) => d.id === searchParams.get("b"))?.id ??
      drivers[1]?.id ??
      "lando-norris"
  );

  const [teamAId, setTeamAId] = useState<string>(
    () =>
      teams.find((t) => t.id === searchParams.get("a"))?.id ??
      teams[0]?.id ??
      "mclaren"
  );
  const [teamBId, setTeamBId] = useState<string>(
    () =>
      teams.find((t) => t.id === searchParams.get("b"))?.id ??
      teams[1]?.id ??
      "ferrari"
  );

  const [copied, setCopied] = useState(false);

  const teamColorMap = useMemo(
    () => new Map(teams.map((t) => [t.id, t.colorHex])),
    [teams]
  );

  const driverA = drivers.find((d) => d.id === driverAId) ?? drivers[0];
  const driverB = drivers.find((d) => d.id === driverBId) ?? drivers[1] ?? drivers[0];
  const teamA = teams.find((t) => t.id === teamAId) ?? teams[0];
  const teamB = teams.find((t) => t.id === teamBId) ?? teams[1] ?? teams[0];

  const colorA =
    mode === "drivers"
      ? teamColorMap.get(driverA?.teamId ?? "") ?? "#E10600"
      : teamA?.colorHex ?? "#E10600";
  const rawColorB =
    mode === "drivers"
      ? teamColorMap.get(driverB?.teamId ?? "") ?? "#06B6D4"
      : teamB?.colorHex ?? "#06B6D4";
  const colorB = rawColorB === colorA ? "#06B6D4" : rawColorB;

  const statsA = DRIVER_CAREER_STATS[driverA?.id ?? ""] ?? DEFAULT_DRIVER_STATS;
  const statsB = DRIVER_CAREER_STATS[driverB?.id ?? ""] ?? DEFAULT_DRIVER_STATS;
  const tStatsA = TEAM_CAREER_STATS[teamA?.id ?? ""] ?? DEFAULT_TEAM_STATS;
  const tStatsB = TEAM_CAREER_STATS[teamB?.id ?? ""] ?? DEFAULT_TEAM_STATS;

  const driverPresets = [
    { label: "VER vs NOR", a: "max-verstappen", b: "lando-norris" },
    { label: "LEC vs HAM", a: "charles-leclerc", b: "lewis-hamilton" },
    { label: "RUS vs ANT", a: "george-russell", b: "kimi-antonelli" },
    { label: "NOR vs PIA", a: "lando-norris", b: "oscar-piastri" },
    { label: "ALO vs SAI", a: "fernando-alonso", b: "carlos-sainz" },
  ];

  const teamPresets = [
    { label: "McLaren vs Ferrari", a: "mclaren", b: "ferrari" },
    { label: "Red Bull vs Mercedes", a: "red-bull", b: "mercedes" },
    { label: "Audi vs Cadillac", a: "audi", b: "cadillac" },
  ];

  const handleCopyShareUrl = async () => {
    const a = mode === "drivers" ? driverA?.id : teamA?.id;
    const b = mode === "drivers" ? driverB?.id : teamB?.id;
    if (!a || !b) return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    url.searchParams.set("a", a);
    url.searchParams.set("b", b);
    window.history.replaceState({}, "", url.toString());
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  const communityShareHref = useMemo(() => {
    const title =
      mode === "drivers"
        ? isKo
          ? `[1:1 비교] ${driverA?.name ?? ""} vs ${driverB?.name ?? ""} 누가 더 강할까?`
          : `[H2H] ${driverA?.name ?? ""} vs ${driverB?.name ?? ""}`
        : isKo
          ? `[팀 비교] ${teamA?.name ?? ""} vs ${teamB?.name ?? ""} 전력 비교`
          : `[Team H2H] ${teamA?.name ?? ""} vs ${teamB?.name ?? ""}`;
    const content =
      mode === "drivers"
        ? isKo
          ? `⚔️ ${driverA?.name} (${driverA?.points ?? 0} pts / 우승 ${statsA.wins}승) vs ${driverB?.name} (${driverB?.points ?? 0} pts / 우승 ${statsB.wins}승)\n\n• 페이스: ${statsA.paceRating} vs ${statsB.paceRating}\n• 레이스크래프트: ${statsA.racecraft} vs ${statsB.racecraft}\n• 일관성: ${statsA.consistency} vs ${statsB.consistency}\n\n여러분은 어느 드라이버 손을 들어주시겠나요?`
          : `⚔️ ${driverA?.name} (${driverA?.points ?? 0} pts, ${statsA.wins} wins) vs ${driverB?.name} (${driverB?.points ?? 0} pts, ${statsB.wins} wins)\n\nWho wins this matchup?`
        : isKo
          ? `🏎️ ${teamA?.name} (WCC ${tStatsA.titles}회 · ${tStatsA.wins}승) vs ${teamB?.name} (WCC ${tStatsB.titles}회 · ${tStatsB.wins}승)\n\n• 공력: ${tStatsA.aeroRating} vs ${tStatsB.aeroRating}\n• 파워유닛: ${tStatsA.puRating} vs ${tStatsB.puRating}\n• 피트스톱: ${tStatsA.pitStopRating} vs ${tStatsB.pitStopRating}`
          : `🏎️ ${teamA?.name} (${tStatsA.titles} WCC) vs ${teamB?.name} (${tStatsB.titles} WCC)`;
    return `${ROUTES.community}?compose=1&category=tech&title=${encodeURIComponent(title)}&content=${encodeURIComponent(content)}`;
  }, [driverA, driverB, isKo, mode, statsA, statsB, tStatsA, tStatsB, teamA, teamB]);

  const radarAxes: RadarAxis[] =
    mode === "drivers"
      ? [
          {
            label: isKo ? "2026 pts" : "2026 PTS",
            a: Math.min(100, Math.round(((driverA?.points ?? 0) / Math.max(driverA?.points ?? 1, driverB?.points ?? 1, 100)) * 100)),
            b: Math.min(100, Math.round(((driverB?.points ?? 0) / Math.max(driverA?.points ?? 1, driverB?.points ?? 1, 100)) * 100)),
          },
          { label: isKo ? "페이스" : "PACE", a: statsA.paceRating, b: statsB.paceRating },
          { label: isKo ? "배틀" : "RACECRAFT", a: statsA.racecraft, b: statsB.racecraft },
          { label: isKo ? "일관성" : "CONSISTENCY", a: statsA.consistency, b: statsB.consistency },
          {
            label: isKo ? "우승" : "WINS",
            a: Math.min(100, Math.round((statsA.wins / Math.max(statsA.wins, statsB.wins, 10)) * 100)),
            b: Math.min(100, Math.round((statsB.wins / Math.max(statsA.wins, statsB.wins, 10)) * 100)),
          },
          {
            label: isKo ? "경험" : "EXP",
            a: Math.min(100, Math.round((statsA.starts / Math.max(statsA.starts, statsB.starts, 100)) * 100)),
            b: Math.min(100, Math.round((statsB.starts / Math.max(statsA.starts, statsB.starts, 100)) * 100)),
          },
        ]
      : [
          {
            label: isKo ? "2026 pts" : "2026 PTS",
            a: Math.min(100, Math.round(((teamA?.points ?? 0) / Math.max(teamA?.points ?? 1, teamB?.points ?? 1, 150)) * 100)),
            b: Math.min(100, Math.round(((teamB?.points ?? 0) / Math.max(teamA?.points ?? 1, teamB?.points ?? 1, 150)) * 100)),
          },
          { label: isKo ? "에어로" : "AERO", a: tStatsA.aeroRating, b: tStatsB.aeroRating },
          { label: isKo ? "파워유닛" : "PU", a: tStatsA.puRating, b: tStatsB.puRating },
          { label: isKo ? "피트스톱" : "PIT", a: tStatsA.pitStopRating, b: tStatsB.pitStopRating },
          {
            label: isKo ? "우승" : "WINS",
            a: Math.min(100, Math.round((tStatsA.wins / Math.max(tStatsA.wins, tStatsB.wins, 20)) * 100)),
            b: Math.min(100, Math.round((tStatsB.wins / Math.max(tStatsA.wins, tStatsB.wins, 20)) * 100)),
          },
          {
            label: isKo ? "타이틀" : "TITLES",
            a: Math.min(100, Math.round((tStatsA.titles / Math.max(tStatsA.titles, tStatsB.titles, 5)) * 100)),
            b: Math.min(100, Math.round((tStatsB.titles / Math.max(tStatsA.titles, tStatsB.titles, 5)) * 100)),
          },
        ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isKo ? "HEAD-TO-HEAD TELEMETRY" : "HEAD-TO-HEAD TELEMETRY"}
        title={isKo ? "드라이버 · 팀 1:1 비교" : "Driver & Team Head-to-Head"}
        description={
          isKo
            ? "2026 그리드 22명 드라이버와 11개 컨스트럭터의 커리어 기록·시즌 성적·퍼포먼스 지표를 한눈에 비교해 보세요."
            : "Compare any two 2026 F1 drivers or constructors side-by-side with radar telemetry and career records."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
              <button
                type="button"
                onClick={() => setMode("drivers")}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 uppercase transition-colors",
                  mode === "drivers"
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {isKo ? "드라이버 비교" : "Drivers"}
              </button>
              <button
                type="button"
                onClick={() => setMode("teams")}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 uppercase transition-colors",
                  mode === "teams"
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {isKo ? "팀 비교" : "Constructors"}
              </button>
              <button
                type="button"
                onClick={() => setMode("teammates")}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 uppercase transition-colors",
                  mode === "teammates"
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {isKo ? "팀메이트 H2H" : "Teammate H2H"}
              </button>
              <button
                type="button"
                onClick={() => setMode("contracts")}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 uppercase transition-colors",
                  mode === "contracts"
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {isKo ? "계약 · 이적 시장" : "Contracts"}
              </button>
            </div>
            {mode === "drivers" || mode === "teams" ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleCopyShareUrl()}
                  className="uppercase"
                >
                  {copied
                    ? isKo
                      ? "✓ 링크 복사됨"
                      : "✓ Link Copied"
                    : isKo
                      ? "링크 복사"
                      : "Copy Link"}
                </Button>
                <Link href={communityShareHref}>
                  <Button variant="primary" size="sm" className="uppercase">
                    {isKo ? "커뮤니티 공유 →" : "Share Post →"}
                  </Button>
                </Link>
              </>
            ) : null}
          </div>
        }
      />

      {mode === "teammates" ? <TeammateH2hBoardSection /> : null}
      {mode === "contracts" ? <DriverContractsTrackerSection /> : null}

      {mode === "drivers" || mode === "teams" ? (
        <>
      {/* Quick Rivalry Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
          {isKo ? "인기 매치업:" : "POPULAR MATCHUPS:"}
        </span>
        {(mode === "drivers" ? driverPresets : teamPresets).map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              if (mode === "drivers") {
                setDriverAId(preset.a);
                setDriverBId(preset.b);
              } else {
                setTeamAId(preset.a);
                setTeamBId(preset.b);
              }
            }}
            className="cursor-pointer rounded-full border border-f1-border bg-f1-surface px-3 py-1 font-mono text-[11px] font-bold text-f1-text-secondary transition-colors hover:border-f1-red hover:text-f1-text"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Selector Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          { side: "A" as const, color: colorA },
          { side: "B" as const, color: colorB },
        ].map(({ side, color }) => {
          const d = side === "A" ? driverA : driverB;
          const tm = side === "A" ? teamA : teamB;
          return (
            <Card
              key={side}
              variant="default"
              className="overflow-hidden border-t-4 p-5"
              style={{ borderTopColor: color }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded px-2 py-0.5 font-mono text-[10px] font-black text-white uppercase"
                  style={{ backgroundColor: color }}
                >
                  {side === "A" ? "CONTENDER A" : "CONTENDER B"}
                </span>
                <select
                  aria-label={`Select ${mode} ${side}`}
                  value={mode === "drivers" ? d?.id : tm?.id}
                  onChange={(e) => {
                    if (mode === "drivers") {
                      if (side === "A") setDriverAId(e.target.value);
                      else setDriverBId(e.target.value);
                    } else {
                      if (side === "A") setTeamAId(e.target.value);
                      else setTeamBId(e.target.value);
                    }
                  }}
                  className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-display text-xs font-bold text-f1-text focus:border-f1-red focus:outline-none"
                >
                  {mode === "drivers"
                    ? drivers.map((item) => (
                        <option key={item.id} value={item.id}>
                          #{item.number} {item.name} ({item.teamName})
                        </option>
                      ))
                    : teams.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} ({item.powerUnit})
                        </option>
                      ))}
                </select>
              </div>

              {mode === "drivers" && d ? (
                <div className="mt-4 flex items-center gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-f1-border bg-f1-bg-alt">
                    <DriverPortrait
                      name={d.name}
                      code={d.code}
                      number={d.number}
                      teamColor={color}
                      imageUrl={d.imageUrl}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono text-2xl font-black"
                        style={{ color }}
                      >
                        #{d.number}
                      </span>
                      <span className="rounded bg-f1-chip px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-secondary">
                        {d.code}
                      </span>
                    </div>
                    <h2 className="truncate font-display text-xl font-black text-f1-text">
                      {d.name}
                    </h2>
                    <p className="text-xs text-f1-text-secondary">
                      {d.teamName} · {d.nationality}
                    </p>
                  </div>
                </div>
              ) : tm ? (
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-xl font-black text-f1-text">
                        {tm.name}
                      </h2>
                      <p className="text-xs text-f1-text-secondary">
                        {tm.fullName}
                      </p>
                    </div>
                    <span className="rounded bg-f1-bg-alt px-2 py-1 font-mono text-xs font-bold text-f1-text">
                      {tm.powerUnit}
                    </span>
                  </div>
                  <div className="rounded-lg border border-f1-border bg-f1-bg-alt/70 p-2">
                    <F1CarLiverySvg
                      teamId={tm.id}
                      primaryColor={tm.colorHex}
                      className="h-16 w-full"
                    />
                  </div>
                  <p className="font-mono text-[11px] text-f1-text-muted">
                    TP: {tm.teamPrincipal} · {tm.base}
                  </p>
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>

      {/* Radar + Detailed Head-to-Head Stats */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card variant="default" className="flex flex-col items-center justify-center p-5 lg:col-span-5">
          <div className="mb-2 font-mono text-[11px] font-bold tracking-[0.18em] text-f1-red uppercase">
            {isKo ? "6축 퍼포먼스 레이더" : "6-AXIS PERFORMANCE RADAR"}
          </div>
          <DualRadarChart
            axes={radarAxes}
            colorA={colorA}
            colorB={colorB}
            labelA={mode === "drivers" ? driverA?.code ?? "A" : teamA?.name ?? "A"}
            labelB={mode === "drivers" ? driverB?.code ?? "B" : teamB?.name ?? "B"}
          />
        </Card>

        <Card variant="default" className="space-y-4 p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-f1-border pb-3">
            <h3 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo ? "커리어 & 시즌 스탯 대결" : "Career & Season Stat Breakdown"}
            </h3>
            <span className="font-mono text-[10px] text-f1-text-muted uppercase">
              2026 GRID
            </span>
          </div>

          {mode === "drivers" && driverA && driverB ? (
            <div className="space-y-3.5">
              <StatCompareRow
                label={isKo ? "2026 시즌 포인트" : "2026 Points"}
                valueA={driverA.points}
                valueB={driverB.points}
                colorA={colorA}
                colorB={colorB}
                suffix=" pts"
              />
              <StatCompareRow
                label={isKo ? "월드 챔피언 (WDC)" : "World Titles"}
                valueA={statsA.titles}
                valueB={statsB.titles}
                colorA={colorA}
                colorB={colorB}
              />
              <StatCompareRow
                label={isKo ? "통산 우승" : "GP Wins"}
                valueA={statsA.wins}
                valueB={statsB.wins}
                colorA={colorA}
                colorB={colorB}
              />
              <StatCompareRow
                label={isKo ? "포디움" : "Podiums"}
                valueA={statsA.podiums}
                valueB={statsB.podiums}
                colorA={colorA}
                colorB={colorB}
              />
              <StatCompareRow
                label={isKo ? "폴 포지션" : "Pole Positions"}
                valueA={statsA.poles}
                valueB={statsB.poles}
                colorA={colorA}
                colorB={colorB}
              />
              <StatCompareRow
                label={isKo ? "패스티스트 랩" : "Fastest Laps"}
                valueA={statsA.fastestLaps}
                valueB={statsB.fastestLaps}
                colorA={colorA}
                colorB={colorB}
              />
              <StatCompareRow
                label={isKo ? "그랑프리 출전" : "GP Starts"}
                valueA={statsA.starts}
                valueB={statsB.starts}
                colorA={colorA}
                colorB={colorB}
              />
            </div>
          ) : teamA && teamB ? (
            <div className="space-y-3.5">
              <StatCompareRow
                label={isKo ? "2026 시즌 포인트" : "2026 Points"}
                valueA={teamA.points}
                valueB={teamB.points}
                colorA={colorA}
                colorB={colorB}
                suffix=" pts"
              />
              <StatCompareRow
                label={isKo ? "컨스트럭터 타이틀" : "Constructor Titles"}
                valueA={tStatsA.titles}
                valueB={tStatsB.titles}
                colorA={colorA}
                colorB={colorB}
              />
              <StatCompareRow
                label={isKo ? "통산 우승" : "GP Wins"}
                valueA={tStatsA.wins}
                valueB={tStatsB.wins}
                colorA={colorA}
                colorB={colorB}
              />
              <StatCompareRow
                label={isKo ? "포디움" : "Podiums"}
                valueA={tStatsA.podiums}
                valueB={tStatsB.podiums}
                colorA={colorA}
                colorB={colorB}
              />
              <StatCompareRow
                label={isKo ? "폴 포지션" : "Pole Positions"}
                valueA={tStatsA.poles}
                valueB={tStatsB.poles}
                colorA={colorA}
                colorB={colorB}
              />
              <StatCompareRow
                label={isKo ? "에어로 패키지 지수" : "Aero Rating"}
                valueA={tStatsA.aeroRating}
                valueB={tStatsB.aeroRating}
                colorA={colorA}
                colorB={colorB}
              />
              <StatCompareRow
                label={isKo ? "피트스톱 숙련도" : "Pit Crew Rating"}
                valueA={tStatsA.pitStopRating}
                valueB={tStatsB.pitStopRating}
                colorA={colorA}
                colorB={colorB}
              />
            </div>
          ) : null}
        </Card>
      </div>
        </>
      ) : null}
    </div>
  );
}
