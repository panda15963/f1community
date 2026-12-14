"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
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
                ? "text-white"
                : "text-zinc-300 hover:bg-white/5 hover:text-white"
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
  const { isMobileMenuOpen, closeMobileMenu, openAuthModal } = useUiStore();

  if (!isMobileMenuOpen) return null;

  return (
    <div className="border-t border-f1-carbon-border bg-f1-carbon md:hidden">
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
                  ? "border-l-4 border-f1-red bg-white/10 text-white"
                  : "text-zinc-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <span>{t.nav[item.key]}</span>
              <span className="text-xs text-zinc-500">&rsaquo;</span>
            </Link>
          );
        })}

        <div className="mt-3 border-t border-f1-carbon-border pt-3">
          <button
            type="button"
            onClick={() => openAuthModal("login")}
            className="w-full cursor-pointer rounded-md bg-f1-red py-2.5 text-center font-display text-xs font-bold tracking-wider text-white uppercase hover:bg-f1-red-hover"
          >
            {t.auth.loginTab} / {t.auth.signupTab}
          </button>
        </div>
      </div>
    </div>
  );
}
