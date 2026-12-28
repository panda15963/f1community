"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/common/Card";
import { PlanBadge } from "@/components/common/PlanBadge";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { CircuitWeatherBadge } from "@/features/circuit/components/CircuitWeatherBadge";
import { localizeCommunityPost } from "@/features/community/constants/officialNotices";
import type { Post } from "@/features/community/types/post";
import type { Driver } from "@/features/driver/types/driver";
import { resolveRaceCoordinates } from "@/features/race/data/historicCircuitCoords";
import type { Race } from "@/features/race/types/race";
import type { Team } from "@/features/team/types/team";
import { ROUTES } from "@/lib/constants/routes";
import { TEAM_COLOR_MAP } from "@/lib/data/f1SeedData";
import { cn } from "@/lib/utils/cn";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { SeasonWeatherStrip } from "./SeasonWeatherStrip";

interface HomeHubViewProps {
  drivers: Driver[];
  teams: Team[];
  posts: Post[];
  races: Race[];
}

const CATEGORY_COLORS: Record<Post["category"], string> = {
  tech: "#E10600",
  race: "#FF8000",
  news: "#3671C6",
  general: "#76768A",
};

export function HomeHubView({
  drivers,
  teams,
  posts,
  races,
}: HomeHubViewProps) {
  const { t, locale } = useI18n();
  const isKo = locale === "ko";
  const { user } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const [standingTab, setStandingTab] = useState<"wdc" | "wcc">("wdc");
  const showMembershipBanner = !user?.plan || user.plan === "free";

  const activeFavTeamId = user?.favoriteTeamId ?? favoriteTeamId;
  const favTeam = activeFavTeamId
    ? teams.find((tm) => tm.id === activeFavTeamId) ?? null
    : null;
  const favTeamRank = favTeam
    ? teams.findIndex((tm) => tm.id === favTeam.id) + 1
    : 0;
  const favTeamDrivers = favTeam
    ? drivers.filter((d) => d.teamId === favTeam.id)
    : [];

  const nextRace =
    races.find((r) => r.status === "live" || r.status === "upcoming") ??
    races[races.length - 1];
  const nextRaceCoords = nextRace ? resolveRaceCoordinates(nextRace) : null;

  const topPosts = posts
    .slice(0, 4)
    .map((post) => localizeCommunityPost(post, locale));

  const standingsItems =
    standingTab === "wdc"
      ? drivers.slice(0, 6).map((d, idx) => ({
          id: d.id,
          pos: idx + 1,
          name: d.name,
          subtitle: d.teamName,
          badge: d.code,
          watermark: String(d.number),
          points: d.points,
          color: TEAM_COLOR_MAP[d.teamId] ?? "#E10600",
        }))
      : teams.slice(0, 6).map((team, idx) => ({
          id: team.id,
          pos: idx + 1,
          name: team.name,
          subtitle: `${team.powerUnit} · ${team.base}`,
          badge: team.powerUnit,
          watermark: String(idx + 1).padStart(2, "0"),
          points: team.points,
          color: team.colorHex,
        }));

  const hubLinks = [
    {
      eyebrow: t.home.hubCards.racesEyebrow,
      title: t.home.hubCards.racesTitle,
      description: t.home.hubCards.racesDesc,
      href: ROUTES.races,
    },
    {
      eyebrow: t.home.hubCards.driversEyebrow,
      title: t.home.hubCards.driversTitle,
      description: t.home.hubCards.driversDesc,
      href: ROUTES.drivers,
    },
    {
      eyebrow: t.home.hubCards.teamsEyebrow,
      title: t.home.hubCards.teamsTitle,
      description: t.home.hubCards.teamsDesc,
      href: ROUTES.teams,
    },
    {
      eyebrow: t.home.hubCards.circuitsEyebrow,
      title: t.home.hubCards.circuitsTitle,
      description: t.home.hubCards.circuitsDesc,
      href: ROUTES.circuits,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Personalized Favorite Team Paddock Strip + Quick Fan-Zone Launch */}
      {favTeam ? (
        <Card
          variant="team"
          teamColor={favTeam.colorHex}
          className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded px-2 py-0.5 font-mono text-[10px] font-black text-white uppercase"
                style={{ backgroundColor: favTeam.colorHex }}
              >
                {isKo ? "MY TEAM · 응원 팀 맞춤 패독" : "MY FAVORITE TEAM"}
              </span>
              <span className="font-mono text-xs font-bold text-f1-text-muted">
                WCC #{favTeamRank} · {favTeam.points} PTS
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="font-display text-lg font-black text-f1-text">
                {favTeam.name}
              </h2>
              <span className="text-xs text-f1-text-secondary">
                {favTeamDrivers.map((d) => `#${d.number} ${d.name}`).join(" · ")}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link
              href={`${ROUTES.teams}/${favTeam.id}`}
              className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-display text-xs font-bold text-f1-text hover:border-f1-red hover:text-f1-red"
            >
              {isKo ? "팀 상세 분석" : "Team Dossier"}
            </Link>
            <Link
              href={ROUTES.lounge}
              className="rounded-md px-3 py-1.5 font-display text-xs font-black text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: favTeam.colorHex }}
            >
              {isKo ? "팀 팬 라운지 →" : "Team Lounge →"}
            </Link>
          </div>
        </Card>
      ) : null}

      {/* Quick Interactive Feature Strip: Live Second Screen · Fantasy · Arcade */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            href: ROUTES.live,
            badge: "LIVE · SECOND SCREEN",
            color: "#E10600",
            title: isKo ? "⚡ 라이브 타이밍 & 워치 파티" : "⚡ Live Timing & Watch Party",
            desc: isKo
              ? "22대 실시간 순위·타이어·섹터 + 팬 채팅"
              : "22-car live tower, tyres & watch party chat",
          },
          {
            href: ROUTES.fantasy,
            badge: "$100M CAP",
            color: "#D97706",
            title: isKo ? "🏆 F1 판타지 팀 빌더" : "🏆 F1 Fantasy League",
            desc: isKo
              ? "드라이버 5 + 팀 2 조합 · 2x 터보 리그"
              : "Pick 5 drivers + 2 teams under $100M cap",
          },
          {
            href: ROUTES.arcade,
            badge: "PLAY · BADGES",
            color: "#3671C6",
            title: isKo ? "🚦 스타트 반응속도 & F1 퀴즈" : "🚦 Lights Out & F1 Quiz",
            desc: isKo
              ? "5불 소등 ms 기록 측정 & 20문 마스터 퀴즈"
              : "Measure start reflexes & unlock profile badges",
          },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="group block">
            <Card
              variant="team"
              teamColor={item.color}
              className="h-full p-4 transition-transform group-hover:-translate-y-0.5"
            >
              <span
                className="font-mono text-[10px] font-black tracking-wider uppercase"
                style={{ color: item.color }}
              >
                {item.badge}
              </span>
              <div className="mt-1 font-display text-sm font-black text-f1-text group-hover:text-f1-red">
                {item.title}
              </div>
              <p className="mt-0.5 text-xs text-f1-text-secondary">
                {item.desc}
              </p>
            </Card>
          </Link>
        ))}
      </section>

      {/* HERO GRID: Featured Race Weekend Hub + Trending Paddock Posts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          variant="red"
          className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-8 lg:col-span-7"
        >
          <div className="f1-telemetry-grid pointer-events-none absolute inset-0" />

          <div className="relative z-10">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-sm bg-f1-red px-2.5 py-0.5 font-display text-xs font-black tracking-wider text-white uppercase">
                {t.home.heroBadge}
              </span>
              <span className="rounded-sm bg-f1-chip px-2.5 py-0.5 font-mono text-xs font-semibold text-f1-text-secondary">
                {nextRace
                  ? `${nextRace.season} ROUND ${nextRace.round} · ${nextRace.circuitName.toUpperCase()}`
                  : t.home.heroRoundMeta}
              </span>
            </div>

            <h1 className="font-display text-3xl leading-[1.12] font-black tracking-tight text-f1-text sm:text-4xl">
              {t.home.heroTitlePrefix}
              <span className="text-f1-red">{t.home.heroTitleHighlight}</span>
              {t.home.heroTitleSuffix}
            </h1>

            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-f1-text-secondary sm:text-base">
              {t.home.heroDescription}
            </p>

            {nextRace && nextRaceCoords ? (
              <div className="mt-4 space-y-2">
                <div className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                  {isKo
                    ? `${nextRace.country} 서킷 실시간 · 7일 주간 날씨`
                    : `${nextRace.country} Circuit Live & 7-Day Forecast`}
                </div>
                <CircuitWeatherBadge
                  circuitId={nextRace.circuitId}
                  latitude={nextRaceCoords.lat}
                  longitude={nextRaceCoords.lng}
                  isKo={isKo}
                  showWeekly
                />
              </div>
            ) : null}
          </div>

          <div className="relative z-10 mt-7 flex flex-col justify-between gap-4 border-t border-f1-border pt-5 xl:flex-row xl:items-end">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-2.5 py-2 sm:px-3">
                <div className="truncate font-display text-[11px] font-bold text-f1-text-muted uppercase">
                  {t.home.sessionPractice}
                </div>
                <div className="mt-0.5 font-mono text-xs font-bold whitespace-nowrap text-f1-text tabular-nums sm:text-sm">
                  {t.home.sessionPracticeValue}
                </div>
              </div>
              <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-2.5 py-2 sm:px-3">
                <div className="truncate font-display text-[11px] font-bold text-f1-red uppercase">
                  {t.home.sessionQualifying}
                </div>
                <div className="mt-0.5 font-mono text-xs font-bold whitespace-nowrap text-f1-text tabular-nums sm:text-sm">
                  {t.home.sessionQualifyingValue}
                </div>
              </div>
              <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-2.5 py-2 sm:px-3">
                <div className="truncate font-display text-[11px] font-bold text-f1-red uppercase">
                  {t.home.sessionRace}
                </div>
                <div className="mt-0.5 font-mono text-xs font-bold whitespace-nowrap text-f1-text tabular-nums sm:text-sm">
                  {t.home.sessionRaceValue}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <Link
                href={ROUTES.community}
                className="inline-flex shrink-0 items-center justify-center rounded-md bg-f1-red px-4 py-2.5 font-display text-xs font-black tracking-wider whitespace-nowrap text-white uppercase transition-colors hover:bg-f1-red-hover"
              >
                {t.home.ctaJoinDiscussion} &rarr;
              </Link>
              <Link
                href={ROUTES.races}
                className="inline-flex shrink-0 items-center justify-center rounded-md border border-f1-border-strong bg-f1-surface px-3.5 py-2.5 font-display text-xs font-bold tracking-wider whitespace-nowrap text-f1-text uppercase transition-colors hover:border-f1-red hover:bg-f1-surface-hover"
              >
                {t.home.ctaViewSchedule}
              </Link>
            </div>
          </div>
        </Card>

        {/* Trending Community Headlines */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          <div className="flex items-center justify-between border-b-2 border-f1-red pb-1.5">
            <h2 className="flex items-center gap-2 font-display text-sm font-black tracking-wider text-f1-text uppercase">
              <span className="inline-block h-4 w-1.5 bg-f1-red" />
              {t.home.trendingTitle}
            </h2>
            <Link
              href={ROUTES.community}
              className="font-display text-xs font-bold text-f1-red hover:underline"
            >
              {t.home.viewAll} &rsaquo;
            </Link>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {topPosts.length === 0 ? (
              <Card
                variant="bracket"
                className="flex flex-col items-center justify-center p-6 text-center sm:col-span-2 lg:col-span-1"
              >
                <p className="font-display text-sm font-black text-f1-text">
                  {isKo
                    ? "아직 등록된 게시글이 없습니다"
                    : "No community posts yet"}
                </p>
                <p className="mt-1 text-xs text-f1-text-muted">
                  {isKo
                    ? "커뮤니티에서 첫 번째 패독 이야기를 시작해 보세요."
                    : "Start the first paddock discussion in the Community Cafe."}
                </p>
                <Link
                  href={ROUTES.community}
                  className="mt-3 inline-flex rounded-md bg-f1-red px-3.5 py-1.5 font-display text-xs font-bold text-white uppercase hover:bg-f1-red-hover"
                >
                  {isKo ? "커뮤니티 바로가기 →" : "Go to Community →"}
                </Link>
              </Card>
            ) : (
              topPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`${ROUTES.community}/${post.id}`}
                  className="group block"
                >
                  <Card
                    variant="bracket"
                    className="p-3.5 transition-colors group-hover:bg-f1-surface-hover"
                  >
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span
                        className="font-display font-bold tracking-wider uppercase"
                        style={{ color: CATEGORY_COLORS[post.category] }}
                      >
                        {t.community.categories[post.category]}
                      </span>
                      <span className="font-mono text-f1-text-muted tabular-nums">
                        ▲ {post.likeCount} · 💬 {post.commentCount}
                      </span>
                    </div>
                    <h3 className="line-clamp-1 font-display text-sm font-bold text-f1-text transition-colors group-hover:text-f1-red">
                      {post.title}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-f1-text-secondary">
                      {post.content}
                    </p>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 2027 F1 HOST COUNTRIES LIVE WEATHER TELEMETRY */}
      <SeasonWeatherStrip />

      {/* CHAMPIONSHIP STANDINGS MODULE */}
      <section>
        <Card variant="default" className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-f1-border pb-4">
            <div>
              <div className="font-display text-xs font-bold tracking-[0.14em] text-f1-red uppercase">
                {t.home.standingsEyebrow}
              </div>
              <h2 className="mt-0.5 font-display text-xl font-black text-f1-text sm:text-2xl">
                {t.home.standingsTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setStandingTab("wdc")}
                  className={cn(
                    "cursor-pointer rounded-md px-3.5 py-1.5 transition-colors",
                    standingTab === "wdc"
                      ? "bg-f1-red text-white"
                      : "text-f1-text-secondary hover:text-f1-text"
                  )}
                >
                  {t.home.tabDrivers}
                </button>
                <button
                  type="button"
                  onClick={() => setStandingTab("wcc")}
                  className={cn(
                    "cursor-pointer rounded-md px-3.5 py-1.5 transition-colors",
                    standingTab === "wcc"
                      ? "bg-f1-red text-white"
                      : "text-f1-text-secondary hover:text-f1-text"
                  )}
                >
                  {t.home.tabConstructors}
                </button>
              </div>
              <Link
                href={ROUTES.standings}
                className="font-display text-xs font-bold tracking-wider text-f1-red uppercase hover:underline"
              >
                {t.standings.viewFullStandings} &rsaquo;
              </Link>
            </div>
          </div>

          {/* Podium Top 3 */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {standingsItems.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                href={standingTab === "wdc" ? ROUTES.drivers : ROUTES.teams}
                className="group block"
              >
                <div
                  className="f1-bracket-team relative overflow-hidden bg-f1-bg-alt p-4 group-hover:-translate-y-0.5"
                  style={{ "--team-color": item.color } as React.CSSProperties}
                >
                  <div className="flex items-start justify-between">
                    <span className="font-display text-2xl font-black text-f1-text">
                      P{item.pos}
                    </span>
                    <div className="text-right">
                      <div className="font-mono text-xl font-black text-f1-text tabular-nums">
                        {item.points}
                      </div>
                      <div className="font-display text-[11px] font-bold text-f1-text-muted uppercase">
                        {t.home.pts}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2.5">
                    <span
                      className="h-8 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="min-w-0">
                      <div className="truncate font-display text-base font-black text-f1-text group-hover:text-f1-red">
                        {item.name}
                      </div>
                      <div className="truncate text-xs text-f1-text-secondary">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="pointer-events-none absolute -right-1 -bottom-3 font-mono text-6xl font-black text-f1-text opacity-[0.06]">
                    {item.watermark}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Positions 4–6 */}
          <div className="mt-4 divide-y divide-f1-border border-t border-f1-border">
            {standingsItems.slice(3).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-6 font-mono text-xs font-bold text-f1-text-muted tabular-nums">
                    P{item.pos}
                  </span>
                  <span
                    className="h-4 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate font-display font-bold text-f1-text">
                    {item.name}
                  </span>
                  <span className="hidden truncate text-xs text-f1-text-secondary sm:inline">
                    {item.subtitle}
                  </span>
                </div>
                <span className="shrink-0 font-mono font-bold text-f1-text tabular-nums">
                  {item.points}{" "}
                  <span className="text-xs font-normal text-f1-text-muted">
                    {t.home.pts}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* F1 DATA HUB QUICK LINKS */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <span className="inline-block h-5 w-1.5 bg-f1-red" />
          <h2 className="font-display text-lg font-black tracking-wide text-f1-text uppercase">
            {t.home.hubTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {hubLinks.map((item) => (
            <Link key={item.href} href={item.href} className="group block">
              <Card
                variant="bracket"
                className="h-full p-5 transition-all group-hover:-translate-y-0.5 group-hover:bg-f1-surface-hover"
              >
                <div className="font-mono text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                  {item.eyebrow}
                </div>
                <h3 className="mt-1.5 font-display text-lg font-black text-f1-text transition-colors group-hover:text-f1-red">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary">
                  {item.description}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* PADDOCK PASS MEMBERSHIP BANNER (shown only to guests & Free tier users) */}
      {showMembershipBanner ? (
        <section>
          <Card
            variant="red"
            className="relative overflow-hidden bg-f1-carbon p-6 text-white sm:p-8"
          >
            <div className="f1-telemetry-grid pointer-events-none absolute inset-0 opacity-40" />
            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-amber-300 uppercase">
                    {t.pricing.eyebrow}
                  </span>
                  <PlanBadge plan="pro" compact />
                  <PlanBadge plan="vip" compact />
                </div>

                <h2 className="font-display text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {t.pricing.homeBannerTitle}
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-zinc-300">
                  {t.pricing.homeBannerDesc}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {t.pricing.homeBannerPerks.map((perk) => (
                    <span
                      key={perk}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-200"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-f1-red" />
                      {perk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-start gap-2.5 lg:items-end">
                <span className="font-mono text-xs font-semibold text-amber-300">
                  {t.pricing.homeBannerPriceHint}
                </span>
                <Link
                  href={ROUTES.pricing}
                  className="inline-flex items-center justify-center rounded-md bg-f1-red px-5 py-2.5 font-display text-xs font-black tracking-wider text-white uppercase transition-colors hover:bg-f1-red-hover"
                >
                  {t.pricing.homeBannerCta} &rarr;
                </Link>
              </div>
            </div>
          </Card>
        </section>
      ) : null}
    </div>
  );
}
