"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  const items = [
    {
      href: ROUTES.home,
      label: t.nav.home,
      exact: true,
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        </svg>
      ),
    },
    {
      href: ROUTES.community,
      label: t.nav.community,
      exact: false,
      matchPrefixes: [ROUTES.community, ROUTES.lounge, ROUTES.users],
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
    {
      href: ROUTES.races,
      label: t.nav.races,
      exact: false,
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
          <line x1="4" y1="22" x2="4" y2="15" />
        </svg>
      ),
    },
    {
      href: ROUTES.drivers,
      label: t.nav.drivers,
      exact: false,
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
        </svg>
      ),
    },
    {
      href: ROUTES.teams,
      label: t.nav.teams,
      exact: false,
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L3 7v6c0 5.5 3.8 8.7 9 10 5.2-1.3 9-4.5 9-10V7l-9-5z" />
        </svg>
      ),
    },
  ];

  return (
    <nav
      aria-label={t.nav.mainMenuLabel}
      className="fixed inset-x-0 bottom-0 z-[41] border-t border-f1-border bg-f1-surface/95 pb-[var(--f1-safe-bottom)] backdrop-blur-md transition-colors md:hidden dark:border-f1-carbon-border dark:bg-f1-carbon/95"
    >
      <div className="grid h-16 grid-cols-5">
        {items.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : item.matchPrefixes
              ? item.matchPrefixes.some(
                  (prefix) =>
                    pathname === prefix || pathname.startsWith(`${prefix}/`)
                )
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 transition-colors",
                isActive
                  ? "text-f1-text dark:text-white"
                  : "text-f1-text-muted active:text-f1-text dark:text-zinc-400 dark:active:text-white"
              )}
            >
              <span
                className={cn(
                  "absolute top-0 h-[3px] w-10 rounded-b-sm transition-opacity",
                  isActive ? "bg-f1-red opacity-100" : "opacity-0"
                )}
              />
              <span
                className={cn(
                  isActive ? "text-f1-red" : "text-f1-text-muted dark:text-zinc-400"
                )}
              >
                {item.icon}
              </span>
              <span className="font-display text-[10px] font-bold tracking-wide uppercase">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
