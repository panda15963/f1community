"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LanguageToggle } from "@/components/common/LanguageToggle";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { PwaInstallButton } from "@/components/pwa/PwaInstallButton";
import { PushNotificationButton } from "@/components/pwa/PushNotificationButton";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";

export function RaceTickerBar() {
  const { t } = useI18n();
  const [secondsLeft, setSecondsLeft] = useState(
    2 * 86400 + 14 * 3600 + 28 * 60 + 42
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="border-b border-f1-carbon-border bg-f1-carbon-deep text-zinc-200">
      <div className="flex w-full items-center justify-between gap-3 px-4 py-1.5 text-xs sm:px-6 lg:px-10">
        <Link
          href={ROUTES.races}
          className="flex min-w-0 items-center gap-2.5 truncate transition-opacity hover:opacity-90"
        >
          <span className="inline-flex shrink-0 items-center gap-1.5 font-display font-bold tracking-wider text-f1-red uppercase">
            <span className="f1-live-dot h-2 w-2 rounded-full bg-f1-red" />
            {t.ticker.nextGp} · {t.ticker.roundShort}24
          </span>
          <span className="truncate font-display font-bold tracking-wide text-white">
            ABU DHABI GRAND PRIX
          </span>
          <span className="hidden font-mono text-[11px] tabular-nums text-zinc-400 md:inline">
            {t.ticker.lightsOut}{" "}
            <span className="rounded bg-f1-carbon px-1.5 py-0.5 font-semibold text-zinc-100">
              {pad(days)}D : {pad(hours)}H : {pad(minutes)}M : {pad(seconds)}S
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden font-mono text-[11px] font-semibold tracking-wider text-zinc-400 xl:inline">
            {CURRENT_F1_SEASON} {t.ticker.season}
          </span>
          <PwaInstallButton />
          <PushNotificationButton />
          <ThemeToggle />
          <LanguageToggle />
        </div>
      </div>
    </div>
  );
}
