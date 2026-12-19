"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  DEFAULT_LOCALE,
  messages,
  type Locale,
  type Messages,
} from "@/lib/i18n/messages";

const STORAGE_KEY = "f1-locale";
const COUNTRY_COOKIE_NAME = "f1-country";

interface LocaleSnapshot {
  locale: Locale;
  countryCode: string;
  isKoreaRegion: boolean;
}

const SERVER_SNAPSHOT: LocaleSnapshot = {
  locale: DEFAULT_LOCALE,
  countryCode: "US",
  isKoreaRegion: false,
};

let currentSnapshot: LocaleSnapshot = SERVER_SNAPSHOT;
let initialized = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function readCountryFromCookie(): string | null {
  if (typeof document === "undefined") return null;
  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|;\\s*)${COUNTRY_COOKIE_NAME}=([^;]+)`)
    );
    const val = match?.[1]?.trim().toUpperCase();
    return val && /^[A-Z]{2}$/.test(val) ? val : null;
  } catch {
    return null;
  }
}

function detectClientCountry(): string {
  const fromCookie = readCountryFromCookie();
  if (fromCookie) return fromCookie;

  if (typeof window !== "undefined") {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz === "Asia/Seoul") return "KR";
    } catch {
      // Ignore Intl errors
    }
    if (navigator.language?.toLowerCase().startsWith("ko")) {
      return "KR";
    }
  }

  return "US";
}

function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "en" || raw === "ko") {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const countryCode = detectClientCountry();
  const isKoreaRegion = countryCode === "KR";
  const stored = readStoredLocale();

  // Outside Korea: strictly English only. Inside Korea: support both Korean and English (defaulting to ko on first visit).
  const resolvedLocale: Locale = isKoreaRegion ? (stored ?? "ko") : "en";

  currentSnapshot = {
    locale: resolvedLocale,
    countryCode,
    isKoreaRegion,
  };
  document.documentElement.lang = resolvedLocale;
}

function subscribe(listener: () => void) {
  ensureInitialized();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): LocaleSnapshot {
  ensureInitialized();
  return currentSnapshot;
}

function getServerSnapshot(): LocaleSnapshot {
  return SERVER_SNAPSHOT;
}

export function setLocale(locale: Locale) {
  ensureInitialized();
  // Outside Korea, keep English locked
  const nextLocale: Locale = currentSnapshot.isKoreaRegion ? locale : "en";
  if (currentSnapshot.locale === nextLocale) return;

  currentSnapshot = {
    ...currentSnapshot,
    locale: nextLocale,
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = nextLocale;
  }
  emit();
}

export function useI18n(): {
  locale: Locale;
  countryCode: string;
  isKoreaRegion: boolean;
  t: Messages;
  setLocale: (locale: Locale) => void;
  dateLocale: string;
} {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  return {
    locale: snapshot.locale,
    countryCode: snapshot.countryCode,
    isKoreaRegion: snapshot.isKoreaRegion,
    t: messages[snapshot.locale],
    setLocale,
    dateLocale: snapshot.locale === "ko" ? "ko-KR" : "en-US",
  };
}

export function LocaleSyncEffect() {
  const { locale } = useI18n();
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}
