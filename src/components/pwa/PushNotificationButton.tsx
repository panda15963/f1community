"use client";

import { useState } from "react";
import { usePwa } from "@/lib/pwa/pwaClient";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

export function PushNotificationButton() {
  const { t } = useI18n();
  const { pushPermission, isPushSubscribed, enablePush } = usePwa();
  const [busy, setBusy] = useState(false);

  if (pushPermission === "unsupported") return null;

  const isDenied = pushPermission === "denied";

  const handleClick = async () => {
    if (busy || isDenied) return;
    setBusy(true);
    await enablePush(t.pwa.pushWelcomeTitle, t.pwa.pushWelcomeBody);
    setBusy(false);
  };

  const label = isDenied
    ? t.pwa.pushDenied
    : isPushSubscribed
      ? t.pwa.pushEnabled
      : t.pwa.pushEnable;

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={busy || isDenied}
      title={label}
      aria-label={label}
      className={cn(
        "relative inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-surface transition-colors disabled:cursor-not-allowed disabled:opacity-50 dark:border-f1-carbon-border dark:bg-f1-carbon",
        isPushSubscribed
          ? "text-f1-text hover:border-f1-red dark:text-white"
          : "text-f1-text-muted hover:text-f1-text dark:text-zinc-400 dark:hover:text-white"
      )}
    >
      <svg
        className="h-3.5 w-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {isPushSubscribed ? (
        <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-f1-red" />
      ) : null}
    </button>
  );
}
