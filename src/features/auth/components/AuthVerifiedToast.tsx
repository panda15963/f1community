"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/stores/localeStore";

export function AuthVerifiedToast() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("auth") !== "verified") return;

    url.searchParams.delete("auth");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);

    queueMicrotask(() => setVisible(true));
    const timer = window.setTimeout(() => setVisible(false), 5000);
    return () => window.clearTimeout(timer);
  }, []);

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
