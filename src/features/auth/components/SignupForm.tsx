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
import {
  evaluatePasswordStrength,
  validateSignupInput,
} from "../schemas/authSchema";
import {
  checkNicknameAvailable,
  resendVerificationEmail,
  signUpWithEmail,
} from "../services/authService";
import { uploadAvatarFile } from "../services/avatarService";
import { checkLeakedPassword } from "../services/passwordLeakCheck";
import { formatAuthError } from "../utils/formatAuthError";
import { SocialLoginButtons } from "./SocialLoginButtons";

type NicknameStatus = "idle" | "checking" | "available" | "taken";

export function SignupForm() {
  const router = useRouter();
  const { t } = useI18n();

  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [nicknameStatus, setNicknameStatus] = useState<NicknameStatus>("idle");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [favoriteTeamId, setFavoriteTeamId] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(
    null
  );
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

  const strength = evaluatePasswordStrength(password);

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

    if (result.data?.needsEmailVerification) {
      setPendingVerifyEmail(email.trim());
      setResendCooldown(60);
    } else {
      setFeedback({ type: "success", text: t.auth.signupSuccess });
      router.push(ROUTES.home);
      router.refresh();
    }
  };

  if (pendingVerifyEmail) {
    return (
      <div className="space-y-4 text-center">
        <h2 className="font-display text-xl font-black text-f1-text">
          {t.auth.verifyTitle}
        </h2>
        <p className="font-mono text-sm font-bold text-f1-red">
          {pendingVerifyEmail}
        </p>
        <p className="text-xs leading-relaxed text-f1-text-secondary">
          {t.auth.verifyHint}
        </p>

        {feedback ? (
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {feedback.text}
          </p>
        ) : null}

        <Button
          variant="secondary"
          disabled={resendCooldown > 0}
          onClick={async () => {
            const res = await resendVerificationEmail(pendingVerifyEmail);
            if (!res.error) {
              setFeedback({ type: "success", text: t.auth.resendSent });
              setResendCooldown(60);
            }
          }}
          className="w-full uppercase"
        >
          {resendCooldown > 0
            ? `${t.auth.resendCooldown} (${resendCooldown}s)`
            : t.auth.resendEmail}
        </Button>

        <Link
          href={ROUTES.login}
          className="block font-display text-xs font-bold text-f1-red uppercase hover:underline"
        >
          {t.auth.backToLogin}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h1 className="font-display text-xl font-black text-f1-text">
          {t.auth.signupTab}
        </h1>
        <p className="mt-1 text-xs text-f1-text-secondary">
          {t.auth.signupSubtitle}
        </p>
      </div>

      <div>
        <label
          htmlFor="signup-email"
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.emailLabel}
        </label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.auth.emailPlaceholder}
          className="mt-1.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="signup-nickname"
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.nicknameLabel}
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="signup-nickname"
            type="text"
            autoComplete="nickname"
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value);
              setNicknameStatus("idle");
            }}
            placeholder={t.auth.nicknamePlaceholder}
            className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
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
          <p className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            ✓ {t.auth.nicknameAvailable}
          </p>
        ) : nicknameStatus === "taken" ? (
          <p className="mt-1 text-xs font-semibold text-f1-red">
            ✕ {t.auth.nicknameTaken}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="signup-password"
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.passwordLabel}
        </label>
        <input
          id="signup-password"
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
          htmlFor="signup-confirm"
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.confirmPasswordLabel}
        </label>
        <input
          id="signup-confirm"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder={t.auth.confirmPasswordPlaceholder}
          className="mt-1.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
      </div>

      <div>
        <span className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase">
          {t.auth.avatarUrlLabel}
        </span>
        <div className="mt-1.5 flex items-center gap-2.5">
          <Image
            src={avatarUrl || DEFAULT_AVATAR_URL}
            alt="Avatar preview"
            width={40}
            height={40}
            unoptimized
            className="h-10 w-10 shrink-0 rounded-md border border-f1-border bg-f1-carbon object-cover"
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
            className="uppercase"
          >
            {avatarUploading
              ? t.auth.avatarUploading
              : t.auth.avatarUploadButton}
          </Button>
          {avatarUrl ? (
            <button
              type="button"
              onClick={() => setAvatarUrl("")}
              className="cursor-pointer rounded border border-f1-border px-2.5 py-1.5 text-xs font-semibold text-f1-text-muted hover:border-f1-red hover:text-f1-red"
            >
              {t.auth.avatarReset}
            </button>
          ) : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="signup-team"
          className="block font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase"
        >
          {t.auth.favoriteTeamLabel}
        </label>
        <select
          id="signup-team"
          value={favoriteTeamId}
          onChange={(e) => setFavoriteTeamId(e.target.value)}
          className="mt-1.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2.5 text-sm text-f1-text focus:border-f1-red focus:outline-none"
        >
          <option value="">{t.auth.favoriteTeamOptional}</option>
          {SEED_TEAMS.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name} ({team.powerUnit})
            </option>
          ))}
        </select>
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 text-xs text-f1-text-secondary">
        <input
          type="checkbox"
          checked={acceptTerms}
          onChange={(e) => setAcceptTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#E10600]"
        />
        <span>{t.auth.termsAgree}</span>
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

      <Button type="submit" disabled={submitting} className="w-full uppercase">
        {t.auth.submitSignup}
      </Button>

      <SocialLoginButtons
        disabled={submitting}
        nextPath={ROUTES.home}
        onError={(msg) => setFeedback({ type: "error", text: msg })}
      />

      <p className="text-center text-xs text-f1-text-secondary">
        {t.auth.hasAccount}{" "}
        <Link
          href={ROUTES.login}
          className="font-bold text-f1-red hover:underline"
        >
          {t.auth.loginTab}
        </Link>
      </p>
    </form>
  );
}
