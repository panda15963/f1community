"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { F1Logo } from "@/components/common/F1Logo";
import { PlanBadge } from "@/components/common/PlanBadge";
import {
  siteConfig,
  type NavGroupKey,
  type NavKey,
} from "@/config/site";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { shortenWalletAddress } from "@/features/auth/services/authService";
import { ROUTES } from "@/lib/constants/routes";
import {
  ANDROID_APK_DOWNLOAD_URL,
  openCurrentPageInAndroidChrome,
  usePwa,
} from "@/lib/pwa/pwaClient";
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

function isRouteActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getNavIcon(key: Exclude<NavKey, "community">): ReactNode {
  switch (key) {
    case "races":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "standings":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      );
    case "regulations":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
          <path d="M8 7h8" />
          <path d="M8 11h6" />
        </svg>
      );
    case "guide":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );
    case "history":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "circuits":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="10" r="3" />
          <path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 7 8 11.7Z" />
        </svg>
      );
    case "drivers":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
        </svg>
      );
    case "teams":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L3 7v6c0 5.5 3.8 8.7 9 10 5.2-1.3 9-4.5 9-10V7l-9-5z" />
        </svg>
      );
    case "compare":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 3h5v5" />
          <path d="M8 21H3v-5" />
          <path d="M21 3l-7 7" />
          <path d="M3 21l7-7" />
        </svg>
      );
    case "simulator":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <line x1="8" y1="6" x2="16" y2="6" />
          <line x1="8" y1="10" x2="8" y2="10.01" />
          <line x1="12" y1="10" x2="12" y2="10.01" />
          <line x1="16" y1="10" x2="16" y2="10.01" />
          <line x1="8" y1="14" x2="8" y2="14.01" />
          <line x1="12" y1="14" x2="12" y2="14.01" />
          <line x1="16" y1="14" x2="16" y2="18" />
        </svg>
      );
    case "predictions":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20V10" />
          <path d="M18 20V4" />
          <path d="M6 20v-4" />
        </svg>
      );
    case "lounge":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          <path d="M8 9h8" />
          <path d="M8 13h5" />
        </svg>
      );
    case "live":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="2" />
          <path d="M16.24 7.76a6 6 0 0 1 0 8.49" />
          <path d="M7.76 16.24a6 6 0 0 1 0-8.49" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          <path d="M4.93 19.07a10 10 0 0 1 0-14.14" />
        </svg>
      );
    case "fantasy":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    case "arcade":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case "radio":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
          <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
          <circle cx="12" cy="12" r="2" />
          <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
          <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />
        </svg>
      );
  }
}

export function Navigation() {
  const pathname = usePathname();
  const { t } = useI18n();
  const [openGroup, setOpenGroup] = useState<NavGroupKey | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOpenGroup = (groupKey: NavGroupKey) => {
    clearCloseTimer();
    setOpenGroup(groupKey);
  };

  const handleScheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenGroup(null);
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!openGroup) return;
    const handleOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenGroup(null);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenGroup(null);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [openGroup]);

  return (
    <nav
      ref={navRef}
      aria-label={t.nav.mainMenuLabel}
      className="flex h-full items-center gap-1"
    >
      {siteConfig.topNav.map((entry) => {
        if (entry.type === "link") {
          const isActive = isRouteActive(pathname, entry.href);
          return (
            <Link
              key={entry.href}
              href={entry.href}
              onClick={() => setOpenGroup(null)}
              className={cn(
                "flex h-16 shrink-0 items-center px-3.5 font-display text-sm font-bold tracking-wider whitespace-nowrap uppercase transition-colors lg:px-4",
                isActive
                  ? "text-f1-text dark:text-white"
                  : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white"
              )}
            >
              <span className="relative inline-flex h-full items-center">
                {t.nav[entry.key]}
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[3px] rounded-t-sm transition-opacity",
                    isActive ? "bg-f1-red opacity-100" : "opacity-0"
                  )}
                />
              </span>
            </Link>
          );
        }

        const isGroupActive = entry.items.some((item) =>
          isRouteActive(pathname, item.href)
        );
        const isOpen = openGroup === entry.groupKey;

        return (
          <div
            key={entry.groupKey}
            className="relative flex h-full items-center"
            onMouseEnter={() => handleOpenGroup(entry.groupKey)}
            onMouseLeave={handleScheduleClose}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-haspopup="menu"
              onClick={() => {
                clearCloseTimer();
                setOpenGroup((prev) =>
                  prev === entry.groupKey ? null : entry.groupKey
                );
              }}
              className={cn(
                "flex h-16 shrink-0 cursor-pointer items-center gap-1.5 px-3.5 font-display text-sm font-bold tracking-wider whitespace-nowrap uppercase transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-f1-red/60 lg:px-4",
                isGroupActive || isOpen
                  ? "text-f1-text dark:text-white"
                  : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white"
              )}
            >
              <span className="relative inline-flex h-full items-center">
                {t.nav.groups[entry.groupKey]}
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[3px] rounded-t-sm transition-opacity",
                    isGroupActive || isOpen
                      ? "bg-f1-red opacity-100"
                      : "opacity-0"
                  )}
                />
              </span>
              <svg
                className={cn(
                  "h-3.5 w-3.5 text-f1-text-muted transition-transform duration-200 dark:text-zinc-400",
                  isOpen ? "rotate-180 text-f1-red" : ""
                )}
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {isOpen ? (
              <div
                role="menu"
                className="absolute top-full left-0 z-50 w-72 pt-1.5"
              >
                <div className="overflow-hidden rounded-tr-2xl rounded-b-lg rounded-tl-sm border border-f1-border border-t-2 border-t-f1-red bg-f1-surface p-1.5 shadow-xl dark:border-f1-carbon-border dark:bg-f1-carbon dark:shadow-2xl">
                  {entry.items.map((item) => {
                    const isChildActive = isRouteActive(pathname, item.href);
                    const descKey = item.key as Exclude<NavKey, "community">;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setOpenGroup(null)}
                        className={cn(
                          "group flex items-start gap-3 rounded-md px-3 py-2.5 transition-colors",
                          isChildActive
                            ? "bg-f1-red/10 text-f1-text dark:bg-f1-red/15 dark:text-white"
                            : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text dark:text-zinc-200 dark:hover:bg-white/10 dark:hover:text-white"
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors",
                            isChildActive
                              ? "border-f1-red/40 bg-f1-red text-white"
                              : "border-f1-border bg-f1-bg-alt text-f1-text-muted group-hover:border-f1-red/40 group-hover:text-f1-red dark:border-f1-carbon-border dark:bg-f1-carbon-deep dark:text-zinc-300"
                          )}
                        >
                          {getNavIcon(descKey)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-xs font-black tracking-wider uppercase">
                              {t.nav[item.key]}
                            </span>
                            <span className="text-xs text-f1-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-f1-red dark:text-zinc-500">
                              &rsaquo;
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-f1-text-muted dark:text-zinc-400">
                            {t.nav.descriptions[descKey]}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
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
  const {
    canInstall,
    isAndroid,
    isNativeApp,
    isIosSafari,
    isInAppBrowser,
    isStandalone,
    promptInstall,
  } = usePwa();
  const [showMobileInstallHint, setShowMobileInstallHint] = useState(false);

  const mobileInstallHint = isInAppBrowser
    ? t.pwa.inAppInstallHint
    : isIosSafari
      ? t.pwa.iosInstallHint
      : t.pwa.browserInstallHint;

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMobileMenu();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen, closeMobileMenu]);

  if (!isMobileMenuOpen) return null;

  const drawerGroups = siteConfig.topNav
    .filter(
      (entry): entry is Extract<(typeof siteConfig.topNav)[number], { type: "dropdown" }> =>
        entry.type === "dropdown"
    )
    .map((group) => ({
      groupKey: group.groupKey,
      items: group.items.filter((item) => !BOTTOM_NAV_KEYS.has(item.key)),
    }))
    .filter((group) => group.items.length > 0);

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
      <aside className="relative z-10 flex h-dvh w-72 max-w-[84vw] flex-col border-l border-f1-border bg-f1-surface pt-[var(--f1-safe-top)] text-f1-text shadow-2xl dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-white">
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
          {/* App Install CTA pinned at top of mobile drawer for instant discovery */}
          {!isNativeApp && (isAndroid || !isStandalone) ? (
            <div>
              <button
                type="button"
                onClick={async () => {
                  if (canInstall) {
                    const accepted = await promptInstall();
                    if (accepted) {
                      closeMobileMenu();
                      return;
                    }
                  }
                  setShowMobileInstallHint((prev) => !prev);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-f1-red/50 bg-f1-red/10 px-3 py-2.5 text-left transition-colors hover:border-f1-red hover:bg-f1-red/15"
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-f1-red text-white">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-sm font-black tracking-wide text-f1-text uppercase dark:text-white">
                      {t.pwa.installButton}
                    </span>
                    <span className="block truncate text-[11px] text-f1-text-muted dark:text-zinc-400">
                      {t.pwa.installTitle}
                    </span>
                  </span>
                </span>
                <span className="font-mono text-xs font-bold text-f1-red">
                  &rsaquo;
                </span>
              </button>
              {showMobileInstallHint ? (
                <div className="mt-2 space-y-2 rounded-md border border-f1-border bg-f1-bg-alt p-2.5 text-[11px] leading-relaxed text-f1-text-secondary dark:border-f1-carbon-border dark:bg-f1-carbon-deep dark:text-zinc-300">
                  <p>{mobileInstallHint}</p>
                  {isAndroid ? (
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={openCurrentPageInAndroidChrome}
                        className="inline-flex w-full cursor-pointer items-center justify-center rounded-md bg-f1-red px-2.5 py-1.5 font-display text-[11px] font-black tracking-wider text-white uppercase transition-colors hover:bg-f1-red-hover"
                      >
                        {isKo
                          ? "Chrome으로 열기 (경고 없이 설치) →"
                          : "Open in Chrome (Official) →"}
                      </button>
                      <a
                        href={ANDROID_APK_DOWNLOAD_URL}
                        download="F1Community.apk"
                        className="inline-flex w-full items-center justify-center gap-1 rounded-md border border-f1-border bg-f1-surface px-2.5 py-1.5 font-display text-[11px] font-bold text-f1-text hover:border-f1-red dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-200"
                      >
                        <span>⬇</span>
                        <span>{t.pwa.apkDownloadButton}</span>
                      </a>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {drawerGroups.map((group) => (
            <div key={group.groupKey}>
              <p className="mb-2 px-2 font-mono text-[10px] font-bold tracking-[0.18em] text-f1-text-muted uppercase dark:text-zinc-400">
                {t.nav.groups[group.groupKey]}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = isRouteActive(pathname, item.href);
                  const descKey = item.key as Exclude<NavKey, "community">;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobileMenu}
                      className={cn(
                        "flex items-center justify-between rounded-md px-3 py-2.5 transition-colors",
                        isActive
                          ? "border-l-4 border-f1-red bg-f1-bg-alt text-f1-text dark:bg-white/10 dark:text-white"
                          : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white"
                      )}
                    >
                      <div className="min-w-0">
                        <div className="font-display text-sm font-bold tracking-wider uppercase">
                          {t.nav[item.key]}
                        </div>
                        <div className="truncate text-[11px] text-f1-text-muted dark:text-zinc-400">
                          {t.nav.descriptions[descKey]}
                        </div>
                      </div>
                      <span className="ml-2 text-xs text-f1-text-muted dark:text-zinc-500">
                        &rsaquo;
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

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
        <div className="shrink-0 border-t border-f1-border bg-f1-bg-alt p-4 pb-[max(1rem,var(--f1-safe-bottom))] dark:border-f1-carbon-border dark:bg-f1-carbon-deep">
          {isAuthenticated && user ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 rounded-md border border-f1-border bg-f1-surface px-3 py-2 text-xs dark:border-f1-carbon-border dark:bg-f1-carbon">
                <div className="min-w-0">
                  <div className="truncate font-display font-bold text-f1-text dark:text-white">
                    {user.nickname}
                  </div>
                  <div className="truncate font-mono text-[10px] text-f1-text-muted dark:text-zinc-400">
                    {user.email ||
                      (user.walletAddress
                        ? `${user.walletChain === "solana" ? "SOL" : "ETH"} · ${shortenWalletAddress(user.walletAddress)}`
                        : "")}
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
