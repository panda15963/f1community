"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { updateUserProfile } from "@/features/auth/services/authService";
import type { Team } from "@/features/team/types/team";
import { cn } from "@/lib/utils/cn";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";

interface ProfileViewProps {
  teams: Team[];
}

export function ProfileView({ teams }: ProfileViewProps) {
  const { t } = useI18n();
  const { user, isAuthenticated, setUser } = useAuth();
  const { openAuthModal } = useUiStore();
  const { favoriteTeamId, setFavoriteTeamId } = useTeamFlair();

  const effectiveTeamId = user?.favoriteTeamId ?? favoriteTeamId;
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(
    effectiveTeamId
  );
  const [nickname, setNickname] = useState(user?.nickname ?? "PaddockFan");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage(null);
    setFavoriteTeamId(selectedTeamId);

    if (isAuthenticated) {
      const result = await updateUserProfile({
        nickname,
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
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-f1-carbon font-display text-lg font-black text-white">
                {(nickname.trim()[0] ?? "F").toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-display text-lg font-black text-f1-text">
                    {nickname.trim() || "PaddockFan"}
                  </span>
                  <TeamFlairBadge teamId={selectedTeamId} />
                </div>
                <p className="mt-0.5 text-xs text-f1-text-secondary">
                  {user?.email ?? t.profile.guestNotice}
                </p>
              </div>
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

        {/* Team Flair Selector Grid */}
        <div className="lg:col-span-8">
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
                      "flex cursor-pointer items-center justify-between rounded-tr-xl rounded-b-md rounded-tl-sm border p-3.5 text-left transition-all",
                      active
                        ? "border-2 bg-f1-bg-alt shadow-sm"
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
                    {active ? (
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: team.colorHex }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
