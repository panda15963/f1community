"use client";

import { useEffect, useSyncExternalStore } from "react";

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "f1-theme";

interface ThemeSnapshot {
  preference: ThemePreference;
  resolved: ResolvedTheme;
}

const SERVER_SNAPSHOT: ThemeSnapshot = {
  preference: "system",
  resolved: "dark",
};

let currentSnapshot: ThemeSnapshot = SERVER_SNAPSHOT;
let initialized = false;
const listeners = new Set<() => void>();

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference === "system" ? getSystemTheme() : preference;
}

function applyThemeToDom(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.dataset.theme = resolved;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function readStoredPreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") {
      return raw;
    }
  } catch {
    // Ignore storage errors in private browsing
  }
  return "system";
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const preference = readStoredPreference();
  const resolved = resolveTheme(preference);
  currentSnapshot = { preference, resolved };
  applyThemeToDom(resolved);

  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", () => {
    if (currentSnapshot.preference !== "system") return;
    const nextResolved = getSystemTheme();
    if (nextResolved !== currentSnapshot.resolved) {
      currentSnapshot = { preference: "system", resolved: nextResolved };
      applyThemeToDom(nextResolved);
      emit();
    }
  });
}

function subscribe(listener: () => void) {
  ensureInitialized();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): ThemeSnapshot {
  ensureInitialized();
  return currentSnapshot;
}

function getServerSnapshot(): ThemeSnapshot {
  return SERVER_SNAPSHOT;
}

export function setThemePreference(preference: ThemePreference) {
  ensureInitialized();
  const resolved = resolveTheme(preference);
  currentSnapshot = { preference, resolved };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Ignore storage errors
    }
  }
  applyThemeToDom(resolved);
  emit();
}

export function useTheme() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  return {
    theme: snapshot.preference,
    resolvedTheme: snapshot.resolved,
    setTheme: setThemePreference,
  };
}

export function ThemeSyncEffect() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    applyThemeToDom(resolvedTheme);
  }, [resolvedTheme]);
  return null;
}

/**
 * Inline script executed before hydration to prevent light/dark FOUC.
 * Follows OS prefers-color-scheme when preference is "system" (default).
 */
export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('${STORAGE_KEY}');var p=(s==='light'||s==='dark'||s==='system')?s:'system';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.dataset.theme=d?'dark':'light';}catch(e){}})();`;
