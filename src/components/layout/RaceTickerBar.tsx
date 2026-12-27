"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LanguageToggle } from "@/components/common/LanguageToggle";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { PwaInstallButton } from "@/components/pwa/PwaInstallButton";
import { PushNotificationButton } from "@/components/pwa/PushNotificationButton";
import {
  CURRENT_F1_SEASON,
  NEXT_F1_SEASON,
  NEXT_SEASON_OPENER,
} from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";

const TARGET_TIMESTAMP_MS = new Date(NEXT_SEASON_OPENER.lightsOutIso).getTime();

function computeSecondsUntilOpener(): number {
  return Math.max(0, Math.floor((TARGET_TIMESTAMP_MS - Date.now()) / 1000));
}

export function RaceTickerBar() {
  const { t } = useI18n();
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => setSecondsLeft(computeSecondsUntilOpener());
    const initTimer = window.setTimeout(sync, 0);
    const interval = window.setInterval(sync, 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  const days = secondsLeft !== null ? Math.floor(secondsLeft / 86400) : null;
  const hours =
    secondsLeft !== null ? Math.floor((secondsLeft % 86400) / 3600) : null;
  const minutes =
    secondsLeft !== null ? Math.floor((secondsLeft % 3600) / 60) : null;
  const seconds = secondsLeft !== null ? secondsLeft % 60 : null;
  const pad = (n: number | null) =>
    n === null ? "--" : String(n).padStart(2, "0");

  return (
    <div className="border-b border-f1-border bg-f1-bg-alt pt-[var(--f1-safe-top)] text-f1-text-secondary transition-colors dark:border-f1-carbon-border dark:bg-f1-carbon-deep dark:text-zinc-200">
      <div className="flex w-full items-center justify-between gap-2 px-3 py-1.5 text-xs sm:gap-3 sm:px-6 lg:px-10">
        <Link
          href={`${ROUTES.races}/${NEXT_SEASON_OPENER.id}`}
          className="flex min-w-0 items-center gap-2 truncate transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          <span className="inline-flex shrink-0 items-center gap-1.5 font-display font-bold tracking-wider whitespace-nowrap text-f1-red uppercase">
            <span className="f1-live-dot h-2 w-2 rounded-full bg-f1-red" />
            {t.ticker.nextGp} · {t.ticker.roundShort}
            {NEXT_SEASON_OPENER.round}
          </span>
          <span className="truncate font-display font-bold tracking-wide whitespace-nowrap text-f1-text uppercase dark:text-white">
            {NEXT_SEASON_OPENER.name}
          </span>
          <span className="hidden shrink-0 font-mono text-[11px] whitespace-nowrap tabular-nums text-f1-text-muted md:inline dark:text-zinc-400">
            {t.ticker.lightsOut}{" "}
            <span className="rounded border border-f1-border bg-f1-surface px-1.5 py-0.5 font-semibold text-f1-text dark:border-transparent dark:bg-f1-carbon dark:text-zinc-100">
              {pad(days)}D : {pad(hours)}H : {pad(minutes)}M : {pad(seconds)}S
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span className="hidden font-mono text-[11px] font-semibold tracking-wider whitespace-nowrap text-f1-text-muted xl:inline dark:text-zinc-400">
            {CURRENT_F1_SEASON} {t.ticker.season} &rarr; {NEXT_F1_SEASON}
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
