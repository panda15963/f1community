"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type { AuthModalMode } from "@/stores/uiStore";
import { validateForgotPasswordInput } from "../schemas/authSchema";
import { requestPasswordReset } from "../services/authService";

interface ForgotPasswordFormProps {
  variant?: "page" | "modal";
  onSwitchMode?: (mode: AuthModalMode) => void;
}

export function ForgotPasswordForm({
  variant = "page",
  onSwitchMode,
}: ForgotPasswordFormProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const isModal = variant === "modal";
  const [email, setEmail] = useState("");
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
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

  const sendResetEmail = async (targetEmail: string) => {
    setSubmitting(true);
    const result = await requestPasswordReset({ email: targetEmail });
    setSubmitting(false);

    if (result.error) {
      setFeedback({ type: "error", text: result.error });
      return false;
    }
    setSentEmail(targetEmail);
    setResendCooldown(60);
    setFeedback({ type: "success", text: t.auth.forgotSuccess });
    return true;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const trimmed = email.trim();
    const validation = validateForgotPasswordInput({ email: trimmed });
    if (!validation.valid) {
      setFeedback({ type: "error", text: t.auth.invalidEmail });
      return;
    }

    await sendResetEmail(trimmed);
  };

  if (sentEmail) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </div>

        <div>
          <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-f1-red uppercase">
            PASSWORD RECOVERY
          </span>
          <h1 className="mt-1 font-display text-xl font-black text-f1-text">
            {isKo ? "재설정 메일을 보냈습니다" : "Reset Email Sent"}
          </h1>
        </div>

        <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-f1-border bg-f1-bg-alt px-3.5 py-1.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
          <span className="truncate font-mono text-xs font-bold text-f1-text">
            {sentEmail}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-f1-text-secondary">
          {t.auth.forgotSuccess}
        </p>

        <div className="rounded-lg border border-f1-border bg-f1-bg-alt/70 px-3.5 py-2.5 text-left text-[11px] leading-relaxed text-f1-text-muted">
          {isKo
            ? "메일함에서 비밀번호 재설정 버튼을 클릭하면 새 비밀번호 입력 화면으로 이동합니다. 메일이 보이지 않으면 스팸함을 확인해 주세요."
            : "Click the reset button inside the email to set a new password. If you don't see it within a minute, check your spam folder."}
        </div>

        {feedback && feedback.type === "error" ? (
          <p className="rounded-md border border-f1-red/40 bg-f1-red/10 px-3 py-2 text-xs font-medium text-f1-red">
            {feedback.text}
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={resendCooldown > 0 || submitting}
            onClick={() => void sendResetEmail(sentEmail)}
            className="w-full uppercase"
          >
            {resendCooldown > 0
              ? `${t.auth.resendCooldown} (${resendCooldown}s)`
              : t.auth.resendEmail}
          </Button>
          <button
            type="button"
            onClick={() => {
              setSentEmail(null);
              setFeedback(null);
            }}
            className="cursor-pointer py-1 font-display text-xs font-semibold text-f1-text-secondary hover:text-f1-text"
          >
            {isKo ? "다른 이메일 주소로 다시 입력" : "Use a different email"}
          </button>
        </div>

        <p className="border-t border-f1-border pt-3 text-center text-xs text-f1-text-secondary">
          {onSwitchMode ? (
            <button
              type="button"
              onClick={() => onSwitchMode("login")}
              className="cursor-pointer font-bold text-f1-red hover:underline"
            >
              &larr; {t.auth.backToLogin}
            </button>
          ) : (
            <Link
              href={ROUTES.login}
              className="font-bold text-f1-red hover:underline"
            >
              &larr; {t.auth.backToLogin}
            </Link>
          )}
        </p>
      </div>
    );
  }

  const idPrefix = isModal ? "modal-forgot" : "forgot";

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(isModal ? "space-y-3" : "space-y-4")}
    >
      {!isModal ? (
        <div>
          <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-f1-red uppercase">
            ACCOUNT SECURITY
          </span>
          <h1 className="mt-1 font-display text-xl font-black text-f1-text">
            {t.auth.forgotTitle}
          </h1>
          <p className="mt-1 text-xs text-f1-text-secondary">
            {t.auth.forgotSubtitle}
          </p>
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

      <Button type="submit" disabled={submitting} className="w-full py-2.5 uppercase">
        {t.auth.submitForgot}
      </Button>

      <p
        className={cn(
          "text-center text-xs text-f1-text-secondary",
          isModal ? "border-t border-f1-border pt-3" : undefined
        )}
      >
        {onSwitchMode ? (
          <button
            type="button"
            onClick={() => onSwitchMode("login")}
            className="cursor-pointer font-bold text-f1-red hover:underline"
          >
            &larr; {t.auth.backToLogin}
          </button>
        ) : (
          <Link
            href={ROUTES.login}
            className="font-bold text-f1-red hover:underline"
          >
            &larr; {t.auth.backToLogin}
          </Link>
        )}
      </p>
    </form>
  );
}
