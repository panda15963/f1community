"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import {
  evaluatePasswordStrength,
  validateResetPasswordInput,
} from "../schemas/authSchema";
import { updatePassword } from "../services/authService";
import { checkLeakedPassword } from "../services/passwordLeakCheck";

export function ResetPasswordForm() {
  const router = useRouter();
  const { t } = useI18n();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const validation = validateResetPasswordInput({ password, confirmPassword });
    if (!validation.valid) {
      setFeedback({
        type: "error",
        text: validation.errors.password
          ? t.auth.invalidPassword
          : t.auth.passwordMismatch,
      });
      return;
    }

    setSubmitting(true);
    const leakCheck = await checkLeakedPassword(password);
    if (leakCheck.leaked) {
      setSubmitting(false);
      setFeedback({ type: "error", text: t.auth.passwordLeaked });
      return;
    }

    const result = await updatePassword(password);
    setSubmitting(false);

    if (result.error) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setFeedback({ type: "success", text: t.auth.resetSuccess });
    setPassword("");
    setConfirmPassword("");
    window.setTimeout(() => router.push(ROUTES.home), 1400);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h1 className="font-display text-xl font-black text-f1-text">
          {t.auth.resetTitle}
        </h1>
        <p className="mt-1 text-xs text-f1-text-secondary">
          {t.auth.resetSubtitle}
        </p>
      </div>

      <div>
        <label
          htmlFor="reset-password"
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.newPasswordLabel}
        </label>
        <input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.auth.passwordPlaceholder}
          className="mt-1.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
        {password.length > 0 ? (
          <div className="mt-2 grid grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((bar) => (
              <div
                key={bar}
                className={cn(
                  "h-1 rounded-full",
                  strength.score >= bar
                    ? strength.level === "strong"
                      ? "bg-emerald-500"
                      : strength.level === "medium"
                        ? "bg-amber-500"
                        : "bg-f1-red"
                    : "bg-f1-border"
                )}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="reset-confirm"
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.confirmPasswordLabel}
        </label>
        <input
          id="reset-confirm"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder={t.auth.confirmPasswordPlaceholder}
          className="mt-1.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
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

      <Button type="submit" disabled={submitting} className="w-full uppercase">
        {t.auth.submitReset}
      </Button>

      <p className="text-center text-xs text-f1-text-secondary">
        <Link href={ROUTES.login} className="font-bold text-f1-red hover:underline">
          &larr; {t.auth.backToLogin}
        </Link>
      </p>
    </form>
  );
}
