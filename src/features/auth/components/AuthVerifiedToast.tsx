"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { setAuthUser } from "../hooks/useAuth";
import { getCurrentAuthUser } from "../services/authService";
import {
  AUTH_BROADCAST_CHANNEL,
  AUTH_VERIFIED_STORAGE_KEY,
} from "../utils/formatAuthError";

type ToastKind = "verified" | "linked";

const LINKED_NOTICE_PREFIX = "f1-linked-notice-seen:";

export function AuthVerifiedToast() {
  const router = useRouter();
  const { t } = useI18n();
  const { closeAuthModal } = useUiStore();
  const [toastKind, setToastKind] = useState<ToastKind | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let hideTimer: number | null = null;

    const showToast = (kind: ToastKind, durationMs = 5000) => {
      setToastKind(kind);
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setToastKind(null), durationMs);
    };

    const triggerVerified = () => {
      void getCurrentAuthUser().then((user) => {
        if (user) {
          setAuthUser(user);
        }
        closeAuthModal();
        router.refresh();
      });

      showToast("verified", 5000);
    };

    const triggerLinkedOnce = () => {
      void getCurrentAuthUser().then((user) => {
        if (!user) return;
        setAuthUser(user);
        closeAuthModal();
        router.refresh();

        const providerSig = [...(user.providers ?? [])].sort().join(",");
        const seenKey = `${LINKED_NOTICE_PREFIX}${user.id}:${providerSig}`;
        try {
          if (window.localStorage.getItem(seenKey)) return;
          window.localStorage.setItem(seenKey, "1");
        } catch {
          // Proceed even if localStorage is unavailable
        }
        showToast("linked", 5500);
      });
    };

    // 1. Query-string triggers (?auth=verified | ?auth=linked)
    const url = new URL(window.location.href);
    const authParam = url.searchParams.get("auth");
    if (authParam === "verified" || authParam === "linked") {
      url.searchParams.delete("auth");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      queueMicrotask(
        authParam === "verified" ? triggerVerified : triggerLinkedOnce
      );
    }

    // 2. BroadcastChannel listener from /auth/verified tab
    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
        channel.onmessage = (event) => {
          if (event.data?.type === "verified") {
            triggerVerified();
          }
        };
      }
    } catch {
      // Ignore if BroadcastChannel is unavailable
    }

    // 3. localStorage storage event fallback across tabs
    const handleStorage = (event: StorageEvent) => {
      if (event.key === AUTH_VERIFIED_STORAGE_KEY && event.newValue) {
        triggerVerified();
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      if (hideTimer) window.clearTimeout(hideTimer);
      channel?.close();
      window.removeEventListener("storage", handleStorage);
    };
  }, [closeAuthModal, router]);

  if (!toastKind) return null;

  return (
    <div
      role="status"
      className="fixed top-20 right-4 left-4 z-50 mx-auto max-w-md sm:left-auto sm:right-6"
    >
      <div className="flex items-center justify-between gap-3 rounded-tr-xl rounded-b-lg rounded-tl-sm border border-emerald-500/40 bg-f1-surface px-4 py-3 text-xs font-semibold text-f1-text shadow-xl transition-colors dark:bg-f1-carbon dark:text-white dark:shadow-2xl">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          <span>
            {toastKind === "linked"
              ? t.auth.accountLinkedBanner
              : t.auth.verifiedBanner}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setToastKind(null)}
          aria-label={t.auth.closeModal}
          className="cursor-pointer text-f1-text-muted hover:text-f1-text dark:text-zinc-400 dark:hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
