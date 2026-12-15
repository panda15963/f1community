"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { validateForgotPasswordInput } from "../schemas/authSchema";
import { requestPasswordReset } from "../services/authService";

export function ForgotPasswordForm() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const validation = validateForgotPasswordInput({ email });
    if (!validation.valid) {
      setFeedback({ type: "error", text: t.auth.invalidEmail });
      return;
    }

    setSubmitting(true);
    const result = await requestPasswordReset({ email });
    setSubmitting(false);

    if (result.error) {
      setFeedback({ type: "error", text: result.error });
    } else {
      setFeedback({ type: "success", text: t.auth.forgotSuccess });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h1 className="font-display text-xl font-black text-f1-text">
          {t.auth.forgotTitle}
        </h1>
        <p className="mt-1 text-xs text-f1-text-secondary">
          {t.auth.forgotSubtitle}
        </p>
      </div>

      <div>
        <label
          htmlFor="forgot-email"
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.emailLabel}
        </label>
        <input
          id="forgot-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.auth.emailPlaceholder}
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
        {t.auth.submitForgot}
      </Button>

      <p className="text-center text-xs text-f1-text-secondary">
        <Link
          href={ROUTES.login}
          className="font-bold text-f1-red hover:underline"
        >
          &larr; {t.auth.backToLogin}
        </Link>
      </p>
    </form>
  );
}
