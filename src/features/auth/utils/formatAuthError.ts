import type { Messages } from "@/lib/i18n/messages";

const REMEMBERED_EMAIL_KEY = "f1-remembered-email";
export const AUTH_BROADCAST_CHANNEL = "f1-auth-channel";
export const AUTH_VERIFIED_STORAGE_KEY = "f1-auth-verified-at";

export function formatAuthError(
  rawError: string,
  authMessages: Messages["auth"]
): { text: string; isUnconfirmed: boolean } {
  const lower = rawError.toLowerCase();

  if (lower.includes("email not confirmed")) {
    return { text: authMessages.errorEmailNotConfirmed, isUnconfirmed: true };
  }
  if (lower.includes("invalid login credentials")) {
    return { text: authMessages.errorInvalidCredentials, isUnconfirmed: false };
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return { text: authMessages.errorRateLimit, isUnconfirmed: false };
  }

  return { text: rawError, isUnconfirmed: false };
}

export function getRememberedEmail(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveRememberedEmail(email: string, remember: boolean) {
  if (typeof window === "undefined") return;
  try {
    if (remember && email.trim()) {
      window.localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim());
    } else {
      window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
