"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlanBadge } from "@/components/common/PlanBadge";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";

export function Navigation() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav
      aria-label={t.nav.mainMenuLabel}
      className="flex h-full items-center gap-1"
    >
      {siteConfig.navItems.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative flex h-16 items-center px-3.5 font-display text-sm font-bold tracking-wider uppercase transition-colors",
              isActive
                ? "text-f1-text dark:text-white"
                : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white"
            )}
          >
            {t.nav[item.key]}
            <span
              className={cn(
                "absolute right-2 bottom-0 left-2 h-[3px] rounded-t-sm transition-opacity",
                isActive ? "bg-f1-red opacity-100" : "opacity-0"
              )}
            />
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNavigation() {
  const pathname = usePathname();
  const { t } = useI18n();
  const { user, isAuthenticated, signOut } = useAuth();
  const { isMobileMenuOpen, closeMobileMenu, openAuthModal } = useUiStore();

  if (!isMobileMenuOpen) return null;

  return (
    <div className="border-t border-f1-border bg-f1-surface md:hidden dark:border-f1-carbon-border dark:bg-f1-carbon">
      <div className="w-full space-y-1 px-4 py-3 sm:px-6">
        {siteConfig.navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMobileMenu}
              className={cn(
                "flex items-center justify-between rounded-md px-3 py-2.5 font-display text-sm font-bold tracking-wider uppercase transition-colors",
                isActive
                  ? "border-l-4 border-f1-red bg-f1-bg-alt text-f1-text dark:bg-white/10 dark:text-white"
                  : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white"
              )}
            >
              <span>{t.nav[item.key]}</span>
              <span className="text-xs text-f1-text-muted dark:text-zinc-500">&rsaquo;</span>
            </Link>
          );
        })}

        <Link
          href={ROUTES.pricing}
          onClick={closeMobileMenu}
          className={cn(
            "flex items-center justify-between rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 font-display text-sm font-bold tracking-wider text-amber-700 uppercase transition-colors hover:bg-amber-500/20 dark:border-amber-400/35 dark:text-amber-300",
            pathname === ROUTES.pricing ? "border-amber-500 dark:border-amber-400" : ""
          )}
        >
          <span>{t.nav.pricing}</span>
          <PlanBadge plan={user?.plan ?? "free"} compact showFree />
        </Link>

        <div className="mt-3 border-t border-f1-border pt-3 dark:border-f1-carbon-border">
          {isAuthenticated && user ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-md bg-f1-bg-alt px-3 py-2 text-xs dark:bg-f1-carbon-deep">
                <div className="min-w-0">
                  <div className="truncate font-display font-bold text-f1-text dark:text-white">
                    {user.nickname}
                  </div>
                  <div className="truncate font-mono text-[10px] text-f1-text-muted dark:text-zinc-400">
                    {user.email}
                  </div>
                </div>
                <Link
                  href={ROUTES.profile}
                  onClick={closeMobileMenu}
                  className="shrink-0 rounded border border-f1-border bg-f1-surface px-2 py-1 font-display font-bold text-f1-text-secondary hover:text-f1-text dark:border-transparent dark:bg-f1-carbon dark:text-zinc-200 dark:hover:text-white"
                >
                  {t.nav.profile}
                </Link>
              </div>
              {user.role === "admin" ? (
                <Link
                  href={ROUTES.admin}
                  onClick={closeMobileMenu}
                  className="block w-full rounded-md border border-f1-red/60 py-2 text-center font-display text-xs font-bold tracking-wider text-f1-red uppercase"
                >
                  {t.nav.admin}
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  void signOut();
                }}
                className="w-full cursor-pointer rounded-md border border-f1-border py-2 text-center font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase hover:border-f1-red hover:text-f1-text dark:border-zinc-700 dark:text-zinc-200 dark:hover:text-white"
              >
                {t.auth.signOut}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="w-full cursor-pointer rounded-md bg-f1-red py-2.5 text-center font-display text-xs font-bold tracking-wider text-white uppercase hover:bg-f1-red-hover"
            >
              {t.auth.loginTab} / {t.auth.signupTab}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
