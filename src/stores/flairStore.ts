"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "f1-favorite-team-id";

let currentTeamId: string | null = null;
let initialized = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    currentTeamId = window.localStorage.getItem(STORAGE_KEY) || null;
  } catch {
    currentTeamId = null;
  }
}

function subscribe(listener: () => void) {
  ensureInitialized();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): string | null {
  ensureInitialized();
  return currentTeamId;
}

function getServerSnapshot(): string | null {
  return null;
}

export function setFavoriteTeamFlair(teamId: string | null) {
  ensureInitialized();
  currentTeamId = teamId;
  if (typeof window !== "undefined") {
    try {
      if (teamId) {
        window.localStorage.setItem(STORAGE_KEY, teamId);
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }
  emit();
}

export function useTeamFlair() {
  const favoriteTeamId = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  return {
    favoriteTeamId,
    setFavoriteTeamId: setFavoriteTeamFlair,
  };
}
