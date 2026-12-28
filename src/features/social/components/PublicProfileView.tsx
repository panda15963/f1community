"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { PlanBadge } from "@/components/common/PlanBadge";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { PostCard } from "@/features/community/components/PostCard";
import type { Post } from "@/features/community/types/post";
import { TeamLogoBadge } from "@/features/team/components/TeamLogoBadge";
import { UserBadgesCard } from "@/features/user/components/UserBadgesCard";
import { DEFAULT_AVATAR_URL } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { SEED_TEAMS, TEAM_COLOR_MAP } from "@/lib/data/f1SeedData";
import { formatDate } from "@/lib/utils/formatDate";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import type { PublicUserProfile } from "../services/socialService";

interface PublicProfileViewProps {
  profile: PublicUserProfile;
  posts: Post[];
}

export function PublicProfileView({ profile, posts }: PublicProfileViewProps) {
  const { locale, dateLocale } = useI18n();
  const isKo = locale === "ko";
  const { user, isAuthenticated } = useAuth();
  const { openAuthModal } = useUiStore();

  const isOwnProfile = Boolean(user && user.id === profile.id);
  const favTeam = profile.favoriteTeamId
    ? SEED_TEAMS.find((team) => team.id === profile.favoriteTeamId) ?? null
    : null;
  const accentColor = profile.favoriteTeamId
    ? (TEAM_COLOR_MAP[profile.favoriteTeamId] ?? "#E10600")
    : "#E10600";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={ROUTES.community}
          className="inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase hover:text-f1-red"
        >
          &larr; {isKo ? "커뮤니티로 돌아가기" : "Back to Community"}
        </Link>
        <Link
          href={ROUTES.lounge}
          className="font-display text-xs font-bold tracking-wider text-f1-red uppercase hover:underline"
        >
          {isKo ? "패독 라운지 →" : "Paddock Lounge →"}
        </Link>
      </div>

      {/* Public Profile Banner */}
      <Card
        variant="team"
        teamColor={accentColor}
        className="relative overflow-hidden p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-f1-border bg-f1-bg-alt">
              <Image
                src={profile.avatarUrl || DEFAULT_AVATAR_URL}
                alt={profile.nickname}
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-display text-2xl font-black text-f1-text sm:text-3xl">
                  {profile.nickname}
                </h1>
                <PlanBadge plan={profile.plan} compact />
                {profile.role === "admin" ? (
                  <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[10px] font-black text-white uppercase">
                    ADMIN
                  </span>
                ) : null}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                {favTeam ? (
                  <Link
                    href={`${ROUTES.teams}/${favTeam.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-f1-border bg-f1-bg-alt px-2 py-1 text-xs font-bold text-f1-text hover:border-f1-red"
                  >
                    <TeamLogoBadge
                      teamId={favTeam.id}
                      teamName={favTeam.name}
                      colorHex={favTeam.colorHex}
                      size="sm"
                      className="h-5 w-5 rounded-md"
                    />
                    <span>{favTeam.name}</span>
                  </Link>
                ) : (
                  <TeamFlairBadge teamId={profile.favoriteTeamId} />
                )}
                <span className="font-mono text-xs text-f1-text-muted">
                  {isKo ? "가입일" : "Joined"}{" "}
                  {formatDate(profile.createdAt, dateLocale)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {isOwnProfile ? (
              <Link href={ROUTES.profile}>
                <Button variant="secondary" size="sm" className="uppercase">
                  {isKo ? "내 프로필 관리" : "Edit My Profile"}
                </Button>
              </Link>
            ) : isAuthenticated ? (
              <Link href={`${ROUTES.lounge}?tab=dm&to=${profile.id}`}>
                <Button variant="primary" size="sm" className="uppercase">
                  {isKo ? "✉ 1:1 메시지 보내기" : "✉ Send 1:1 Message"}
                </Button>
              </Link>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => openAuthModal("login")}
                className="uppercase"
              >
                {isKo ? "✉ 로그인 후 DM 보내기" : "✉ Sign in to DM"}
              </Button>
            )}
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-f1-border pt-5 sm:grid-cols-3">
          <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3.5">
            <dt className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              {isKo ? "작성 게시글" : "Posts"}
            </dt>
            <dd className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
              {profile.postCount}
            </dd>
          </div>
          <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3.5">
            <dt className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              {isKo ? "작성 댓글" : "Comments"}
            </dt>
            <dd className="mt-1 font-mono text-2xl font-black text-f1-text tabular-nums">
              {profile.commentCount}
            </dd>
          </div>
          <div className="col-span-2 rounded-lg border border-f1-border bg-f1-bg-alt p-3.5 sm:col-span-1">
            <dt className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              {isKo ? "응원 팀" : "Favorite Team"}
            </dt>
            <dd className="mt-1 truncate font-display text-lg font-black text-f1-text">
              {favTeam ? favTeam.name : isKo ? "미설정" : "Not set"}
            </dd>
          </div>
        </dl>
      </Card>

      {/* Member Paddock Badges */}
      <UserBadgesCard
        favoriteTeamId={profile.favoriteTeamId}
        plan={profile.plan}
        postCount={profile.postCount}
        isOwnProfile={isOwnProfile}
      />

      {/* Recent Posts by this Member */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-black tracking-wide text-f1-text uppercase">
          {isKo
            ? `${profile.nickname}님의 최근 게시글`
            : `Recent Posts by ${profile.nickname}`}{" "}
          <span className="font-mono text-sm text-f1-red">({posts.length})</span>
        </h2>

        {posts.length === 0 ? (
          <EmptyState
            title={isKo ? "작성된 게시글이 없습니다" : "No posts yet"}
            description={
              isKo
                ? "아직 커뮤니티에 공개된 게시글이 없습니다."
                : "This member hasn't published any community posts yet."
            }
          />
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
