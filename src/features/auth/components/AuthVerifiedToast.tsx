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

export function AuthVerifiedToast() {
  const router = useRouter();
  const { t } = useI18n();
  const { closeAuthModal } = useUiStore();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let hideTimer: number | null = null;

    const triggerVerified = () => {
      void getCurrentAuthUser().then((user) => {
        if (user) {
          setAuthUser(user);
        }
        closeAuthModal();
        router.refresh();
      });

      setVisible(true);
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setVisible(false), 5000);
    };

    // 1. Query-string fallback (?auth=verified)
    const url = new URL(window.location.href);
    if (url.searchParams.get("auth") === "verified") {
      url.searchParams.delete("auth");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      queueMicrotask(triggerVerified);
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

  if (!visible) return null;

  return (
    <div className="fixed top-20 right-4 left-4 z-50 mx-auto max-w-md sm:left-auto sm:right-6">
      <div className="flex items-center justify-between gap-3 rounded-tr-xl rounded-b-lg rounded-tl-sm border border-emerald-500/40 bg-f1-carbon px-4 py-3 text-xs font-semibold text-white shadow-2xl">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
          <span>{t.auth.verifiedBanner}</span>
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label={t.auth.closeModal}
          className="cursor-pointer text-zinc-400 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
