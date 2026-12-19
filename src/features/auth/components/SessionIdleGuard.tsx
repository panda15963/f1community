"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import {
  clearSessionActivity,
  readSessionActivity,
  SESSION_ACTIVITY_STORAGE_KEY,
  signOutAuth,
  touchSessionActivity,
  useAuth,
} from "../hooks/useAuth";

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const WARNING_WINDOW_MS = 60 * 1000; // Show warning 1 minute before logout
const ACTIVITY_THROTTLE_MS = 5 * 1000; // Write localStorage at most every 5s
const AUTO_LOGOUT_BROADCAST_KEY = "f1community.autoLogoutAt";

export function SessionIdleGuard() {
  const router = useRouter();
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();
  const { openAuthModal } = useUiStore();

  const [warningSecondsLeft, setWarningSecondsLeft] = useState<number | null>(
    null
  );
  const [expiredNotice, setExpiredNotice] = useState(false);

  const warningOpenRef = useRef(false);
  const signingOutRef = useRef(false);
  const lastRecordedRef = useRef(0);

  const performAutoLogout = useCallback(async () => {
    if (signingOutRef.current) return;
    signingOutRef.current = true;
    warningOpenRef.current = false;
    setWarningSecondsLeft(null);

    try {
      await signOutAuth();
      clearSessionActivity();
      window.localStorage.setItem(
        AUTO_LOGOUT_BROADCAST_KEY,
        String(Date.now())
      );
    } catch {
      // Ignore storage errors
    } finally {
      signingOutRef.current = false;
      setExpiredNotice(true);
      router.refresh();
    }
  }, [router]);

  const handleExtendSession = useCallback(async () => {
    const now = Date.now();
    lastRecordedRef.current = now;
    touchSessionActivity(now);
    warningOpenRef.current = false;
    setWarningSecondsLeft(null);

    if (hasSupabaseEnv()) {
      try {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.getUser();
      } catch {
        // Ignore refresh error
      }
    }
  }, []);

  const handleSignOutNow = useCallback(async () => {
    warningOpenRef.current = false;
    setWarningSecondsLeft(null);
    await signOutAuth();
    router.refresh();
  }, [router]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!isAuthenticated) {
      warningOpenRef.current = false;
      const clearTimer = window.setTimeout(() => {
        setWarningSecondsLeft(null);
      }, 0);
      return () => window.clearTimeout(clearTimer);
    }

    // Clear expired notice once user signs back in
    const hideExpiredTimer = window.setTimeout(() => {
      setExpiredNotice(false);
    }, 0);

    // Ensure an initial activity timestamp exists for already signed-in users
    const existing = readSessionActivity();
    if (existing === null) {
      const now = Date.now();
      lastRecordedRef.current = now;
      touchSessionActivity(now);
    } else {
      lastRecordedRef.current = existing;
    }

    const recordActivity = () => {
      // Do not silently dismiss the 1-minute warning on accidental mouse bump
      if (warningOpenRef.current || signingOutRef.current) return;
      const now = Date.now();
      if (now - lastRecordedRef.current >= ACTIVITY_THROTTLE_MS) {
        lastRecordedRef.current = now;
        touchSessionActivity(now);
      }
    };

    const evaluateIdleState = () => {
      if (signingOutRef.current) return;
      const lastActivity = readSessionActivity() ?? lastRecordedRef.current;
      const elapsed = Date.now() - lastActivity;
      const remainingMs = IDLE_TIMEOUT_MS - elapsed;

      if (remainingMs <= 0) {
        void performAutoLogout();
        return;
      }

      if (remainingMs <= WARNING_WINDOW_MS) {
        warningOpenRef.current = true;
        setWarningSecondsLeft(Math.ceil(remainingMs / 1000));
      } else if (warningOpenRef.current) {
        // Another tab recorded user activity and extended the session
        warningOpenRef.current = false;
        setWarningSecondsLeft(null);
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        evaluateIdleState();
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === SESSION_ACTIVITY_STORAGE_KEY && event.newValue) {
        const ts = Number(event.newValue);
        if (Number.isFinite(ts) && ts > lastRecordedRef.current) {
          lastRecordedRef.current = ts;
          if (warningOpenRef.current) {
            warningOpenRef.current = false;
            setWarningSecondsLeft(null);
          }
        }
      } else if (event.key === AUTO_LOGOUT_BROADCAST_KEY && event.newValue) {
        warningOpenRef.current = false;
        setWarningSecondsLeft(null);
        setExpiredNotice(true);
      }
    };

    const activityEvents: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "wheel",
      "touchstart",
      "mousemove",
    ];

    activityEvents.forEach((evt) =>
      window.addEventListener(evt, recordActivity, { passive: true })
    );
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("storage", handleStorage);

    // Check immediately on mount (handles returning after >30 min away) & every 1s
    const immediateCheck = window.setTimeout(evaluateIdleState, 0);
    const intervalId = window.setInterval(evaluateIdleState, 1000);

    return () => {
      window.clearTimeout(hideExpiredTimer);
      window.clearTimeout(immediateCheck);
      window.clearInterval(intervalId);
      activityEvents.forEach((evt) =>
        window.removeEventListener(evt, recordActivity)
      );
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("storage", handleStorage);
    };
  }, [isAuthenticated, performAutoLogout]);

  // 1-Minute Warning Dialog
  if (warningSecondsLeft !== null && isAuthenticated) {
    const formatted = `00:${String(Math.max(0, warningSecondsLeft)).padStart(2, "0")}`;
    return (
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="idle-warning-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      >
        <div className="w-full max-w-sm overflow-hidden rounded-tr-2xl rounded-b-xl rounded-tl-md border border-f1-border bg-f1-surface shadow-2xl">
          <div className="border-b-2 border-f1-red bg-f1-bg-alt px-5 py-3.5 text-f1-text transition-colors dark:bg-f1-carbon dark:text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="f1-live-dot h-2 w-2 rounded-full bg-f1-red" />
                <h2
                  id="idle-warning-title"
                  className="font-display text-sm font-black tracking-wide uppercase"
                >
                  {t.auth.idleWarningTitle}
                </h2>
              </div>
              <span className="rounded bg-f1-red px-2 py-0.5 font-mono text-xs font-black tabular-nums text-white">
                {formatted}
              </span>
            </div>
          </div>

          <div className="space-y-4 p-5">
            <p className="text-sm leading-relaxed text-f1-text-secondary">
              {t.auth.idleWarningBody}{" "}
              <span className="font-mono font-bold text-f1-red tabular-nums">
                {formatted}
              </span>
            </p>

            <div className="flex items-center gap-2.5">
              <Button
                variant="primary"
                size="sm"
                onClick={() => void handleExtendSession()}
                className="flex-1 uppercase"
              >
                {t.auth.idleExtendButton}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void handleSignOutNow()}
                className="uppercase"
              >
                {t.auth.idleSignOutNow}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Post-Logout Notice Toast
  if (expiredNotice && !isAuthenticated) {
    return (
      <div
        role="status"
        className="fixed top-20 right-4 left-4 z-50 mx-auto max-w-md sm:left-auto sm:right-6"
      >
        <div className="rounded-tr-xl rounded-b-lg rounded-tl-sm border border-f1-red/50 bg-f1-surface p-4 text-f1-text shadow-xl transition-colors dark:bg-f1-carbon dark:text-white dark:shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-display text-xs font-black tracking-wide text-f1-red uppercase">
                <span className="h-2 w-2 rounded-full bg-f1-red" />
                {t.auth.idleExpiredTitle}
              </div>
              <p className="text-xs leading-relaxed text-f1-text-secondary dark:text-zinc-300">
                {t.auth.idleExpiredBody}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExpiredNotice(false)}
              aria-label={t.auth.closeModal}
              className="cursor-pointer text-f1-text-muted hover:text-f1-text dark:text-zinc-400 dark:hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="mt-3 flex justify-end">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setExpiredNotice(false);
                openAuthModal("login");
              }}
              className="uppercase"
            >
              {t.auth.idleSignInAgain}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
