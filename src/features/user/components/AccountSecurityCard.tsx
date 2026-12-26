"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { isOwnerAdminEmail } from "@/config/admin";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  linkEmailAndPassword,
  linkOAuthProvider,
  NATIVE_OAUTH_FINISHED_EVENT,
  shortenWalletAddress,
  updatePassword,
  type SocialOAuthProvider,
} from "@/features/auth/services/authService";
import { checkLeakedPassword } from "@/features/auth/services/passwordLeakCheck";
import { formatAuthError } from "@/features/auth/utils/formatAuthError";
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
  const router = useRouter();
  const { setUser } = useAuth();
  const { t, locale, isKoreaRegion } = useI18n();
  const isKo = locale === "ko";
  const isOwner = isOwnerAdminEmail(user.email);
  const [linkingProvider, setLinkingProvider] =
    useState<SocialOAuthProvider | null>(null);
  const [showDeleteZone, setShowDeleteZone] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!linkingProvider) return;
    const resetLinking = () => setLinkingProvider(null);
    window.addEventListener(NATIVE_OAUTH_FINISHED_EVENT, resetLinking);
    return () => {
      window.removeEventListener(NATIVE_OAUTH_FINISHED_EVENT, resetLinking);
    };
  }, [linkingProvider]);
  const [linkEmail, setLinkEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const linked = user.providers ?? [];
  const isWalletOnlyAccount =
    !user.email && !linked.includes("google") && !linked.includes("kakao");
  const needsEmailLink = !user.email;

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
      const lower = res.error.toLowerCase();
      const friendlyError = lower.includes("manual linking")
        ? isKo
          ? "Supabase 프로젝트에서 수동 계정 연동(Manual Linking)이 비활성화되어 있습니다. Authentication > Settings에서 활성화해 주세요."
          : "Manual identity linking is disabled in Supabase. Enable it under Authentication > Settings."
        : res.error;
      setFeedback({ type: "error", text: friendlyError });
    }
  };

  const handleSavePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (needsEmailLink) {
      const trimmedEmail = linkEmail.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setFeedback({ type: "error", text: t.auth.invalidEmail });
        return;
      }
    }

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

    if (needsEmailLink) {
      const res = await linkEmailAndPassword(linkEmail, newPassword);
      setPasswordBusy(false);
      if (res.error) {
        const formatted = formatAuthError(res.error, t.auth);
        setFeedback({ type: "error", text: formatted.text });
        return;
      }

      setNewPassword("");
      setConfirmPassword("");

      if (res.data?.needsEmailVerification) {
        setFeedback({
          type: "success",
          text: isKo
            ? `${res.data.email}로 인증 메일을 보냈습니다. 메일의 링크를 클릭하면 모바일 앱에서도 이메일·비밀번호로 로그인할 수 있습니다.`
            : `Confirmation email sent to ${res.data.email}. Click the link in your inbox to enable email & password sign-in on the mobile app.`,
        });
      } else if (res.data) {
        setLinkEmail("");
        setFeedback({
          type: "success",
          text: isKo
            ? "이메일과 비밀번호가 연결되었습니다. 이제 모바일 앱에서도 동일한 계정으로 로그인할 수 있습니다."
            : "Email & password linked! You can now sign in to this same account on the mobile app.",
        });
        onUserUpdated({
          ...user,
          email: res.data.email,
          providers: Array.from(new Set([...linked, "email"])),
        });
      }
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

      {isWalletOnlyAccount ? (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
          <strong className="font-display font-black">
            {isKo ? "모바일 앱 로그인 안내: " : "Mobile App Sign-In Tip: "}
          </strong>
          {isKo
            ? "지갑 전용 계정으로 모바일 앱에서도 동일한 계정에 로그인하려면, 아래에서 Google·카카오 계정을 연동하거나 이메일·비밀번호를 등록해 주세요."
            : "To access this same wallet account in the mobile app, link Google/Kakao or add an email & password below."}
        </div>
      ) : null}

      <div
        className={cn(
          "grid grid-cols-1 gap-2.5",
          (user.walletAddress || linked.includes("web3")) &&
            socialRows.length >= 2
            ? "sm:grid-cols-2"
            : "sm:grid-cols-3"
        )}
      >
        <div className="flex items-center justify-between gap-2 rounded-lg border border-f1-border bg-f1-bg-alt px-3.5 py-2.5">
          <div className="min-w-0">
            <div className="font-display text-xs font-black text-f1-text">
              Email
            </div>
            <div className="truncate font-mono text-[10px] text-f1-text-muted">
              {user.email || (isKo ? "이메일 미등록" : "No email linked")}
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

        {user.walletAddress || linked.includes("web3") ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-f1-border bg-f1-bg-alt px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="font-display text-xs font-black text-f1-text">
                {user.walletChain === "solana"
                  ? "Solana Wallet"
                  : "Ethereum Wallet"}
              </div>
              <div className="truncate font-mono text-[10px] text-f1-text-muted">
                {user.walletAddress
                  ? shortenWalletAddress(user.walletAddress)
                  : "Web3"}
              </div>
            </div>
            <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-700 uppercase dark:text-emerald-400">
              {t.profile.connectedBadge}
            </span>
          </div>
        ) : null}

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
            {needsEmailLink
              ? isKo
                ? "이메일 · 비밀번호 연결 (모바일 앱 로그인용)"
                : "Link Email & Password (For Mobile App)"
              : t.profile.passwordSectionTitle}
          </h3>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {needsEmailLink
              ? isKo
                ? "지갑 계정에 이메일과 비밀번호를 등록하면 모바일 앱과 다른 기기에서도 동일한 계정으로 로그인할 수 있습니다."
                : "Add an email and password to your wallet account so you can sign in on the mobile app and other devices."
              : t.profile.passwordSectionHint}
          </p>
        </div>

        {needsEmailLink ? (
          <input
            type="email"
            autoComplete="email"
            value={linkEmail}
            onChange={(e) => setLinkEmail(e.target.value)}
            placeholder={t.auth.emailPlaceholder}
            className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
          />
        ) : null}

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
          {needsEmailLink
            ? isKo
              ? "이메일 · 비밀번호 연결"
              : "Link Email & Password"
            : t.profile.setPasswordButton}
        </Button>
      </form>

      {/* Danger Zone: Self-Service Account Deletion (Required for Privacy & App Store Compliance) */}
      <div className="space-y-3 border-t border-f1-border pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-black text-f1-red">
              {isKo ? "회원 탈퇴 (계정 영구 삭제)" : "Danger Zone · Delete Account"}
            </h3>
            <p className="mt-0.5 text-xs text-f1-text-secondary">
              {isKo
                ? "계정과 프로필, 북마크, 승부 예측, 작성한 게시글·댓글이 영구적으로 삭제되며 복구할 수 없습니다."
                : "Permanently deletes your account, profile, bookmarks, predictions, posts, and comments. This cannot be undone."}
            </p>
          </div>
          {!isOwner ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowDeleteZone((prev) => !prev);
                setDeleteError(null);
                setDeleteConfirmText("");
              }}
              className="border border-f1-red/40 text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
            >
              {showDeleteZone
                ? isKo
                  ? "취소"
                  : "Cancel"
                : isKo
                  ? "회원 탈퇴"
                  : "Delete Account"}
            </Button>
          ) : (
            <span className="rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-bold text-f1-text-muted uppercase">
              {isKo ? "오너 계정 보호됨" : "Owner Protected"}
            </span>
          )}
        </div>

        {showDeleteZone && !isOwner ? (
          <div className="space-y-3 rounded-lg border border-f1-red/40 bg-f1-red/5 p-4">
            <p className="text-xs leading-relaxed text-f1-text">
              {isKo
                ? '계속하려면 아래 입력창에 "탈퇴" 또는 "DELETE"를 정확히 입력해 주세요.'
                : 'Type "DELETE" below to permanently delete your account.'}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder={isKo ? "탈퇴 또는 DELETE 입력" : "Type DELETE"}
                className="flex-1 rounded-md border border-f1-red/40 bg-f1-surface px-3 py-2 font-mono text-xs text-f1-text focus:border-f1-red focus:outline-none"
              />
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={
                  deletingAccount ||
                  (deleteConfirmText.trim().toUpperCase() !== "DELETE" &&
                    deleteConfirmText.trim() !== "탈퇴")
                }
                onClick={async () => {
                  setDeleteError(null);
                  setDeletingAccount(true);
                  try {
                    const res = await fetch("/api/account/delete", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        confirmText: deleteConfirmText.trim(),
                      }),
                    });
                    const data = (await res.json().catch(() => ({}))) as {
                      deleted?: boolean;
                      error?: string;
                    };
                    if (!res.ok || !data.deleted) {
                      setDeleteError(
                        data.error ||
                          (isKo
                            ? "회원 탈퇴 처리에 실패했습니다."
                            : "Failed to delete account.")
                      );
                      setDeletingAccount(false);
                      return;
                    }
                    setUser(null);
                    router.push(ROUTES.home);
                    router.refresh();
                  } catch {
                    setDeleteError(
                      isKo
                        ? "네트워크 오류로 회원 탈퇴에 실패했습니다."
                        : "Network error while deleting account."
                    );
                    setDeletingAccount(false);
                  }
                }}
                className="uppercase"
              >
                {deletingAccount
                  ? isKo
                    ? "삭제 중..."
                    : "Deleting..."
                  : isKo
                    ? "영구 탈퇴 확인"
                    : "Confirm Permanent Delete"}
              </Button>
            </div>
            {deleteError ? (
              <p className="text-xs font-semibold text-f1-red">{deleteError}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
