"use client";

import Link from "next/link";
import { F1Logo } from "@/components/common/F1Logo";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t-2 border-f1-red bg-f1-carbon pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-zinc-300 md:pb-0">
      <div className="flex w-full flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-10">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <F1Logo variant="onDark" className="h-5" />
            <span className="font-display text-sm font-black tracking-wider text-white uppercase">
              {t.site.name}
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            &copy; {CURRENT_F1_SEASON} {t.site.name}. {t.site.copyright} ·{" "}
            {t.site.unofficialNotice}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 font-display text-xs font-bold tracking-wider uppercase">
          <Link href={ROUTES.community} className="text-zinc-300 transition-colors hover:text-f1-red">
            {t.nav.community}
          </Link>
          <Link href={ROUTES.races} className="text-zinc-300 transition-colors hover:text-f1-red">
            {t.nav.races}
          </Link>
          <Link href={ROUTES.drivers} className="text-zinc-300 transition-colors hover:text-f1-red">
            {t.nav.drivers}
          </Link>
          <Link href={ROUTES.teams} className="text-zinc-300 transition-colors hover:text-f1-red">
            {t.nav.teams}
          </Link>
          <Link href={ROUTES.circuits} className="text-zinc-300 transition-colors hover:text-f1-red">
            {t.nav.circuits}
          </Link>
          <Link href={ROUTES.pricing} className="text-amber-300 transition-colors hover:text-amber-200">
            {t.nav.pricing}
          </Link>
        </div>
      </div>
    </footer>
  );
}
