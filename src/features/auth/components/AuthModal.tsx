"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Button } from "@/components/common/Button";
import { F1Logo } from "@/components/common/F1Logo";
import { DEFAULT_AVATAR_URL } from "@/lib/constants/f1";
import { SEED_TEAMS } from "@/lib/data/f1SeedData";
import { cn } from "@/lib/utils/cn";
import { setFavoriteTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore, type AuthModalMode } from "@/stores/uiStore";
import { setAuthUser } from "../hooks/useAuth";
import {
  evaluatePasswordStrength,
  validateForgotPasswordInput,
  validateLoginInput,
  validateSignupInput,
} from "../schemas/authSchema";
import {
  checkNicknameAvailable,
  requestPasswordReset,
  resendVerificationEmail,
  signInWithEmail,
  signUpWithEmail,
  verifySignupOtp,
} from "../services/authService";
import { uploadAvatarFile } from "../services/avatarService";
import { checkLeakedPassword } from "../services/passwordLeakCheck";
import {
  formatAuthError,
  getRememberedEmail,
  saveRememberedEmail,
} from "../utils/formatAuthError";
import { SocialLoginButtons } from "./SocialLoginButtons";

type NicknameStatus = "idle" | "checking" | "available" | "taken";

export function AuthModal() {
  const router = useRouter();
  const { t } = useI18n();
  const { isAuthModalOpen, authModalMode, setAuthModalMode, closeAuthModal } =
    useUiStore();

  const [email, setEmail] = useState(() => getRememberedEmail());
  const [rememberEmail, setRememberEmail] = useState(() =>
    Boolean(getRememberedEmail())
  );
  const [nickname, setNickname] = useState("");
  const [nicknameStatus, setNicknameStatus] = useState<NicknameStatus>("idle");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [favoriteTeamId, setFavoriteTeamId] = useState<string>("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(
    null
  );
  const [otpCode, setOtpCode] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [showUnconfirmedResend, setShowUnconfirmedResend] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchMode = (mode: AuthModalMode) => {
    setFeedback(null);
    setPendingVerifyEmail(null);
    setShowUnconfirmedResend(false);
    setAuthModalMode(mode);
  };

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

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

  const strength = evaluatePasswordStrength(password);
  const selectedTeam = SEED_TEAMS.find((team) => team.id === favoriteTeamId);

  const handleAvatarFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setFeedback(null);
    setAvatarUploading(true);
    const result = await uploadAvatarFile(file, "signup");
    setAvatarUploading(false);

    if (result.error) {
      const msg =
        result.error === "invalidType"
          ? t.auth.avatarInvalidType
          : result.error === "tooLarge"
            ? t.auth.avatarTooLarge
            : result.error;
      setFeedback({ type: "error", text: msg });
      return;
    }

    if (result.data?.url) {
      setAvatarUrl(result.data.url);
    }
  };

  const handleCheckNickname = async () => {
    const trimmed = nickname.trim();
    if (trimmed.length < 2) {
      setFeedback({ type: "error", text: t.auth.invalidNickname });
      return;
    }

    setFeedback(null);
    setNicknameStatus("checking");
    const result = await checkNicknameAvailable(trimmed);
    if (result.error) {
      setNicknameStatus("idle");
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setNicknameStatus(result.data?.available ? "available" : "taken");
  };

  const handleResend = async (targetEmail: string) => {
    if (resendCooldown > 0) return;
    setIsSubmitting(true);
    const result = await resendVerificationEmail(targetEmail);
    setIsSubmitting(false);

    if (result.error) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setFeedback({ type: "success", text: t.auth.resendSent });
    setResendCooldown(60);
  };

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pendingVerifyEmail) return;
    const cleaned = otpCode.replace(/\s+/g, "");
    if (cleaned.length < 6) {
      setFeedback({ type: "error", text: t.auth.otpInvalid });
      return;
    }

    setFeedback(null);
    setIsSubmitting(true);
    const result = await verifySignupOtp(pendingVerifyEmail, cleaned);
    setIsSubmitting(false);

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
    setPendingVerifyEmail(null);
    setFeedback({ type: "success", text: t.auth.verifiedBanner });
    router.refresh();
    window.setTimeout(() => closeAuthModal(), 500);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setShowUnconfirmedResend(false);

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
        const formatted = formatAuthError(result.error, t.auth);
        if (formatted.isUnconfirmed) {
          setShowUnconfirmedResend(true);
        }
        setFeedback({ type: "error", text: formatted.text });
      } else {
        saveRememberedEmail(email, rememberEmail);
        if (result.data) {
          setAuthUser(result.data);
          if (result.data.favoriteTeamId) {
            setFavoriteTeamFlair(result.data.favoriteTeamId);
          }
        }
        setFeedback({ type: "success", text: t.auth.loginSuccess });
        setPassword("");
        router.refresh();
        window.setTimeout(() => closeAuthModal(), 450);
      }
      return;
    }

    if (authModalMode === "signup") {
      const validation = validateSignupInput({
        email,
        nickname,
        password,
        confirmPassword,
        favoriteTeamId: favoriteTeamId || null,
        acceptTerms,
      });

      if (!validation.valid) {
        const message = validation.errors.email
          ? t.auth.invalidEmail
          : validation.errors.nickname
            ? t.auth.invalidNickname
            : validation.errors.password
              ? t.auth.invalidPassword
              : validation.errors.confirmPassword
                ? t.auth.passwordMismatch
                : t.auth.termsRequired;
        setFeedback({ type: "error", text: message });
        return;
      }

      // Ensure nickname availability is checked before signup
      if (nicknameStatus === "taken") {
        setFeedback({ type: "error", text: t.auth.nicknameTaken });
        return;
      }

      setIsSubmitting(true);
      const leakCheck = await checkLeakedPassword(password);
      if (leakCheck.leaked) {
        setIsSubmitting(false);
        setFeedback({ type: "error", text: t.auth.passwordLeaked });
        return;
      }

      if (nicknameStatus !== "available") {
        const nickCheck = await checkNicknameAvailable(nickname);
        if (nickCheck.data && !nickCheck.data.available) {
          setNicknameStatus("taken");
          setIsSubmitting(false);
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
      setIsSubmitting(false);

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
        setPendingVerifyEmail(email.trim());
        setResendCooldown(60);
      } else {
        setFeedback({ type: "success", text: t.auth.signupSuccess });
        router.refresh();
        window.setTimeout(() => closeAuthModal(), 600);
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
        className={cn(
          "w-full overflow-hidden rounded-t-3xl border border-f1-border bg-f1-surface shadow-2xl sm:rounded-tr-3xl sm:rounded-b-xl sm:rounded-tl-md",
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
              onClick={closeAuthModal}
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

        {/* EMAIL VERIFICATION STEP (In-Modal 6-Digit OTP + Cross-Tab Auto Sync) */}
        {pendingVerifyEmail ? (
          <div className="space-y-4 px-5 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-center sm:pb-6">
            <div>
              <p className="font-mono text-sm font-bold text-f1-text">
                {pendingVerifyEmail}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-f1-text-secondary">
                {t.auth.verifyHint}
              </p>
            </div>

            <form onSubmit={handleVerifyOtp} className="space-y-2.5 text-left">
              <label
                htmlFor="modal-auth-otp"
                className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
              >
                {t.auth.otpLabel}
              </label>
              <input
                id="modal-auth-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder={t.auth.otpPlaceholder}
                className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-center font-mono text-base font-bold tracking-[0.28em] text-f1-text placeholder:tracking-normal placeholder:font-sans placeholder:text-xs placeholder:font-normal placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
              />
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                className="w-full uppercase"
              >
                {t.auth.verifyCodeButton}
              </Button>
            </form>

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
                disabled={isSubmitting || resendCooldown > 0}
                onClick={() => void handleResend(pendingVerifyEmail)}
                className="cursor-pointer font-semibold text-f1-text-secondary hover:text-f1-red disabled:cursor-not-allowed disabled:opacity-50"
              >
                {resendCooldown > 0
                  ? `${t.auth.resendCooldown} (${resendCooldown}s)`
                  : t.auth.resendEmail}
              </button>
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="cursor-pointer font-bold text-f1-red hover:underline"
              >
                {t.auth.backToLogin}
              </button>
            </div>
          </div>
        ) : (
          /* LOGIN / SIGNUP / FORGOT FORM */
          <form
            onSubmit={handleSubmit}
            className="space-y-3 px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-5"
          >
            {/* Email */}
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
                className="mt-1 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
              />
            </div>

            {/* Nickname + Availability Check (Signup only) */}
            {authModalMode === "signup" ? (
              <div>
                <label
                  htmlFor="modal-auth-nickname"
                  className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
                >
                  {t.auth.nicknameLabel}
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    id="modal-auth-nickname"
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
            ) : null}

            {/* Password & Confirm Password (2-column compact row in Signup mode) */}
            {authModalMode !== "forgot" ? (
              <div
                className={cn(
                  authModalMode === "signup"
                    ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
                    : "block"
                )}
              >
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
                  <div className="relative mt-1">
                    <input
                      id="modal-auth-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        authModalMode === "login"
                          ? "current-password"
                          : "new-password"
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.auth.passwordPlaceholder}
                      className="w-full rounded-md border border-f1-border bg-f1-bg-alt py-2 pr-9 pl-3 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? t.auth.hidePassword : t.auth.showPassword
                      }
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

                  {authModalMode === "signup" && password.length > 0 ? (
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

                {authModalMode === "signup" ? (
                  <div>
                    <label
                      htmlFor="modal-auth-confirm"
                      className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
                    >
                      {t.auth.confirmPasswordLabel}
                    </label>
                    <input
                      id="modal-auth-confirm"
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
                ) : null}
              </div>
            ) : null}

            {/* Remember Email (Login only) */}
            {authModalMode === "login" ? (
              <label className="flex cursor-pointer items-center gap-2 text-xs text-f1-text-secondary">
                <input
                  type="checkbox"
                  checked={rememberEmail}
                  onChange={(e) => setRememberEmail(e.target.checked)}
                  className="h-4 w-4 accent-[#E10600]"
                />
                <span>{t.auth.rememberEmail}</span>
              </label>
            ) : null}

            {/* Favorite Team + Avatar URL (compact 2-column row, no scroll) + Terms */}
            {authModalMode === "signup" ? (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="modal-auth-team"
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
                        id="modal-auth-team"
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

                <label className="flex cursor-pointer items-center gap-2 text-xs text-f1-text-secondary">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="h-4 w-4 accent-[#E10600]"
                  />
                  <span>{t.auth.termsAgree}</span>
                </label>
              </>
            ) : null}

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
                {showUnconfirmedResend && email.trim() ? (
                  <button
                    type="button"
                    disabled={resendCooldown > 0}
                    onClick={() => void handleResend(email)}
                    className="mt-1.5 cursor-pointer font-bold underline disabled:opacity-50"
                  >
                    {resendCooldown > 0
                      ? `${t.auth.resendCooldown} (${resendCooldown}s)`
                      : t.auth.resendEmail}
                  </button>
                ) : null}
              </div>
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

            {authModalMode !== "forgot" ? (
              <SocialLoginButtons
                disabled={isSubmitting}
                onError={(msg) => setFeedback({ type: "error", text: msg })}
              />
            ) : null}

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
        )}
      </div>
    </div>
  );
}
