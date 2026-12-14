"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { F1Logo } from "@/components/common/F1Logo";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useUiStore, type AuthModalMode } from "@/stores/uiStore";
import {
  validateForgotPasswordInput,
  validateLoginInput,
  validateSignupInput,
} from "../schemas/authSchema";
import {
  requestPasswordReset,
  signInWithEmail,
  signUpWithEmail,
} from "../services/authService";

export function AuthModal() {
  const router = useRouter();
  const { t } = useI18n();
  const { isAuthModalOpen, authModalMode, setAuthModalMode, closeAuthModal } =
    useUiStore();

  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchMode = (mode: AuthModalMode) => {
    setFeedback(null);
    setAuthModalMode(mode);
  };

  useEffect(() => {
    if (!isAuthModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (authModalMode === "login") {
      const validation = validateLoginInput({ email, password });
      if (!validation.valid) {
        setFeedback({
          type: "error",
          text: validation.errors.email
            ? t.auth.invalidEmail
            : t.auth.invalidPassword,
        });
        return;
      }

      setIsSubmitting(true);
      const result = await signInWithEmail({ email, password });
      setIsSubmitting(false);

      if (result.error) {
        setFeedback({ type: "error", text: result.error });
      } else {
        setFeedback({ type: "success", text: t.auth.loginSuccess });
        setPassword("");
        router.refresh();
        window.setTimeout(() => closeAuthModal(), 450);
      }
      return;
    }

    if (authModalMode === "signup") {
      const validation = validateSignupInput({ email, nickname, password });
      if (!validation.valid) {
        const message = validation.errors.email
          ? t.auth.invalidEmail
          : validation.errors.nickname
            ? t.auth.invalidNickname
            : t.auth.invalidPassword;
        setFeedback({ type: "error", text: message });
        return;
      }

      setIsSubmitting(true);
      const result = await signUpWithEmail({ email, nickname, password });
      setIsSubmitting(false);

      if (result.error) {
        setFeedback({ type: "error", text: result.error });
      } else {
        setFeedback({ type: "success", text: t.auth.signupSuccess });
        setPassword("");
        router.refresh();
      }
      return;
    }

    const validation = validateForgotPasswordInput({ email });
    if (!validation.valid) {
      setFeedback({ type: "error", text: t.auth.invalidEmail });
      return;
    }

    setIsSubmitting(true);
    const result = await requestPasswordReset({ email });
    setIsSubmitting(false);

    if (result.error) {
      setFeedback({ type: "error", text: result.error });
    } else {
      setFeedback({ type: "success", text: t.auth.forgotSuccess });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={closeAuthModal}
    >
      <div
        className="w-full overflow-hidden rounded-t-3xl border border-f1-border bg-f1-surface shadow-2xl sm:max-w-md sm:rounded-tr-3xl sm:rounded-b-xl sm:rounded-tl-md"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Carbon Black F1 Modal Header */}
        <div className="border-b-2 border-f1-red bg-f1-carbon px-6 py-5 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <F1Logo variant="onDark" className="h-5" />
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-zinc-400 uppercase">
                  {t.auth.eyebrow}
                </span>
              </div>
              <h2
                id="auth-modal-title"
                className="mt-2 font-display text-xl font-black tracking-tight text-white"
              >
                {authModalMode === "login"
                  ? t.auth.loginTab
                  : authModalMode === "signup"
                    ? t.auth.signupTab
                    : t.auth.forgotTitle}
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                {authModalMode === "login"
                  ? t.auth.loginSubtitle
                  : authModalMode === "signup"
                    ? t.auth.signupSubtitle
                    : t.auth.forgotSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={closeAuthModal}
              aria-label={t.auth.closeModal}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-f1-carbon-border text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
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
          {authModalMode !== "forgot" ? (
            <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg border border-f1-carbon-border bg-f1-carbon-deep p-1 font-display text-xs font-bold uppercase">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={cn(
                  "cursor-pointer rounded-md py-2 tracking-wider transition-colors",
                  authModalMode === "login"
                    ? "bg-f1-red text-white"
                    : "text-zinc-400 hover:text-white"
                )}
              >
                {t.auth.loginTab}
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={cn(
                  "cursor-pointer rounded-md py-2 tracking-wider transition-colors",
                  authModalMode === "signup"
                    ? "bg-f1-red text-white"
                    : "text-zinc-400 hover:text-white"
                )}
              >
                {t.auth.signupTab}
              </button>
            </div>
          ) : null}
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 px-6 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6"
        >
          <div>
            <label
              htmlFor="modal-auth-email"
              className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
            >
              {t.auth.emailLabel}
            </label>
            <input
              id="modal-auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="mt-1.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
            />
          </div>

          {authModalMode === "signup" ? (
            <div>
              <label
                htmlFor="modal-auth-nickname"
                className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
              >
                {t.auth.nicknameLabel}
              </label>
              <input
                id="modal-auth-nickname"
                type="text"
                autoComplete="nickname"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={t.auth.nicknamePlaceholder}
                className="mt-1.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
              />
            </div>
          ) : null}

          {authModalMode !== "forgot" ? (
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="modal-auth-password"
                  className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
                >
                  {t.auth.passwordLabel}
                </label>
                {authModalMode === "login" ? (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="cursor-pointer text-xs font-medium text-f1-red hover:underline"
                  >
                    {t.auth.forgotLink}
                  </button>
                ) : null}
              </div>
              <input
                id="modal-auth-password"
                type="password"
                autoComplete={
                  authModalMode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="mt-1.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
              />
            </div>
          ) : null}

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
            disabled={isSubmitting}
            className="w-full py-2.5 uppercase"
          >
            {authModalMode === "login"
              ? t.auth.submitLogin
              : authModalMode === "signup"
                ? t.auth.submitSignup
                : t.auth.submitForgot}
          </Button>

          <div className="border-t border-f1-border pt-3 text-center text-xs text-f1-text-secondary">
            {authModalMode === "login" ? (
              <>
                {t.auth.noAccount}{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="cursor-pointer font-bold text-f1-red hover:underline"
                >
                  {t.auth.signupTab}
                </button>
              </>
            ) : authModalMode === "signup" ? (
              <>
                {t.auth.hasAccount}{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="cursor-pointer font-bold text-f1-red hover:underline"
                >
                  {t.auth.loginTab}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="cursor-pointer font-bold text-f1-red hover:underline"
              >
                &larr; {t.auth.backToLogin}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
