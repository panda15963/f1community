"use client";

import Link from "next/link";
import { Card } from "@/components/common/Card";
import { ROUTES } from "@/lib/constants/routes";
import { TEAM_COLOR_MAP } from "@/lib/data/f1SeedData";
import { useI18n } from "@/stores/localeStore";
import { getDriverDetail } from "../constants/driverDetails";
import type { Driver } from "../types/driver";
import { DriverPortrait } from "./DriverPortrait";

interface DriverDetailViewProps {
  driver: Driver;
  rank: number;
  teammate: Driver | null;
}

function buildPointsCurve(totalPoints: number): number[] {
  const checkpoints = [0.06, 0.14, 0.25, 0.38, 0.51, 0.65, 0.77, 0.89, 1.0];
  return checkpoints.map((ratio) => Math.round(totalPoints * ratio));
}

export function DriverDetailView({
  driver,
  rank,
  teammate,
}: DriverDetailViewProps) {
  const { t, locale } = useI18n();
  const isKo = locale === "ko";
  const teamColor = TEAM_COLOR_MAP[driver.teamId] ?? "#E10600";
  const detail = getDriverDetail(driver.id);
  const curve = buildPointsCurve(driver.points);
  const maxVal = Math.max(...curve, 100);

  const chartPoints = curve
    .map((pts, idx) => {
      const x = 32 + (idx / (curve.length - 1)) * 520;
      const y = 160 - (pts / maxVal) * 130;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const combinedPoints = teammate ? driver.points + teammate.points : driver.points;
  const driverShare = teammate
    ? combinedPoints > 0
      ? Math.round((driver.points / combinedPoints) * 100)
      : 50
    : 100;
  const teammateShare = 100 - driverShare;

  return (
    <div className="space-y-6">
      <Link
        href={ROUTES.drivers}
        className="inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase hover:text-f1-red"
      >
        &larr; {t.detail.backToDrivers}
      </Link>

      {/* Hero Profile Banner */}
      <Card
        variant="team"
        teamColor={teamColor}
        className="relative overflow-hidden p-6 sm:p-8"
      >
        <div className="f1-telemetry-grid pointer-events-none absolute inset-0" />
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="flex items-end gap-4 sm:gap-5">
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-f1-border bg-f1-bg-alt/80 pt-1.5 sm:h-32 sm:w-28 sm:pt-2">
              <DriverPortrait
                name={driver.name}
                code={driver.code}
                number={driver.number}
                teamColor={teamColor}
                imageUrl={driver.imageUrl}
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded px-2.5 py-0.5 font-mono text-xs font-black text-white"
                  style={{ backgroundColor: teamColor }}
                >
                  P{rank} · #{driver.number}
                </span>
                <span className="rounded bg-f1-chip px-2 py-0.5 font-mono text-xs font-bold text-f1-text">
                  {driver.code} · {driver.nationality}
                </span>
                {detail && detail.worldTitles > 0 ? (
                  <span className="rounded border border-amber-400/50 bg-amber-500/15 px-2 py-0.5 font-mono text-xs font-black text-amber-500">
                    {detail.worldTitles}x WDC
                  </span>
                ) : null}
              </div>
              <h1 className="mt-3 font-display text-2xl font-black tracking-tight text-f1-text sm:text-4xl">
                {driver.name}
              </h1>
              <Link
                href={`${ROUTES.teams}/${driver.teamId}`}
                className="mt-1.5 inline-flex items-center gap-2 text-sm font-bold text-f1-text-secondary hover:text-f1-red"
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: teamColor }}
                />
                {driver.teamName} &rsaquo;
              </Link>
            </div>
          </div>

          <div className="flex items-end gap-6">
            <div>
              <div className="font-display text-xs font-bold text-f1-text-muted uppercase">
                2026 WDC
              </div>
              <div className="font-mono text-4xl font-black text-f1-text tabular-nums">
                {driver.points}
                <span className="ml-1.5 text-sm font-bold text-f1-text-muted">
                  {t.drivers.points}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-2 -bottom-6 font-mono text-[140px] leading-none font-black text-f1-text opacity-[0.05]">
          {driver.number}
        </div>
      </Card>

      {/* Driver Detailed Profile & Career Stats */}
      {detail ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Card variant="default" className="p-4">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {isKo ? "월드 타이틀" : "World Titles"}
              </div>
              <div
                className="mt-1 font-mono text-2xl font-black tabular-nums"
                style={{ color: detail.worldTitles > 0 ? teamColor : undefined }}
              >
                {detail.worldTitles}
              </div>
            </Card>
            <Card variant="default" className="p-4">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {isKo ? "GP 우승" : "GP Wins"}
              </div>
              <div className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
                {detail.gpWins}
              </div>
            </Card>
            <Card variant="default" className="p-4">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {isKo ? "포디움" : "Podiums"}
              </div>
              <div className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
                {detail.podiums}
              </div>
            </Card>
            <Card variant="default" className="p-4">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {isKo ? "폴 포지션" : "Pole Positions"}
              </div>
              <div className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
                {detail.poles}
              </div>
            </Card>
            <Card variant="default" className="p-4">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {isKo ? "패스티스트 랩" : "Fastest Laps"}
              </div>
              <div className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
                {detail.fastestLaps}
              </div>
            </Card>
            <Card variant="default" className="p-4">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {isKo ? "F1 데뷔" : "F1 Debut"}
              </div>
              <div className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
                {detail.debutYear}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card variant="default" className="space-y-4 p-5 sm:p-6 lg:col-span-7">
              <div className="border-b border-f1-border pb-3">
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
                  DRIVER DOSSIER
                </p>
                <h2 className="mt-0.5 font-display text-lg font-black text-f1-text">
                  {isKo ? "드라이버 상세 프로필" : "Driver Biography & Profile"}
                </h2>
              </div>

              <dl className="grid grid-cols-2 gap-3 rounded-lg border border-f1-border bg-f1-bg-alt p-3.5 text-sm sm:grid-cols-4">
                <div>
                  <dt className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                    {isKo ? "생년월일" : "Born"}
                  </dt>
                  <dd className="mt-0.5 font-mono text-xs font-bold text-f1-text">
                    {detail.birthDate}
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                    {isKo ? "출생지" : "Birthplace"}
                  </dt>
                  <dd className="mt-0.5 text-xs font-bold text-f1-text">
                    {isKo ? detail.birthPlaceKo : detail.birthPlaceEn}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                    {isKo ? "신장" : "Height"}
                  </dt>
                  <dd className="mt-0.5 font-mono text-xs font-bold text-f1-text">
                    {detail.heightCm} cm
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                    {isKo ? "국적" : "Nationality"}
                  </dt>
                  <dd className="mt-0.5 font-mono text-xs font-bold text-f1-text">
                    {driver.nationality}
                  </dd>
                </div>
              </dl>

              <p className="text-sm leading-relaxed text-f1-text-secondary">
                {isKo ? detail.bioKo : detail.bioEn}
              </p>

              <div
                className="rounded-lg border border-f1-border bg-f1-bg-alt/70 p-3.5"
                style={{ borderLeftWidth: 3, borderLeftColor: teamColor }}
              >
                <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                  {isKo ? "드라이빙 스타일" : "DRIVING STYLE"}
                </div>
                <p className="mt-1 text-sm font-medium text-f1-text">
                  {isKo ? detail.drivingStyleKo : detail.drivingStyleEn}
                </p>
              </div>
            </Card>

            <Card variant="default" className="space-y-4 p-5 sm:p-6 lg:col-span-5">
              <div className="border-b border-f1-border pb-3">
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
                  MILESTONES
                </p>
                <h2 className="mt-0.5 font-display text-lg font-black text-f1-text">
                  {isKo ? "주요 커리어 하이라이트" : "Career Highlights"}
                </h2>
              </div>

              <ul className="space-y-3">
                {(isKo ? detail.highlightsKo : detail.highlightsEn).map(
                  (item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 rounded-lg border border-f1-border bg-f1-bg-alt p-3 text-sm leading-snug text-f1-text"
                    >
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: teamColor }}
                      />
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
            </Card>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* SVG Season Points Progression Chart */}
        <Card variant="default" className="p-5 sm:p-6 lg:col-span-7">
          <h2 className="font-display text-base font-black tracking-wider text-f1-text uppercase">
            {t.detail.seasonProgression}
          </h2>

          <div className="mt-4 overflow-x-auto">
            <svg
              viewBox="0 0 580 190"
              className="h-auto w-full min-w-[320px]"
              role="img"
              aria-label={t.detail.seasonProgression}
            >
              {[30, 73, 116, 160].map((y) => (
                <line
                  key={y}
                  x1={32}
                  y1={y}
                  x2={556}
                  y2={y}
                  stroke="currentColor"
                  opacity="0.1"
                  strokeDasharray="3 3"
                />
              ))}

              <polyline
                fill="none"
                stroke={teamColor}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={chartPoints}
              />

              {curve.map((pts, idx) => {
                const x = 32 + (idx / (curve.length - 1)) * 520;
                const y = 160 - (pts / maxVal) * 130;
                const roundNum = Math.min(24, (idx + 1) * 3);
                return (
                  <g key={idx}>
                    <circle
                      cx={x}
                      cy={y}
                      r="4.5"
                      fill={teamColor}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <text
                      x={x}
                      y={180}
                      textAnchor="middle"
                      fontSize="11"
                      fill="currentColor"
                      opacity="0.6"
                    >
                      R{roundNum}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Card>

        {/* Teammate Head-to-Head */}
        <Card variant="default" className="p-5 sm:p-6 lg:col-span-5">
          <h2 className="font-display text-base font-black tracking-wider text-f1-text uppercase">
            {t.detail.headToHead}
          </h2>

          {teammate ? (
            <div className="mt-5 space-y-5">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <div className="flex items-center gap-2.5">
                  <div className="h-11 w-10 shrink-0 overflow-hidden rounded-lg border border-f1-border bg-f1-bg-alt pt-0.5">
                    <DriverPortrait
                      name={driver.name}
                      code={driver.code}
                      number={driver.number}
                      teamColor={teamColor}
                      imageUrl={driver.imageUrl}
                    />
                  </div>
                  <div>
                    <div className="font-mono text-f1-text">{driver.code}</div>
                    <div className="font-mono text-[11px] text-f1-text-muted">
                      {driver.points} PTS
                    </div>
                  </div>
                </div>

                <Link
                  href={`${ROUTES.drivers}/${teammate.id}`}
                  className="group flex items-center gap-2.5 text-right"
                >
                  <div>
                    <div className="font-mono text-f1-text-secondary group-hover:text-f1-red">
                      {teammate.code} &rsaquo;
                    </div>
                    <div className="font-mono text-[11px] text-f1-text-muted">
                      {teammate.points} PTS
                    </div>
                  </div>
                  <div className="h-11 w-10 shrink-0 overflow-hidden rounded-lg border border-f1-border bg-f1-bg-alt pt-0.5">
                    <DriverPortrait
                      name={teammate.name}
                      code={teammate.code}
                      number={teammate.number}
                      teamColor={teamColor}
                      imageUrl={teammate.imageUrl}
                    />
                  </div>
                </Link>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs text-f1-text-secondary">
                  <span>{t.detail.qualifyingBattle}</span>
                  <span className="font-mono font-bold text-f1-text">
                    {Math.max(1, Math.round((driverShare / 100) * 23))} –{" "}
                    {Math.max(1, 23 - Math.round((driverShare / 100) * 23))}
                  </span>
                </div>
                <div className="flex h-3 overflow-hidden rounded-full bg-f1-chip">
                  <div
                    style={{ width: `${driverShare}%`, backgroundColor: teamColor }}
                  />
                  <div
                    style={{ width: `${teammateShare}%` }}
                    className="bg-f1-border-strong"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs text-f1-text-secondary">
                  <span>{t.detail.raceBattle}</span>
                  <span className="font-mono font-bold text-f1-text">
                    {driverShare}% / {teammateShare}%
                  </span>
                </div>
                <div className="flex h-3 overflow-hidden rounded-full bg-f1-chip">
                  <div
                    style={{ width: `${driverShare}%`, backgroundColor: teamColor }}
                  />
                  <div
                    style={{ width: `${teammateShare}%` }}
                    className="bg-f1-border-strong"
                  />
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-f1-text-secondary">
              {driver.teamName}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
