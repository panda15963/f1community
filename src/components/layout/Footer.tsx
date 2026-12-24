"use client";

import Link from "next/link";
import { F1Logo } from "@/components/common/F1Logo";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t-2 border-f1-red bg-f1-surface pb-[calc(5.25rem+max(env(safe-area-inset-bottom),var(--safe-area-inset-bottom,0px)))] text-f1-text-secondary transition-colors md:pb-0 dark:bg-f1-carbon dark:text-zinc-300">
      <div className="flex w-full flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-10">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <F1Logo variant="adaptive" className="h-5" />
            <span className="font-display text-sm font-black tracking-wider text-f1-text uppercase dark:text-white">
              {t.site.name}
            </span>
          </div>
          <p className="text-xs text-f1-text-muted dark:text-zinc-400">
            &copy; {CURRENT_F1_SEASON} {t.site.name}. {t.site.copyright} ·{" "}
            {t.site.unofficialNotice}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 font-display text-xs font-bold tracking-wider uppercase">
          <Link href={ROUTES.community} className="text-f1-text-secondary transition-colors hover:text-f1-red dark:text-zinc-300">
            {t.nav.community}
          </Link>
          <Link href={ROUTES.races} className="text-f1-text-secondary transition-colors hover:text-f1-red dark:text-zinc-300">
            {t.nav.races}
          </Link>
          <Link href={ROUTES.standings} className="text-f1-text-secondary transition-colors hover:text-f1-red dark:text-zinc-300">
            {t.nav.standings}
          </Link>
          <Link href={ROUTES.regulations} className="text-f1-text-secondary transition-colors hover:text-f1-red dark:text-zinc-300">
            {t.nav.regulations}
          </Link>
          <Link href={ROUTES.guide} className="text-f1-text-secondary transition-colors hover:text-f1-red dark:text-zinc-300">
            {t.nav.guide}
          </Link>
          <Link href={ROUTES.history} className="text-f1-text-secondary transition-colors hover:text-f1-red dark:text-zinc-300">
            {t.nav.history}
          </Link>
          <Link href={ROUTES.drivers} className="text-f1-text-secondary transition-colors hover:text-f1-red dark:text-zinc-300">
            {t.nav.drivers}
          </Link>
          <Link href={ROUTES.teams} className="text-f1-text-secondary transition-colors hover:text-f1-red dark:text-zinc-300">
            {t.nav.teams}
          </Link>
          <Link href={ROUTES.circuits} className="text-f1-text-secondary transition-colors hover:text-f1-red dark:text-zinc-300">
            {t.nav.circuits}
          </Link>
          <Link href={ROUTES.pricing} className="text-amber-700 transition-colors hover:text-amber-600 dark:text-amber-300 dark:hover:text-amber-200">
            {t.nav.pricing}
          </Link>
        </div>
      </div>
    </footer>
  );
}
