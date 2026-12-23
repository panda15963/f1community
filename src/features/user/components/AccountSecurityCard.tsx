"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import {
  linkOAuthProvider,
  NATIVE_OAUTH_FINISHED_EVENT,
  updatePassword,
  type SocialOAuthProvider,
} from "@/features/auth/services/authService";
import { checkLeakedPassword } from "@/features/auth/services/passwordLeakCheck";
import type { AuthUser } from "@/features/auth/types/auth";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

interface AccountSecurityCardProps {
  user: AuthUser;
  onUserUpdated: (user: AuthUser) => void;
}

export function AccountSecurityCard({
  user,
  onUserUpdated,
}: AccountSecurityCardProps) {
  const { t, isKoreaRegion } = useI18n();
  const [linkingProvider, setLinkingProvider] =
    useState<SocialOAuthProvider | null>(null);

  useEffect(() => {
    if (!linkingProvider) return;
    const resetLinking = () => setLinkingProvider(null);
    window.addEventListener(NATIVE_OAUTH_FINISHED_EVENT, resetLinking);
    return () => {
      window.removeEventListener(NATIVE_OAUTH_FINISHED_EVENT, resetLinking);
    };
  }, [linkingProvider]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const linked = user.providers ?? [];

  const socialRows: Array<{
    id: SocialOAuthProvider;
    label: string;
    buttonCls: string;
  }> = [
    {
      id: "google",
      label: "Google",
      buttonCls:
        "border-f1-border bg-f1-surface text-f1-text hover:border-f1-red hover:text-f1-red",
    },
    ...(isKoreaRegion || linked.includes("kakao")
      ? [
          {
            id: "kakao" as const,
            label: "Kakao",
            buttonCls:
              "border-[#e5ce00] bg-[#FEE500] text-[#191919] hover:bg-[#f5dc00]",
          },
        ]
      : []),
  ];

  const handleLink = async (provider: SocialOAuthProvider) => {
    setFeedback(null);
    setLinkingProvider(provider);
    const res = await linkOAuthProvider(provider, ROUTES.profile);
    if (res.error) {
      setLinkingProvider(null);
      setFeedback({ type: "error", text: res.error });
    }
  };

  const handleSavePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    if (newPassword.length < 8) {
      setFeedback({ type: "error", text: t.auth.invalidPassword });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: "error", text: t.auth.passwordMismatch });
      return;
    }

    setPasswordBusy(true);
    const leak = await checkLeakedPassword(newPassword);
    if (leak.leaked) {
      setPasswordBusy(false);
      setFeedback({ type: "error", text: t.auth.passwordLeaked });
      return;
    }

    const res = await updatePassword(newPassword);
    setPasswordBusy(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }

    setNewPassword("");
    setConfirmPassword("");
    setFeedback({ type: "success", text: t.profile.passwordSaved });
    if (!linked.includes("email")) {
      onUserUpdated({ ...user, providers: [...linked, "email"] });
    }
  };

  return (
    <Card variant="default" className="space-y-5 p-5 sm:p-6">
      <div className="border-b border-f1-border pb-4">
        <h2 className="font-display text-lg font-black text-f1-text">
          {t.profile.linkedAccountsTitle}
        </h2>
        <p className="mt-0.5 text-xs text-f1-text-secondary">
          {t.profile.linkedAccountsSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-f1-border bg-f1-bg-alt px-3.5 py-2.5">
          <div className="min-w-0">
            <div className="font-display text-xs font-black text-f1-text">
              Email
            </div>
            <div className="truncate font-mono text-[10px] text-f1-text-muted">
              {user.email}
            </div>
          </div>
          <span
            className={cn(
              "shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase",
              linked.includes("email")
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                : "bg-f1-chip text-f1-text-muted"
            )}
          >
            {linked.includes("email")
              ? t.profile.connectedBadge
              : t.profile.notConnectedBadge}
          </span>
        </div>

        {socialRows.map((row) => (
          <div
            key={row.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-f1-border bg-f1-bg-alt px-3.5 py-2.5"
          >
            <div className="font-display text-xs font-black text-f1-text">
              {row.label}
            </div>
            {linked.includes(row.id) ? (
              <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-700 uppercase dark:text-emerald-400">
                {t.profile.connectedBadge}
              </span>
            ) : (
              <button
                type="button"
                disabled={linkingProvider !== null}
                onClick={() => void handleLink(row.id)}
                className={cn(
                  "cursor-pointer rounded border px-2 py-0.5 font-display text-[11px] font-bold transition-colors disabled:opacity-50",
                  row.buttonCls
                )}
              >
                {linkingProvider === row.id ? "..." : t.profile.linkAccountButton}
              </button>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => void handleSavePassword(e)}
        className="space-y-3 border-t border-f1-border pt-4"
      >
        <div>
          <h3 className="font-display text-sm font-black text-f1-text">
            {t.profile.passwordSectionTitle}
          </h3>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {t.profile.passwordSectionHint}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={t.auth.newPasswordLabel}
            className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
          />
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t.auth.confirmPasswordPlaceholder}
            className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
          />
        </div>

        {feedback ? (
          <p
            className={cn(
              "rounded-md border px-3 py-2 text-xs font-medium",
              feedback.type === "error"
                ? "border-f1-red/40 bg-f1-red/10 text-f1-red"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            )}
          >
            {feedback.text}
          </p>
        ) : null}

        <Button
          type="submit"
          variant="secondary"
          size="sm"
          disabled={passwordBusy}
          className="uppercase"
        >
          {t.profile.setPasswordButton}
        </Button>
      </form>
    </Card>
  );
}
