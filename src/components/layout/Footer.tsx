"use client";

import Link from "next/link";
import { F1Logo } from "@/components/common/F1Logo";
import { siteConfig } from "@/config/site";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t-2 border-f1-red bg-f1-surface pb-[calc(5.25rem+max(env(safe-area-inset-bottom),var(--safe-area-inset-bottom,0px)))] text-f1-text-secondary transition-colors md:pb-0 dark:bg-f1-carbon dark:text-zinc-300">
      <div className="flex w-full flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-10">
        <div className="space-y-1.5">
          <Link
            href={ROUTES.home}
            className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-90"
          >
            <F1Logo variant="adaptive" className="h-5" />
            <span className="font-display text-sm font-black tracking-wider text-f1-text uppercase dark:text-white">
              {t.site.name}
            </span>
          </Link>
          <p className="text-xs text-f1-text-muted dark:text-zinc-400">
            &copy; {CURRENT_F1_SEASON} {t.site.name}. {t.site.copyright} ·{" "}
            {t.site.unofficialNotice}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2.5 font-display text-xs font-bold tracking-wider uppercase"
        >
          {siteConfig.navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="text-f1-text-secondary transition-colors hover:text-f1-red dark:text-zinc-300"
            >
              {t.nav[item.key]}
            </Link>
          ))}
          <Link
            href={ROUTES.pricing}
            className="text-amber-700 transition-colors hover:text-amber-600 dark:text-amber-300 dark:hover:text-amber-200"
          >
            {t.nav.pricing}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
