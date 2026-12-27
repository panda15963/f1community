"use client";

import { useEffect, useState } from "react";
import { F1Logo } from "@/components/common/F1Logo";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useUiStore, type AuthModalMode } from "@/stores/uiStore";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { LoginForm } from "./LoginForm";
import { SignupForm } from "./SignupForm";

export function AuthModal() {
  const { t } = useI18n();
  const { isAuthModalOpen, authModalMode, setAuthModalMode, closeAuthModal } =
    useUiStore();

  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(
    null
  );

  const switchMode = (mode: AuthModalMode) => {
    setPendingVerifyEmail(null);
    setAuthModalMode(mode);
  };

  const handleClose = () => {
    setPendingVerifyEmail(null);
    closeAuthModal();
  };

  useEffect(() => {
    if (!isAuthModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPendingVerifyEmail(null);
        closeAuthModal();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 px-0 pt-[var(--f1-safe-top)] pb-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={handleClose}
    >
      <div
        className={cn(
          "max-h-[calc(100dvh-var(--f1-safe-top)-0.5rem)] w-full overflow-y-auto rounded-t-3xl border border-f1-border bg-f1-surface shadow-2xl sm:max-h-[92dvh] sm:rounded-tr-3xl sm:rounded-b-xl sm:rounded-tl-md",
          authModalMode === "signup" && !pendingVerifyEmail
            ? "sm:max-w-lg"
            : "sm:max-w-md"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Adaptive F1 Modal Header */}
        <div className="border-b-2 border-f1-red bg-f1-bg-alt px-5 py-4 text-f1-text transition-colors dark:bg-f1-carbon dark:text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <F1Logo variant="adaptive" className="h-4.5" />
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-f1-text-muted uppercase dark:text-zinc-400">
                  {t.auth.eyebrow}
                </span>
              </div>
              <h2
                id="auth-modal-title"
                className="mt-1.5 font-display text-lg font-black tracking-tight text-f1-text dark:text-white"
              >
                {pendingVerifyEmail
                  ? t.auth.verifyTitle
                  : authModalMode === "login"
                    ? t.auth.loginTab
                    : authModalMode === "signup"
                      ? t.auth.signupTab
                      : t.auth.forgotTitle}
              </h2>
              <p className="mt-0.5 text-xs text-f1-text-secondary dark:text-zinc-400">
                {pendingVerifyEmail
                  ? t.auth.verifySubtitle
                  : authModalMode === "login"
                    ? t.auth.loginSubtitle
                    : authModalMode === "signup"
                      ? t.auth.signupSubtitle
                      : t.auth.forgotSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label={t.auth.closeModal}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-f1-border text-f1-text-muted transition-colors hover:bg-f1-chip hover:text-f1-text dark:border-f1-carbon-border dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Login / Signup Mode Switcher */}
          {!pendingVerifyEmail && authModalMode !== "forgot" ? (
            <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg border border-f1-border bg-f1-surface p-1 font-display text-xs font-bold uppercase dark:border-f1-carbon-border dark:bg-f1-carbon-deep">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={cn(
                  "cursor-pointer rounded-md py-1.5 tracking-wider transition-colors",
                  authModalMode === "login"
                    ? "bg-f1-red text-white"
                    : "text-f1-text-muted hover:text-f1-text dark:text-zinc-400 dark:hover:text-white"
                )}
              >
                {t.auth.loginTab}
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={cn(
                  "cursor-pointer rounded-md py-1.5 tracking-wider transition-colors",
                  authModalMode === "signup"
                    ? "bg-f1-red text-white"
                    : "text-f1-text-muted hover:text-f1-text dark:text-zinc-400 dark:hover:text-white"
                )}
              >
                {t.auth.signupTab}
              </button>
            </div>
          ) : null}
        </div>

        {/* Shared Auth Form Body */}
        <div className="px-5 py-4 pb-[calc(1.5rem+var(--f1-safe-bottom))] sm:pb-5">
          {authModalMode === "login" ? (
            <LoginForm
              variant="modal"
              onSuccess={handleClose}
              onSwitchMode={switchMode}
            />
          ) : authModalMode === "signup" ? (
            <SignupForm
              variant="modal"
              onSuccess={handleClose}
              onSwitchMode={switchMode}
              onPendingVerifyChange={setPendingVerifyEmail}
            />
          ) : (
            <ForgotPasswordForm variant="modal" onSwitchMode={switchMode} />
          )}
        </div>
      </div>
    </div>
  );
}
