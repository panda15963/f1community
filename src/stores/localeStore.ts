"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  DEFAULT_LOCALE,
  messages,
  type Locale,
  type Messages,
} from "@/lib/i18n/messages";

const STORAGE_KEY = "f1-locale";

let currentLocale: Locale = DEFAULT_LOCALE;
let initialized = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function readStoredLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "en" || raw === "ko") {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_LOCALE;
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  currentLocale = readStoredLocale();
  document.documentElement.lang = currentLocale;
}

function subscribe(listener: () => void) {
  ensureInitialized();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): Locale {
  ensureInitialized();
  return currentLocale;
}

function getServerSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

export function setLocale(locale: Locale) {
  ensureInitialized();
  if (currentLocale === locale) return;
  currentLocale = locale;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = locale;
  }
  emit();
}

export function useI18n(): {
  locale: Locale;
  t: Messages;
  setLocale: (locale: Locale) => void;
  dateLocale: string;
} {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    locale,
    t: messages[locale],
    setLocale,
    dateLocale: locale === "ko" ? "ko-KR" : "en-US",
  };
}

export function LocaleSyncEffect() {
  const { locale } = useI18n();
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}
