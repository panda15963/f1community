"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { F1Logo } from "@/components/common/F1Logo";
import { PlanBadge } from "@/components/common/PlanBadge";
import { siteConfig, type NavKey } from "@/config/site";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";

/** Routes already pinned in MobileBottomNav — excluded from mobile side drawer to prevent duplication */
const BOTTOM_NAV_KEYS = new Set<NavKey>([
  "community",
  "races",
  "drivers",
  "teams",
]);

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
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const { user, isAuthenticated, signOut } = useAuth();
  const { isMobileMenuOpen, closeMobileMenu, openAuthModal } = useUiStore();

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMobileMenu();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen, closeMobileMenu]);

  if (!isMobileMenuOpen) return null;

  const drawerNavItems = siteConfig.navItems.filter(
    (item) => !BOTTOM_NAV_KEYS.has(item.key)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.mainMenuLabel}
    >
      {/* Backdrop covering bottom bar and floating player */}
      <button
        type="button"
        aria-label={t.nav.closeMenu}
        onClick={closeMobileMenu}
        className="fixed inset-0 bg-black/55"
      />

      {/* Right Slide-Over Side Drawer */}
      <aside className="relative z-10 flex h-dvh w-72 max-w-[84vw] flex-col border-l border-f1-border bg-f1-surface pt-[env(safe-area-inset-top)] text-f1-text shadow-2xl dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-white">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-f1-border px-4 dark:border-f1-carbon-border">
          <div className="flex items-center gap-2.5">
            <F1Logo variant="adaptive" className="h-4.5" />
            <span className="font-display text-xs font-black tracking-wider uppercase">
              {isKo ? "더보기 메뉴" : "MORE MENU"}
            </span>
          </div>
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label={t.nav.closeMenu}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-f1-border text-f1-text-secondary hover:border-f1-red hover:text-f1-text dark:border-f1-carbon-border dark:text-zinc-300 dark:hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {/* Secondary sections not present in MobileBottomNav */}
          <div>
            <p className="mb-2 px-2 font-mono text-[10px] font-bold tracking-[0.18em] text-f1-text-muted uppercase dark:text-zinc-400">
              {isKo ? "추가 섹션" : "EXPLORE"}
            </p>
            <div className="space-y-1">
              {drawerNavItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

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
                    <span className="text-xs text-f1-text-muted dark:text-zinc-500">
                      &rsaquo;
                    </span>
                  </Link>
                );
              })}

              <Link
                href={ROUTES.radio}
                onClick={closeMobileMenu}
                className={cn(
                  "flex items-center justify-between rounded-md px-3 py-2.5 font-display text-sm font-bold tracking-wider uppercase transition-colors",
                  pathname === ROUTES.radio
                    ? "border-l-4 border-f1-red bg-f1-bg-alt text-f1-text dark:bg-white/10 dark:text-white"
                    : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white"
                )}
              >
                <span>{t.nav.radio}</span>
                <span className="text-xs text-f1-text-muted dark:text-zinc-500">
                  &rsaquo;
                </span>
              </Link>
            </div>
          </div>

          {/* Membership */}
          <div>
            <p className="mb-2 px-2 font-mono text-[10px] font-bold tracking-[0.18em] text-f1-text-muted uppercase dark:text-zinc-400">
              {t.nav.pricing}
            </p>
            <Link
              href={ROUTES.pricing}
              onClick={closeMobileMenu}
              className={cn(
                "flex items-center justify-between rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 font-display text-sm font-bold tracking-wider text-amber-700 uppercase transition-colors hover:bg-amber-500/20 dark:border-amber-400/35 dark:text-amber-300",
                pathname === ROUTES.pricing
                  ? "border-amber-500 dark:border-amber-400"
                  : ""
              )}
            >
              <span>{t.nav.pricing}</span>
              <PlanBadge plan={user?.plan ?? "free"} compact showFree />
            </Link>
          </div>
        </div>

        {/* Account Footer */}
        <div className="shrink-0 border-t border-f1-border bg-f1-bg-alt p-4 pb-[max(1rem,env(safe-area-inset-bottom))] dark:border-f1-carbon-border dark:bg-f1-carbon-deep">
          {isAuthenticated && user ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 rounded-md border border-f1-border bg-f1-surface px-3 py-2 text-xs dark:border-f1-carbon-border dark:bg-f1-carbon">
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
                  className="shrink-0 rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-display font-bold text-f1-text-secondary hover:text-f1-text dark:border-zinc-700 dark:bg-f1-carbon-deep dark:text-zinc-200 dark:hover:text-white"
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
              onClick={() => {
                closeMobileMenu();
                openAuthModal("login");
              }}
              className="w-full cursor-pointer rounded-md bg-f1-red py-2.5 text-center font-display text-xs font-bold tracking-wider text-white uppercase hover:bg-f1-red-hover"
            >
              {t.auth.loginTab} / {t.auth.signupTab}
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
