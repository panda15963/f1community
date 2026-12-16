"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { F1Logo } from "@/components/common/F1Logo";
import {
  AUTH_BROADCAST_CHANNEL,
  AUTH_VERIFIED_STORAGE_KEY,
} from "@/features/auth/utils/formatAuthError";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";

export default function AuthVerifiedPage() {
  const { t } = useI18n();

  useEffect(() => {
    try {
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
        channel.postMessage({ type: "verified" });
        channel.close();
      }
    } catch {
      // Ignore if BroadcastChannel is unavailable
    }

    try {
      window.localStorage.setItem(
        AUTH_VERIFIED_STORAGE_KEY,
        String(Date.now())
      );
    } catch {
      // Ignore storage errors
    }

    const timer = window.setTimeout(() => {
      window.close();
    }, 300);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="f1-telemetry-grid flex min-h-screen flex-col items-center justify-center bg-f1-bg px-4 py-12 text-f1-text">
      <div className="mb-6 flex items-center gap-3">
        <F1Logo variant="adaptive" className="h-6" />
        <span className="font-display text-lg font-black tracking-tight uppercase">
          {t.site.name}
        </span>
      </div>

      <Card variant="red" className="w-full max-w-md p-7 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <h1 className="font-display text-2xl font-black text-f1-text">
          {t.auth.verifiedPageTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-f1-text-secondary">
          {t.auth.verifiedPageDesc}
        </p>

        <div className="mt-6 space-y-2.5">
          <Button
            variant="primary"
            onClick={() => window.close()}
            className="w-full uppercase"
          >
            {t.auth.closeTabButton}
          </Button>
          <Link
            href={ROUTES.home}
            className="block py-1.5 font-display text-xs font-bold text-f1-text-secondary uppercase hover:text-f1-red"
          >
            {t.auth.continueHere} &rarr;
          </Link>
        </div>
      </Card>
    </div>
  );
}
