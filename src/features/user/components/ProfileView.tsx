"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { PlanBadge } from "@/components/common/PlanBadge";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { hasSupabaseEnv } from "@/config/env";
import {
  shortenWalletAddress,
  updateUserProfile,
} from "@/features/auth/services/authService";
import { uploadAvatarFile } from "@/features/auth/services/avatarService";
import type { PredictionLeaderboardEntry } from "@/features/predictions/types/prediction";
import {
  getPredictionTier,
  getRankBadge,
} from "@/features/predictions/utils/predictionTiers";
import type { Team } from "@/features/team/types/team";
import { DEFAULT_AVATAR_URL } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { AccountSecurityCard } from "./AccountSecurityCard";
import { ProfileActivityCard } from "./ProfileActivityCard";
import { UserBadgesCard } from "./UserBadgesCard";
import { BillingHistoryCard } from "@/features/payments/components/BillingHistoryCard";

interface ProfileViewProps {
  teams: Team[];
  leaderboard?: PredictionLeaderboardEntry[];
}

export function ProfileView({ teams, leaderboard = [] }: ProfileViewProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const { user, isAuthenticated, isLoading, setUser } = useAuth();
  const { openAuthModal } = useUiStore();
  const { favoriteTeamId, setFavoriteTeamId } = useTeamFlair();

  const effectiveTeamId = user?.favoriteTeamId ?? favoriteTeamId;
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(
    effectiveTeamId
  );
  const [nickname, setNickname] = useState(user?.nickname ?? "PaddockFan");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const myLeaderboardIndex = user
    ? leaderboard.findIndex((entry) => entry.userId === user.id)
    : -1;
  const myPredictionStats =
    myLeaderboardIndex >= 0 ? leaderboard[myLeaderboardIndex] : null;
  const myPoints = myPredictionStats?.points ?? 0;
  const myTier = getPredictionTier(myPoints);
  const myRankBadge =
    myLeaderboardIndex >= 0 ? getRankBadge(myLeaderboardIndex) : null;

  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setStatusMessage(null);
    setAvatarUploading(true);
    const res = await uploadAvatarFile(file, user?.id ?? "profiles");
    setAvatarUploading(false);

    if (res.error) {
      const msg =
        res.error === "invalidType"
          ? t.auth.avatarInvalidType
          : res.error === "tooLarge"
            ? t.auth.avatarTooLarge
            : res.error;
      setStatusMessage(msg);
      return;
    }
    if (res.data?.url) {
      setAvatarUrl(res.data.url);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage(null);
    setFavoriteTeamId(selectedTeamId);

    if (isAuthenticated) {
      const result = await updateUserProfile({
        nickname,
        avatarUrl: avatarUrl.trim() || DEFAULT_AVATAR_URL,
        favoriteTeamId: selectedTeamId,
      });
      if (result.error) {
        setStatusMessage(result.error);
        setSaving(false);
        return;
      }
      if (result.data) {
        setUser(result.data);
      }
    }

    setStatusMessage(t.profile.saved);
    setSaving(false);
  };

  if (hasSupabaseEnv() && !isLoading && !isAuthenticated) {
    return (
      <div className="mx-auto max-w-md py-14 text-center">
        <Card variant="red" className="space-y-4 p-8">
          <div className="font-mono text-xs font-bold tracking-[0.2em] text-f1-red uppercase">
            MEMBERS ONLY
          </div>
          <h1 className="font-display text-2xl font-black text-f1-text">
            {isKo ? "로그인이 필요합니다" : "Sign In Required"}
          </h1>
          <p className="text-xs leading-relaxed text-f1-text-secondary">
            {isKo
              ? "마이페이지(프로필, 결제 내역, 북마크, 보안 설정)는 로그인한 회원만 이용할 수 있습니다."
              : "My Paddock (profile, billing history, bookmarks, and security settings) is restricted to signed-in members."}
          </p>
          <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
            <Button
              variant="primary"
              onClick={() => openAuthModal("login")}
              className="uppercase"
            >
              {t.auth.loginTab}
            </Button>
            <Link
              href={ROUTES.home}
              className="inline-flex h-10 items-center justify-center rounded-md border border-f1-border px-4 font-display text-xs font-bold text-f1-text uppercase hover:border-f1-red"
            >
              {isKo ? "홈으로" : "Back Home"}
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow={t.profile.eyebrow}
        title={t.profile.title}
        description={t.profile.description}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Live Preview Card */}
        <div className="space-y-4 lg:col-span-4">
          <Card variant="red" className="p-6">
            <div className="font-mono text-[11px] font-bold tracking-[0.2em] text-f1-red uppercase">
              PADDOCK BADGE PREVIEW
            </div>

            <div className="mt-4 flex items-center gap-3">
              <Image
                src={avatarUrl.trim() || user?.avatarUrl || DEFAULT_AVATAR_URL}
                alt={nickname.trim() || "Avatar"}
                width={48}
                height={48}
                unoptimized
                className="h-12 w-12 shrink-0 rounded-lg border border-f1-border object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate font-display text-lg font-black text-f1-text">
                    {nickname.trim() || "PaddockFan"}
                  </span>
                  <PlanBadge plan={user?.plan} compact />
                </div>
                <div className="mt-1 flex h-6 items-center">
                  <TeamFlairBadge teamId={selectedTeamId} />
                </div>
                <p className="mt-1 truncate text-xs text-f1-text-secondary">
                  {user?.email ||
                    (user?.walletAddress
                      ? `${user.walletChain === "solana" ? "SOL" : "ETH"} · ${shortenWalletAddress(user.walletAddress)}`
                      : t.profile.guestNotice)}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-f1-text-secondary uppercase">
                  {t.pricing.currentMembershipLabel}
                </span>
                <PlanBadge plan={user?.plan ?? "free"} compact showFree />
              </div>
              <Link
                href={ROUTES.pricing}
                className="font-display font-bold text-f1-red hover:underline"
              >
                {t.pricing.managePlanCta} &rsaquo;
              </Link>
            </div>

            {!isAuthenticated ? (
              <div className="mt-5 border-t border-f1-border pt-4">
                <p className="text-xs text-f1-text-secondary">
                  {t.profile.signInPrompt}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-2.5 w-full uppercase"
                  onClick={() => openAuthModal("login")}
                >
                  {t.auth.loginTab} / {t.auth.signupTab}
                </Button>
              </div>
            ) : null}
          </Card>

          {/* Prediction Tier & Record Card */}
          <Card variant="bracket" className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
                {isKo ? "승부 예측 티어 · 전적" : "Prediction Tier & Stats"}
              </span>
              {myRankBadge ? (
                <span className={myRankBadge.className}>
                  {myRankBadge.label}
                </span>
              ) : (
                <span className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                  {isKo ? "순위권 외" : "UNRANKED"}
                </span>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <span
                className={cn(
                  "inline-flex rounded border px-2 py-0.5 font-mono text-[11px] font-bold uppercase",
                  myTier.badgeClass
                )}
              >
                {isKo ? myTier.labelKo : myTier.labelEn}
              </span>
              <span className="font-mono text-lg font-black text-f1-text tabular-nums">
                {myPoints}{" "}
                <span className="text-xs font-normal text-f1-text-muted">
                  PTS
                </span>
              </span>
            </div>

            <div className="mt-3 space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-f1-bg-alt">
                <div
                  className="h-full rounded-full bg-f1-red transition-all"
                  style={{ width: `${myTier.progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] text-f1-text-muted">
                <span>
                  {isKo
                    ? `포디움 적중 ${myPredictionStats?.exactPodiums ?? 0}회`
                    : `Exact Podiums: ${myPredictionStats?.exactPodiums ?? 0}`}
                </span>
                <span>
                  {myTier.nextTierPoints !== null
                    ? isKo
                      ? `다음 티어까지 ${Math.max(0, myTier.nextTierPoints - myPoints)} PTS`
                      : `${Math.max(0, myTier.nextTierPoints - myPoints)} PTS to next tier`
                    : isKo
                      ? "최고 티어 달성 (VIP 보상 대상)"
                      : "Max Tier · VIP Eligible"}
                </span>
              </div>
            </div>

            <Link
              href={ROUTES.predictions}
              className="mt-4 inline-flex w-full items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 font-display text-xs font-bold tracking-wider text-f1-text uppercase transition-colors hover:border-f1-red hover:text-f1-red"
            >
              {isKo ? "다음 그랑프리 예측하러 가기 →" : "Submit Next GP Picks →"}
            </Link>
          </Card>

          <Card variant="default" className="space-y-3 p-5">
            <label
              htmlFor="profile-nickname"
              className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
            >
              {t.profile.nicknameLabel}
            </label>
            <input
              id="profile-nickname"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-sm text-f1-text focus:border-f1-red focus:outline-none"
            />
            <span className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase">
              {t.auth.avatarUrlLabel}
            </span>
            <div className="flex items-center gap-2">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => void handleAvatarUpload(e)}
                className="hidden"
              />
              <Button
                variant="secondary"
                size="sm"
                disabled={avatarUploading}
                onClick={() => avatarInputRef.current?.click()}
                className="flex-1 uppercase"
              >
                {avatarUploading
                  ? t.auth.avatarUploading
                  : t.auth.avatarUploadButton}
              </Button>
              {avatarUrl && avatarUrl !== DEFAULT_AVATAR_URL ? (
                <button
                  type="button"
                  onClick={() => setAvatarUrl(DEFAULT_AVATAR_URL)}
                  className="cursor-pointer rounded border border-f1-border px-2.5 py-1.5 text-xs font-semibold text-f1-text-muted hover:border-f1-red hover:text-f1-red"
                >
                  {t.auth.avatarReset}
                </button>
              ) : null}
            </div>
            <Button
              variant="primary"
              disabled={saving}
              onClick={() => void handleSave()}
              className="w-full uppercase"
            >
              {t.profile.saveProfile}
            </Button>
            {statusMessage ? (
              <p className="text-xs font-semibold text-f1-red">{statusMessage}</p>
            ) : null}
          </Card>
        </div>

        {/* Team Flair Selector Grid + Connected Login Methods */}
        <div className="space-y-6 lg:col-span-8">
          <Card variant="default" className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border pb-4">
              <div>
                <h2 className="font-display text-lg font-black text-f1-text">
                  {t.profile.flairTitle}
                </h2>
                <p className="mt-0.5 text-xs text-f1-text-secondary">
                  {t.profile.flairSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTeamId(null)}
                className={cn(
                  "cursor-pointer rounded-md border px-3 py-1.5 font-display text-xs font-bold transition-colors",
                  selectedTeamId === null
                    ? "border-f1-red bg-f1-red text-white"
                    : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {t.profile.noFlair}
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {teams.map((team) => {
                const active = selectedTeamId === team.id;
                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => setSelectedTeamId(team.id)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-2 rounded-tr-xl rounded-b-md rounded-tl-sm border-2 p-3.5 text-left transition-colors",
                      active
                        ? "bg-f1-bg-alt shadow-sm"
                        : "border-f1-border bg-f1-surface hover:bg-f1-surface-hover"
                    )}
                    style={
                      active
                        ? { borderColor: team.colorHex }
                        : undefined
                    }
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-9 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: team.colorHex }}
                      />
                      <div className="min-w-0">
                        <div className="truncate font-display text-sm font-black text-f1-text">
                          {team.name}
                        </div>
                        <div className="truncate text-[11px] text-f1-text-secondary">
                          {team.powerUnit}
                        </div>
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-3 w-3 shrink-0 rounded-full transition-opacity",
                        active ? "opacity-100" : "opacity-0"
                      )}
                      style={{ backgroundColor: team.colorHex }}
                    />
                  </button>
                );
              })}
            </div>
          </Card>

          <UserBadgesCard
            favoriteTeamId={effectiveTeamId}
            plan={user?.plan}
            predictionPoints={myPoints}
            isOwnProfile
          />

          {isAuthenticated && user ? (
            <>
              <ProfileActivityCard />
              <BillingHistoryCard />
              <AccountSecurityCard user={user} onUserUpdated={setUser} />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
