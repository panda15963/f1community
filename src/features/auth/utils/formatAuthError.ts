import type { Messages } from "@/lib/i18n/messages";

const REMEMBERED_EMAIL_KEY = "f1-remembered-email";
export const REMEMBERED_EMAIL_TTL_DAYS = 30;
const REMEMBERED_EMAIL_TTL_MS = REMEMBERED_EMAIL_TTL_DAYS * 24 * 60 * 60 * 1000;
export const AUTH_BROADCAST_CHANNEL = "f1-auth-channel";
export const AUTH_VERIFIED_STORAGE_KEY = "f1-auth-verified-at";

interface RememberedEmailPayload {
  email: string;
  expiresAt: number;
}

export function formatAuthError(
  rawError: string,
  authMessages: Messages["auth"]
): { text: string; isUnconfirmed: boolean; isAlreadyRegistered: boolean } {
  const lower = rawError.toLowerCase();

  if (lower.includes("wallet_not_found:ethereum")) {
    return {
      text: authMessages.errorWalletNotFoundEth,
      isUnconfirmed: false,
      isAlreadyRegistered: false,
    };
  }
  if (lower.includes("wallet_not_found:solana")) {
    return {
      text: authMessages.errorWalletNotFoundSol,
      isUnconfirmed: false,
      isAlreadyRegistered: false,
    };
  }
  if (lower.includes("wallet_rejected")) {
    return {
      text: authMessages.errorWalletRejected,
      isUnconfirmed: false,
      isAlreadyRegistered: false,
    };
  }
  if (lower.includes("wallet_provider_disabled")) {
    return {
      text: authMessages.errorWalletDisabled,
      isUnconfirmed: false,
      isAlreadyRegistered: false,
    };
  }
  if (lower.includes("email not confirmed")) {
    return {
      text: authMessages.errorEmailNotConfirmed,
      isUnconfirmed: true,
      isAlreadyRegistered: false,
    };
  }
  if (
    lower.includes("already_registered") ||
    lower.includes("user already registered") ||
    lower.includes("already been registered")
  ) {
    return {
      text: authMessages.errorAlreadyRegistered,
      isUnconfirmed: false,
      isAlreadyRegistered: true,
    };
  }
  if (lower.includes("invalid login credentials")) {
    return {
      text: authMessages.errorInvalidCredentials,
      isUnconfirmed: false,
      isAlreadyRegistered: false,
    };
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return {
      text: authMessages.errorRateLimit,
      isUnconfirmed: false,
      isAlreadyRegistered: false,
    };
  }

  return {
    text: rawError,
    isUnconfirmed: false,
    isAlreadyRegistered: false,
  };
}

export function getRememberedEmail(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = window.localStorage.getItem(REMEMBERED_EMAIL_KEY);
    if (!raw) return "";

    try {
      const parsed = JSON.parse(raw) as Partial<RememberedEmailPayload> | null;
      if (
        parsed &&
        typeof parsed === "object" &&
        typeof parsed.email === "string" &&
        typeof parsed.expiresAt === "number"
      ) {
        const trimmed = parsed.email.trim();
        if (!trimmed || Date.now() > parsed.expiresAt) {
          window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
          return "";
        }
        return trimmed;
      }
      window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      return "";
    } catch {
      // Legacy plain-string migration: assign a 30-day TTL going forward
      const legacyEmail = raw.trim();
      if (legacyEmail) {
        saveRememberedEmail(legacyEmail, true);
        return legacyEmail;
      }
      window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      return "";
    }
  } catch {
    return "";
  }
}

export function saveRememberedEmail(email: string, remember: boolean) {
  if (typeof window === "undefined") return;
  try {
    const trimmed = email.trim();
    if (remember && trimmed) {
      const payload: RememberedEmailPayload = {
        email: trimmed,
        expiresAt: Date.now() + REMEMBERED_EMAIL_TTL_MS,
      };
      window.localStorage.setItem(
        REMEMBERED_EMAIL_KEY,
        JSON.stringify(payload)
      );
    } else {
      window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
