"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { setFavoriteTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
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

export function LoginForm() {
  const router = useRouter();
  const { t } = useI18n();

  const [email, setEmail] = useState(() => getRememberedEmail());
  const [rememberEmail, setRememberEmail] = useState(() =>
    Boolean(getRememberedEmail())
  );
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showResend, setShowResend] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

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
    setFeedback({ type: "success", text: t.auth.loginSuccess });
    router.push(ROUTES.home);
    router.refresh();
  };

  const handleResend = async () => {
    const res = await resendVerificationEmail(email);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
    } else {
      setFeedback({ type: "success", text: t.auth.resendSent });
      setShowResend(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h1 className="font-display text-xl font-black text-f1-text">
          {t.auth.loginTab}
        </h1>
        <p className="mt-1 text-xs text-f1-text-secondary">
          {t.auth.loginSubtitle}
        </p>
      </div>

      <div>
        <label
          htmlFor="login-email"
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.emailLabel}
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.auth.emailPlaceholder}
          className="mt-1.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="login-password"
            className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
          >
            {t.auth.passwordLabel}
          </label>
          <Link
            href={ROUTES.forgotPassword}
            className="text-xs font-medium text-f1-red hover:underline"
          >
            {t.auth.forgotLink}
          </Link>
        </div>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.auth.passwordPlaceholder}
          className="mt-1.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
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
          {showResend ? (
            <button
              type="button"
              onClick={() => void handleResend()}
              className="mt-1 cursor-pointer font-bold underline"
            >
              {t.auth.resendEmail}
            </button>
          ) : null}
        </div>
      ) : null}

      <Button type="submit" disabled={submitting} className="w-full uppercase">
        {t.auth.submitLogin}
      </Button>

      <SocialLoginButtons
        disabled={submitting}
        nextPath={ROUTES.home}
        onError={(msg) => setFeedback({ type: "error", text: msg })}
      />

      <p className="text-center text-xs text-f1-text-secondary">
        {t.auth.noAccount}{" "}
        <Link
          href={ROUTES.signup}
          className="font-bold text-f1-red hover:underline"
        >
          {t.auth.signupTab}
        </Link>
      </p>
    </form>
  );
}
