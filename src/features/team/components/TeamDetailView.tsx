"use client";

import Link from "next/link";
import { Card } from "@/components/common/Card";
import { DriverPortrait } from "@/features/driver/components/DriverPortrait";
import { getDriverDetail } from "@/features/driver/constants/driverDetails";
import type { Driver } from "@/features/driver/types/driver";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";
import {
  getTeamBackers,
  type BackerType,
} from "../constants/teamBackers";
import { getTeamDetail } from "../constants/teamDetails";
import type { Team } from "../types/team";
import { BrandVisualBadge } from "./BrandVisualBadge";
import { TeamCarPhoto } from "./TeamCarPhoto";
import { TeamLogoBadge } from "./TeamLogoBadge";

interface TeamDetailViewProps {
  team: Team;
  rank: number;
  teamDrivers: Driver[];
}

export function TeamDetailView({
  team,
  rank,
  teamDrivers,
}: TeamDetailViewProps) {
  const { t, locale } = useI18n();
  const isKo = locale === "ko";
  const backers = getTeamBackers(team.id);
  const detail = getTeamDetail(team.id);

  const backerTypeLabel = (type: BackerType) => {
    if (type === "parent") return isKo ? "모기업 · 오너" : "OWNER / PARENT";
    if (type === "investor") return isKo ? "지분 투자사" : "EQUITY INVESTOR";
    return isKo ? "기술 · 전략 제휴" : "TECH PARTNER";
  };

  return (
    <div className="space-y-6">
      <Link
        href={ROUTES.teams}
        className="inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase hover:text-f1-red"
      >
        &larr; {t.detail.backToTeams}
      </Link>

      {/* Team Hero Card */}
      <Card
        variant="team"
        teamColor={team.colorHex}
        className="relative overflow-hidden p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded px-2.5 py-0.5 font-mono text-xs font-black text-white"
                style={{ backgroundColor: team.colorHex }}
              >
                WCC P{rank}
              </span>
              <span className="rounded bg-f1-chip px-2 py-0.5 font-mono text-xs font-bold text-f1-text-secondary">
                {team.powerUnit} PU
              </span>
              {detail ? (
                <span className="rounded border border-f1-border bg-f1-bg-alt px-2 py-0.5 font-mono text-xs font-bold text-f1-text">
                  {detail.chassis2026}
                </span>
              ) : null}
            </div>
            <div className="mt-3 flex items-center gap-3.5">
              <TeamLogoBadge
                teamId={team.id}
                teamName={team.name}
                colorHex={team.colorHex}
                size="lg"
              />
              <div className="min-w-0">
                <h1 className="font-display text-3xl font-black text-f1-text sm:text-4xl">
                  {team.name}
                </h1>
                <p className="mt-1 text-sm text-f1-text-secondary">
                  {team.fullName}
                </p>
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="font-display text-xs font-bold text-f1-text-muted uppercase">
              2026 WCC
            </div>
            <div className="font-mono text-4xl font-black text-f1-text tabular-nums">
              {team.points}
              <span className="ml-1.5 text-sm font-bold text-f1-text-muted">
                {t.teams.points}
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-6 overflow-hidden rounded-xl border border-f1-border bg-[#15151E]">
          <TeamCarPhoto
            teamId={team.id}
            teamName={team.name}
            primaryColor={team.colorHex}
            className="aspect-[16/6.5]"
            priority
          />
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-f1-border pt-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs text-f1-text-muted">{t.teams.base}</dt>
            <dd className="mt-1 font-display font-bold text-f1-text">
              {team.base}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-f1-text-muted">
              {t.teams.teamPrincipal}
            </dt>
            <dd className="mt-1 font-display font-bold text-f1-text">
              {team.teamPrincipal}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-f1-text-muted">{t.teams.powerUnit}</dt>
            <dd className="mt-1 font-mono font-bold text-f1-text">
              {team.powerUnit}
            </dd>
          </div>
          {detail ? (
            <>
              <div>
                <dt className="text-xs text-f1-text-muted">
                  {isKo ? "테크니컬 디렉터" : "Technical Director"}
                </dt>
                <dd className="mt-1 font-display font-bold text-f1-text">
                  {detail.technicalDirector}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-f1-text-muted">
                  {isKo ? "2026 섀시" : "2026 Chassis"}
                </dt>
                <dd className="mt-1 font-mono font-bold text-f1-text">
                  {detail.chassis2026}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-f1-text-muted">
                  {isKo ? "F1 데뷔 · 창단" : "F1 Debut · Founded"}
                </dt>
                <dd className="mt-1 font-display font-bold text-f1-text">
                  {isKo ? detail.f1DebutKo : detail.f1DebutEn}{" "}
                  <span className="font-mono text-xs font-normal text-f1-text-muted">
                    ({detail.founded})
                  </span>
                </dd>
              </div>
            </>
          ) : null}
        </dl>
      </Card>

      {/* Team Detailed Profile & Heritage */}
      {detail ? (
        <Card variant="default" className="space-y-5 p-5 sm:p-6">
          <div className="border-b border-f1-border pb-3">
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
              CONSTRUCTOR DOSSIER
            </p>
            <h2 className="mt-0.5 font-display text-lg font-black text-f1-text">
              {isKo ? "팀 상세 정보 · 2026 전력 분석" : "Team Profile & 2026 Technical Dossier"}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3.5">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {isKo ? "컨스트럭터 타이틀" : "WCC Titles"}
              </div>
              <div
                className="mt-1 font-mono text-2xl font-black tabular-nums"
                style={{ color: detail.wccTitles > 0 ? team.colorHex : undefined }}
              >
                {detail.wccTitles}
              </div>
            </div>
            <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3.5">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {isKo ? "드라이버 타이틀" : "WDC Titles"}
              </div>
              <div className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
                {detail.wdcTitles}
              </div>
            </div>
            <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3.5">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {isKo ? "통산 GP 우승" : "GP Wins"}
              </div>
              <div className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
                {detail.gpWins}
              </div>
            </div>
            <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3.5">
              <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {isKo ? "통산 폴 포지션" : "Pole Positions"}
              </div>
              <div className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
                {detail.polePositions}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-f1-border bg-f1-bg-alt/60 p-4">
              <h3 className="font-display text-xs font-black tracking-wider text-f1-text-muted uppercase">
                {isKo ? "팀 히스토리 & 정체성" : "Team Heritage & Identity"}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-f1-text-secondary">
                {isKo ? detail.bioKo : detail.bioEn}
              </p>
            </div>
            <div
              className="rounded-lg border border-f1-border bg-f1-bg-alt/60 p-4"
              style={{ borderLeftWidth: 3, borderLeftColor: team.colorHex }}
            >
              <h3 className="font-display text-xs font-black tracking-wider text-f1-text-muted uppercase">
                {isKo ? "2026 시즌 전망" : "2026 Season Outlook"}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-f1-text-secondary">
                {isKo ? detail.outlook2026Ko : detail.outlook2026En}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              {isKo ? "핵심 강점" : "KEY STRENGTHS"}:
            </span>
            {(isKo ? detail.strengthsKo : detail.strengthsEn).map((tag) => (
              <span
                key={tag}
                className="rounded-full border px-2.5 py-1 text-xs font-bold text-f1-text"
                style={{
                  borderColor: `${team.colorHex}55`,
                  backgroundColor: `${team.colorHex}14`,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </Card>
      ) : null}

      {/* Team Drivers Lineup with Portraits */}
      <div>
        <h2 className="mb-4 font-display text-lg font-black tracking-wide text-f1-text uppercase">
          {t.detail.teamDrivers}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {teamDrivers.map((driver) => {
            const pct = Math.round(
              (driver.points / Math.max(team.points, 1)) * 100
            );
            const driverInfo = getDriverDetail(driver.id);
            return (
              <Link
                key={driver.id}
                href={`${ROUTES.drivers}/${driver.id}`}
                className="group block"
              >
                <Card
                  variant="team"
                  teamColor={team.colorHex}
                  className="p-4 transition-transform group-hover:-translate-y-0.5 sm:p-5"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-f1-border bg-f1-bg-alt/80 pt-1.5 sm:h-28 sm:w-24">
                      <DriverPortrait
                        name={driver.name}
                        code={driver.code}
                        number={driver.number}
                        teamColor={team.colorHex}
                        imageUrl={driver.imageUrl}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-bold text-f1-text-muted">
                            #{driver.number} · {driver.code} · {driver.nationality}
                          </span>
                          <h3 className="mt-0.5 truncate font-display text-lg font-black text-f1-text group-hover:text-f1-red sm:text-xl">
                            {driver.name}
                          </h3>
                        </div>
                        <div className="shrink-0 text-right font-mono">
                          <div className="text-2xl font-black text-f1-text tabular-nums">
                            {driver.points}
                          </div>
                          <div className="text-[10px] font-bold text-f1-text-muted">
                            {pct}% SHARE
                          </div>
                        </div>
                      </div>

                      {driverInfo ? (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-f1-text-secondary">
                          {driverInfo.worldTitles > 0 ? (
                            <span
                              className="rounded px-1.5 py-0.5 font-bold text-white"
                              style={{ backgroundColor: team.colorHex }}
                            >
                              {driverInfo.worldTitles}x WDC
                            </span>
                          ) : null}
                          <span className="rounded bg-f1-chip px-1.5 py-0.5">
                            {isKo
                              ? `${driverInfo.gpWins}승`
                              : `${driverInfo.gpWins} Wins`}
                          </span>
                          <span className="rounded bg-f1-chip px-1.5 py-0.5">
                            {isKo
                              ? `포디움 ${driverInfo.podiums}`
                              : `${driverInfo.podiums} Podiums`}
                          </span>
                          <span className="rounded bg-f1-chip px-1.5 py-0.5">
                            {isKo
                              ? `데뷔 ${driverInfo.debutYear}`
                              : `Debut ${driverInfo.debutYear}`}
                          </span>
                        </div>
                      ) : null}

                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-f1-chip">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(pct, 100)}%`,
                            backgroundColor: team.colorHex,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Investors, Ownership & Major Sponsors */}
      {backers ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card variant="default" className="space-y-4 p-5 sm:p-6 lg:col-span-6">
            <div className="border-b border-f1-border pb-3">
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
                OWNERSHIP &amp; CAPITAL
              </p>
              <h2 className="mt-0.5 font-display text-lg font-black text-f1-text">
                {isKo ? "주요 투자사 · 지분 구조" : "Investors & Ownership"}
              </h2>
            </div>

            <div className="space-y-3">
              {backers.investors.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-start gap-3.5 rounded-lg border border-f1-border bg-f1-bg-alt p-3.5"
                >
                  <BrandVisualBadge
                    name={inv.name}
                    imageUrl={`/api/f1/entity-image?id=${encodeURIComponent(inv.id)}`}
                    fallbackDomain={inv.domain}
                    accentHex={inv.accentHex ?? team.colorHex}
                    isPerson={inv.isPerson}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-black text-f1-text">
                        {inv.name}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white uppercase"
                          style={{
                            backgroundColor:
                              inv.type === "parent"
                                ? team.colorHex
                                : inv.type === "investor"
                                  ? "#E10600"
                                  : "#3671C6",
                          }}
                        >
                          {backerTypeLabel(inv.type)}
                        </span>
                        <span className="rounded border border-f1-border bg-f1-surface px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-muted">
                          {inv.country}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary">
                      {isKo ? inv.roleKo : inv.roleEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card variant="default" className="space-y-4 p-5 sm:p-6 lg:col-span-6">
            <div className="border-b border-f1-border pb-3">
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
                COMMERCIAL PARTNERS
              </p>
              <h2 className="mt-0.5 font-display text-lg font-black text-f1-text">
                {isKo ? "타이틀 · 주요 스폰서" : "Title & Principal Sponsors"}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {backers.sponsors.map((sp) => (
                <div
                  key={sp.name}
                  className="flex items-center gap-3 rounded-lg border border-f1-border bg-f1-bg-alt p-3"
                  style={
                    sp.tier === "title"
                      ? { borderColor: team.colorHex }
                      : undefined
                  }
                >
                  <BrandVisualBadge
                    name={sp.name}
                    fallbackDomain={sp.domain}
                    accentHex={sp.accentHex ?? team.colorHex}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate font-display text-sm font-black text-f1-text">
                        {sp.name}
                      </span>
                      {sp.tier === "title" ? (
                        <span
                          className="shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-black text-white uppercase"
                          style={{ backgroundColor: team.colorHex }}
                        >
                          TITLE
                        </span>
                      ) : null}
                    </div>
                    <span className="mt-0.5 block truncate font-mono text-[11px] text-f1-text-muted">
                      {isKo ? sp.sectorKo : sp.sectorEn}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
