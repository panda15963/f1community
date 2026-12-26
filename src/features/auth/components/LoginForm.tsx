"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { setFavoriteTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import type { AuthModalMode } from "@/stores/uiStore";
import { setAuthUser } from "../hooks/useAuth";
import { validateLoginInput } from "../schemas/authSchema";
import {
  resendVerificationEmail,
  signInWithEmail,
} from "../services/authService";
import {
  formatAuthError,
  getRememberedEmail,
  saveRememberedEmail,
} from "../utils/formatAuthError";
import { SocialLoginButtons } from "./SocialLoginButtons";

interface LoginFormProps {
  variant?: "page" | "modal";
  onSuccess?: () => void;
  onSwitchMode?: (mode: AuthModalMode) => void;
}

export function LoginForm({
  variant = "page",
  onSuccess,
  onSwitchMode,
}: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const isModal = variant === "modal";

  const rawNext = !isModal ? searchParams.get("next") : null;
  const safeNextPath =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : ROUTES.home;
  const isRedirectedFromProtected = Boolean(
    !isModal && rawNext && safeNextPath !== ROUTES.home
  );

  const [email, setEmail] = useState(() => getRememberedEmail());
  const [rememberEmail, setRememberEmail] = useState(() =>
    Boolean(getRememberedEmail())
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showResend, setShowResend] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setShowResend(false);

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

    setSubmitting(true);
    const result = await signInWithEmail({ email, password });
    setSubmitting(false);

    if (result.error) {
      const formatted = formatAuthError(result.error, t.auth);
      if (formatted.isUnconfirmed) {
        setShowResend(true);
      }
      setFeedback({ type: "error", text: formatted.text });
      return;
    }

    saveRememberedEmail(email, rememberEmail);
    if (result.data) {
      setAuthUser(result.data);
      if (result.data.favoriteTeamId) {
        setFavoriteTeamFlair(result.data.favoriteTeamId);
      }
    }
    setPassword("");
    setFeedback({ type: "success", text: t.auth.loginSuccess });
    router.refresh();
    if (onSuccess) {
      window.setTimeout(onSuccess, 450);
    } else {
      router.push(safeNextPath);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setSubmitting(true);
    const res = await resendVerificationEmail(email);
    setSubmitting(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
    } else {
      setFeedback({ type: "success", text: t.auth.resendSent });
      setResendCooldown(60);
      setShowResend(false);
    }
  };

  const idPrefix = isModal ? "modal-login" : "login";

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(isModal ? "space-y-3" : "space-y-4")}
    >
      {!isModal ? (
        <div>
          <h1 className="font-display text-xl font-black text-f1-text">
            {t.auth.loginTab}
          </h1>
          <p className="mt-1 text-xs text-f1-text-secondary">
            {t.auth.loginSubtitle}
          </p>
        </div>
      ) : null}

      {isRedirectedFromProtected ? (
        <div className="rounded-md border border-f1-red/40 bg-f1-red/10 px-3 py-2 text-xs font-medium text-f1-red">
          {isKo
            ? "로그인이 필요한 페이지입니다. 로그인하면 원래 페이지로 자동 이동합니다."
            : "Please sign in to access that page. You will be redirected back automatically."}
        </div>
      ) : null}

      <div>
        <label
          htmlFor={`${idPrefix}-email`}
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.emailLabel}
        </label>
        <input
          id={`${idPrefix}-email`}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.auth.emailPlaceholder}
          className="mt-1 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor={`${idPrefix}-password`}
            className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
          >
            {t.auth.passwordLabel}
          </label>
          {onSwitchMode ? (
            <button
              type="button"
              onClick={() => onSwitchMode("forgot")}
              className="cursor-pointer text-xs font-medium text-f1-red hover:underline"
            >
              {t.auth.forgotLink}
            </button>
          ) : (
            <Link
              href={ROUTES.forgotPassword}
              className="text-xs font-medium text-f1-red hover:underline"
            >
              {t.auth.forgotLink}
            </Link>
          )}
        </div>
        <div className="relative mt-1">
          <input
            id={`${idPrefix}-password`}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.auth.passwordPlaceholder}
            className="w-full rounded-md border border-f1-border bg-f1-bg-alt py-2 pr-9 pl-3.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-f1-text-muted hover:text-f1-text"
          >
            {showPassword ? (
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-xs text-f1-text-secondary">
        <input
          type="checkbox"
          checked={rememberEmail}
          onChange={(e) => setRememberEmail(e.target.checked)}
          className="h-4 w-4 accent-[#E10600]"
        />
        <span>{t.auth.rememberEmail}</span>
      </label>

      {feedback ? (
        <div
          className={cn(
            "rounded-md border px-3 py-2 text-xs font-medium",
            feedback.type === "error"
              ? "border-f1-red/40 bg-f1-red/10 text-f1-red"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          )}
        >
          <p>{feedback.text}</p>
          {showResend && email.trim() ? (
            <button
              type="button"
              disabled={resendCooldown > 0 || submitting}
              onClick={() => void handleResend()}
              className="mt-1 cursor-pointer font-bold underline disabled:opacity-50"
            >
              {resendCooldown > 0
                ? `${t.auth.resendCooldown} (${resendCooldown}s)`
                : t.auth.resendEmail}
            </button>
          ) : null}
        </div>
      ) : null}

      <Button type="submit" disabled={submitting} className="w-full py-2.5 uppercase">
        {t.auth.submitLogin}
      </Button>

      <SocialLoginButtons
        disabled={submitting}
        nextPath={isModal ? undefined : safeNextPath}
        onError={(msg) => setFeedback({ type: "error", text: msg })}
        onWeb3Success={() => {
          setFeedback({ type: "success", text: t.auth.loginSuccess });
          router.refresh();
          if (onSuccess) {
            window.setTimeout(onSuccess, 450);
          } else {
            router.push(safeNextPath);
          }
        }}
      />

      <p
        className={cn(
          "text-center text-xs text-f1-text-secondary",
          isModal ? "border-t border-f1-border pt-3" : undefined
        )}
      >
        {t.auth.noAccount}{" "}
        {onSwitchMode ? (
          <button
            type="button"
            onClick={() => onSwitchMode("signup")}
            className="cursor-pointer font-bold text-f1-red hover:underline"
          >
            {t.auth.signupTab}
          </button>
        ) : (
          <Link
            href={ROUTES.signup}
            className="font-bold text-f1-red hover:underline"
          >
            {t.auth.signupTab}
          </Link>
        )}
      </p>
    </form>
  );
}
