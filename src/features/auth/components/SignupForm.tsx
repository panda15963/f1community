"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Button } from "@/components/common/Button";
import { DEFAULT_AVATAR_URL } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { SEED_TEAMS } from "@/lib/data/f1SeedData";
import { cn } from "@/lib/utils/cn";
import { setFavoriteTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import type { AuthModalMode } from "@/stores/uiStore";
import { setAuthUser } from "../hooks/useAuth";
import {
  evaluatePasswordStrength,
  validateSignupInput,
} from "../schemas/authSchema";
import {
  checkNicknameAvailable,
  resendVerificationEmail,
  signUpWithEmail,
  verifySignupOtp,
} from "../services/authService";
import { uploadAvatarFile } from "../services/avatarService";
import { checkLeakedPassword } from "../services/passwordLeakCheck";
import { formatAuthError } from "../utils/formatAuthError";
import { SocialLoginButtons } from "./SocialLoginButtons";

type NicknameStatus = "idle" | "checking" | "available" | "taken";

interface SignupFormProps {
  variant?: "page" | "modal";
  onSuccess?: () => void;
  onSwitchMode?: (mode: AuthModalMode) => void;
  onPendingVerifyChange?: (email: string | null) => void;
}

export function SignupForm({
  variant = "page",
  onSuccess,
  onSwitchMode,
  onPendingVerifyChange,
}: SignupFormProps) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const isModal = variant === "modal";

  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [nicknameStatus, setNicknameStatus] = useState<NicknameStatus>("idle");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [favoriteTeamId, setFavoriteTeamId] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(
    null
  );
  const [otpCode, setOtpCode] = useState("");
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

  const setPending = (next: string | null) => {
    setPendingVerifyEmail(next);
    onPendingVerifyChange?.(next);
  };

  const strength = evaluatePasswordStrength(password);
  const selectedTeam = SEED_TEAMS.find((team) => team.id === favoriteTeamId);
  const idPrefix = isModal ? "modal-signup" : "signup";

  const handleAvatarFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setFeedback(null);
    setAvatarUploading(true);
    const res = await uploadAvatarFile(file, "signup");
    setAvatarUploading(false);

    if (res.error) {
      const msg =
        res.error === "invalidType"
          ? t.auth.avatarInvalidType
          : res.error === "tooLarge"
            ? t.auth.avatarTooLarge
            : res.error;
      setFeedback({ type: "error", text: msg });
      return;
    }
    if (res.data?.url) {
      setAvatarUrl(res.data.url);
    }
  };

  const handleCheckNickname = async () => {
    if (nickname.trim().length < 2) {
      setFeedback({ type: "error", text: t.auth.invalidNickname });
      return;
    }
    setFeedback(null);
    setNicknameStatus("checking");
    const res = await checkNicknameAvailable(nickname);
    if (res.error) {
      setNicknameStatus("idle");
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setNicknameStatus(res.data?.available ? "available" : "taken");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const validation = validateSignupInput({
      email,
      nickname,
      password,
      confirmPassword,
      favoriteTeamId: favoriteTeamId || null,
      acceptTerms,
    });

    if (!validation.valid) {
      const msg = validation.errors.email
        ? t.auth.invalidEmail
        : validation.errors.nickname
          ? t.auth.invalidNickname
          : validation.errors.password
            ? t.auth.invalidPassword
            : validation.errors.confirmPassword
              ? t.auth.passwordMismatch
              : t.auth.termsRequired;
      setFeedback({ type: "error", text: msg });
      return;
    }

    setSubmitting(true);
    const leakCheck = await checkLeakedPassword(password);
    if (leakCheck.leaked) {
      setSubmitting(false);
      setFeedback({ type: "error", text: t.auth.passwordLeaked });
      return;
    }

    if (nicknameStatus !== "available") {
      const check = await checkNicknameAvailable(nickname);
      if (check.data && !check.data.available) {
        setNicknameStatus("taken");
        setSubmitting(false);
        setFeedback({ type: "error", text: t.auth.nicknameTaken });
        return;
      }
      setNicknameStatus("available");
    }

    const result = await signUpWithEmail({
      email,
      nickname,
      password,
      avatarUrl: avatarUrl.trim() || null,
      favoriteTeamId: favoriteTeamId || null,
    });
    setSubmitting(false);

    if (result.error) {
      const formatted = formatAuthError(result.error, t.auth);
      setFeedback({ type: "error", text: formatted.text });
      return;
    }

    if (favoriteTeamId) {
      setFavoriteTeamFlair(favoriteTeamId);
    }

    setPassword("");
    setConfirmPassword("");

    if (result.data?.needsEmailVerification) {
      setPending(email.trim());
      setResendCooldown(60);
    } else {
      setFeedback({ type: "success", text: t.auth.signupSuccess });
      router.refresh();
      if (onSuccess) {
        window.setTimeout(onSuccess, 600);
      } else {
        router.push(ROUTES.home);
      }
    }
  };

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pendingVerifyEmail) return;
    setFeedback(null);

    const cleaned = otpCode.replace(/\s+/g, "");
    if (cleaned.length < 6) {
      setFeedback({ type: "error", text: t.auth.otpInvalid });
      return;
    }

    setSubmitting(true);
    const result = await verifySignupOtp(pendingVerifyEmail, cleaned);
    setSubmitting(false);

    if (result.error) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    if (result.data) {
      setAuthUser(result.data);
      if (result.data.favoriteTeamId) {
        setFavoriteTeamFlair(result.data.favoriteTeamId);
      }
    }
    setOtpCode("");
    setPending(null);
    setFeedback({ type: "success", text: t.auth.verifiedBanner });
    router.refresh();
    if (onSuccess) {
      window.setTimeout(onSuccess, 500);
    } else {
      router.push(ROUTES.home);
    }
  };

  if (pendingVerifyEmail) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-f1-red/40 bg-f1-red/10 text-f1-red">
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

        {!isModal ? (
          <div>
            <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-f1-red uppercase">
              EMAIL VERIFICATION
            </span>
            <h2 className="mt-1 font-display text-xl font-black text-f1-text">
              {t.auth.verifyTitle}
            </h2>
          </div>
        ) : null}

        <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-f1-border bg-f1-bg-alt px-3.5 py-1.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-f1-red" />
          <span className="truncate font-mono text-xs font-bold text-f1-text">
            {pendingVerifyEmail}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-f1-text-secondary">
          {t.auth.verifyHint}
        </p>

        <form onSubmit={handleVerifyOtp} className="space-y-2.5 text-left">
          <label
            htmlFor={`${idPrefix}-otp`}
            className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
          >
            {t.auth.otpLabel}
          </label>
          <input
            id={`${idPrefix}-otp`}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={8}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            placeholder={t.auth.otpPlaceholder}
            className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-center font-mono text-base font-bold tracking-[0.28em] text-f1-text placeholder:font-sans placeholder:text-xs placeholder:font-normal placeholder:tracking-normal placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
          />
          <Button
            type="submit"
            variant="primary"
            disabled={submitting}
            className="w-full uppercase"
          >
            {t.auth.verifyCodeButton}
          </Button>
        </form>

        <div className="rounded-lg border border-f1-border bg-f1-bg-alt/70 px-3.5 py-2.5 text-left text-[11px] leading-relaxed text-f1-text-muted">
          {isKo
            ? "메일이 보이지 않으면 스팸함/프로모션함을 확인하거나, 아래 재발송 버튼으로 새 인증 메일을 받을 수 있습니다."
            : "If you don't see the email, check your spam folder or request a fresh verification email below."}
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

        <div className="flex items-center justify-between gap-2 border-t border-f1-border pt-3 text-xs">
          <button
            type="button"
            disabled={resendCooldown > 0 || submitting}
            onClick={async () => {
              const res = await resendVerificationEmail(pendingVerifyEmail);
              if (res.error) {
                setFeedback({ type: "error", text: res.error });
              } else {
                setFeedback({ type: "success", text: t.auth.resendSent });
                setResendCooldown(60);
              }
            }}
            className="cursor-pointer font-semibold text-f1-text-secondary hover:text-f1-red disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resendCooldown > 0
              ? `${t.auth.resendCooldown} (${resendCooldown}s)`
              : t.auth.resendEmail}
          </button>

          {onSwitchMode ? (
            <button
              type="button"
              onClick={() => {
                setPending(null);
                onSwitchMode("login");
              }}
              className="cursor-pointer font-bold text-f1-red hover:underline"
            >
              {t.auth.backToLogin}
            </button>
          ) : (
            <Link
              href={ROUTES.login}
              className="font-bold text-f1-red hover:underline"
            >
              {t.auth.backToLogin}
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(isModal ? "space-y-3" : "space-y-4")}
    >
      {!isModal ? (
        <div>
          <h1 className="font-display text-xl font-black text-f1-text">
            {t.auth.signupTab}
          </h1>
          <p className="mt-1 text-xs text-f1-text-secondary">
            {t.auth.signupSubtitle}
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
          className="mt-1 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-nickname`}
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.nicknameLabel}
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id={`${idPrefix}-nickname`}
            type="text"
            autoComplete="nickname"
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value);
              setNicknameStatus("idle");
            }}
            placeholder={t.auth.nicknamePlaceholder}
            className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
          />
          <Button
            variant="secondary"
            size="sm"
            disabled={nicknameStatus === "checking"}
            onClick={() => void handleCheckNickname()}
            className="shrink-0 uppercase"
          >
            {nicknameStatus === "checking"
              ? t.auth.nicknameChecking
              : t.auth.checkNickname}
          </Button>
        </div>
        {nicknameStatus === "available" ? (
          <p className="mt-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            ✓ {t.auth.nicknameAvailable}
          </p>
        ) : nicknameStatus === "taken" ? (
          <p className="mt-1 text-[11px] font-semibold text-f1-red">
            ✕ {t.auth.nicknameTaken}
          </p>
        ) : null}
      </div>

      <div
        className={cn(
          isModal ? "grid grid-cols-1 gap-3 sm:grid-cols-2" : "space-y-4"
        )}
      >
        <div>
          <label
            htmlFor={`${idPrefix}-password`}
            className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
          >
            {t.auth.passwordLabel}
          </label>
          <div className="relative mt-1">
            <input
              id={`${idPrefix}-password`}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.auth.passwordPlaceholder}
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt py-2 pr-9 pl-3 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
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
          {password.length > 0 ? (
            <div className="mt-1.5 flex items-center gap-2">
              <div className="grid flex-1 grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((bar) => (
                  <div
                    key={bar}
                    className={cn(
                      "h-1 rounded-full transition-colors",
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
              <span className="font-mono text-[10px] text-f1-text-muted">
                {strength.level === "strong"
                  ? t.auth.strengthStrong
                  : strength.level === "medium"
                    ? t.auth.strengthMedium
                    : t.auth.strengthWeak}
              </span>
            </div>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-confirm`}
            className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
          >
            {t.auth.confirmPasswordLabel}
          </label>
          <input
            id={`${idPrefix}-confirm`}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t.auth.confirmPasswordPlaceholder}
            className="mt-1 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
          />
          {confirmPassword.length > 0 && confirmPassword !== password ? (
            <p className="mt-1 text-[11px] font-semibold text-f1-red">
              {t.auth.passwordMismatch}
            </p>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          isModal ? "grid grid-cols-1 gap-3 sm:grid-cols-2" : "space-y-4"
        )}
      >
        <div>
          <label
            htmlFor={`${idPrefix}-team`}
            className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
          >
            {t.auth.favoriteTeamLabel}
          </label>
          <div className="mt-1 flex items-center gap-2">
            <span
              className="h-8 w-1.5 shrink-0 rounded-full"
              style={{
                backgroundColor: selectedTeam?.colorHex ?? "#43435A",
              }}
            />
            <select
              id={`${idPrefix}-team`}
              value={favoriteTeamId}
              onChange={(e) => setFavoriteTeamId(e.target.value)}
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-2 text-xs text-f1-text focus:border-f1-red focus:outline-none"
            >
              <option value="">{t.auth.favoriteTeamOptional}</option>
              {SEED_TEAMS.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name} ({team.powerUnit})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase">
            {t.auth.avatarUrlLabel}
          </span>
          <div className="mt-1 flex items-center gap-2">
            <Image
              src={avatarUrl || DEFAULT_AVATAR_URL}
              alt="Avatar preview"
              width={32}
              height={32}
              unoptimized
              className="h-8 w-8 shrink-0 rounded-md border border-f1-border bg-f1-carbon object-cover"
            />
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleAvatarFileChange(e)}
              className="hidden"
            />
            <Button
              variant="secondary"
              size="sm"
              disabled={avatarUploading}
              onClick={() => avatarInputRef.current?.click()}
              className="flex-1 uppercase"
            >
              {avatarUploading
                ? t.auth.avatarUploading
                : t.auth.avatarUploadButton}
            </Button>
            {avatarUrl ? (
              <button
                type="button"
                onClick={() => setAvatarUrl("")}
                className="cursor-pointer rounded border border-f1-border px-2 py-1.5 text-[11px] font-semibold text-f1-text-muted hover:border-f1-red hover:text-f1-red"
              >
                {t.auth.avatarReset}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-2 text-xs text-f1-text-secondary">
        <input
          type="checkbox"
          checked={acceptTerms}
          onChange={(e) => setAcceptTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#E10600]"
        />
        <span className="leading-relaxed">
          {t.auth.termsAgree}{" "}
          <span className="inline-flex items-center gap-1.5">
            (
            <Link
              href={ROUTES.terms}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-f1-red hover:underline"
            >
              {locale === "ko" ? "이용약관" : "Terms"}
            </Link>
            ·
            <Link
              href={ROUTES.privacy}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-f1-red hover:underline"
            >
              {locale === "ko" ? "개인정보처리방침" : "Privacy"}
            </Link>
            )
          </span>
        </span>
      </label>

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
        {t.auth.submitSignup}
      </Button>

      <SocialLoginButtons
        disabled={submitting}
        nextPath={isModal ? undefined : ROUTES.home}
        onError={(msg) => setFeedback({ type: "error", text: msg })}
        onWeb3Success={() => {
          setFeedback({ type: "success", text: t.auth.loginSuccess });
          router.refresh();
          if (onSuccess) {
            window.setTimeout(onSuccess, 450);
          } else {
            router.push(ROUTES.home);
          }
        }}
      />

      <p
        className={cn(
          "text-center text-xs text-f1-text-secondary",
          isModal ? "border-t border-f1-border pt-3" : undefined
        )}
      >
        {t.auth.hasAccount}{" "}
        {onSwitchMode ? (
          <button
            type="button"
            onClick={() => onSwitchMode("login")}
            className="cursor-pointer font-bold text-f1-red hover:underline"
          >
            {t.auth.loginTab}
          </button>
        ) : (
          <Link
            href={ROUTES.login}
            className="font-bold text-f1-red hover:underline"
          >
            {t.auth.loginTab}
          </Link>
        )}
      </p>
    </form>
  );
}
