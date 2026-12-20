"use client";

import { useSyncExternalStore } from "react";
import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { setFavoriteTeamFlair } from "@/stores/flairStore";
import {
  fetchEnrichedAuthUser,
  signOut as signOutService,
} from "../services/authService";
import type { AuthUser } from "../types/auth";

interface AuthSnapshot {
  user: AuthUser | null;
  isLoading: boolean;
}

const SERVER_SNAPSHOT: AuthSnapshot = {
  user: null,
  isLoading: false,
};

let snapshot: AuthSnapshot = {
  user: null,
  isLoading: hasSupabaseEnv(),
};
let initialized = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setAuthSnapshot(next: AuthSnapshot) {
  snapshot = next;
  if (next.user?.favoriteTeamId) {
    setFavoriteTeamFlair(next.user.favoriteTeamId);
  }
  emit();
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  if (!hasSupabaseEnv()) {
    snapshot = { user: null, isLoading: false };
    return;
  }

  const supabase = createSupabaseBrowserClient();

  supabase.auth
    .getUser()
    .then(async ({ data }) => {
      if (data.user) {
        const enriched = await fetchEnrichedAuthUser(data.user);
        setAuthSnapshot({ user: enriched, isLoading: false });
      } else {
        setAuthSnapshot({ user: null, isLoading: false });
      }
    })
    .catch(() => {
      setAuthSnapshot({ user: null, isLoading: false });
    });

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN") {
      touchSessionActivity();
    } else if (event === "SIGNED_OUT") {
      clearSessionActivity();
      setFavoriteTeamFlair(null);
    }

    if (session?.user) {
      void fetchEnrichedAuthUser(session.user).then((enriched) => {
        setAuthSnapshot({ user: enriched, isLoading: false });
      });
    } else {
      setAuthSnapshot({ user: null, isLoading: false });
    }
  });
}

function subscribe(listener: () => void) {
  ensureInitialized();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): AuthSnapshot {
  ensureInitialized();
  return snapshot;
}

function getServerSnapshot(): AuthSnapshot {
  return SERVER_SNAPSHOT;
}

export const SESSION_ACTIVITY_STORAGE_KEY = "f1community.lastActivityAt";

export function touchSessionActivity(timestamp = Date.now()) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SESSION_ACTIVITY_STORAGE_KEY,
      String(timestamp)
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearSessionActivity() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_ACTIVITY_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function readSessionActivity(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_ACTIVITY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function setAuthUser(user: AuthUser | null) {
  ensureInitialized();
  if (user) {
    touchSessionActivity();
  } else {
    clearSessionActivity();
  }
  setAuthSnapshot({ user, isLoading: false });
}

export async function signOutAuth() {
  const result = await signOutService();
  if (!result.error) {
    clearSessionActivity();
    setFavoriteTeamFlair(null);
    setAuthSnapshot({ user: null, isLoading: false });
    if (typeof window !== "undefined") {
      void fetch("/api/spotify/session", { method: "DELETE" }).catch(() => {
        // Ignore Spotify disconnect errors during sign-out
      });
    }
  }
  return result;
}

export function useAuth() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return {
    user: state.user,
    isAuthenticated: Boolean(state.user),
    isLoading: state.isLoading,
    setUser: setAuthUser,
    signOut: signOutAuth,
  };
}
