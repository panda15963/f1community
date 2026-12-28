"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { F1Logo } from "@/components/common/F1Logo";
import { PlanBadge } from "@/components/common/PlanBadge";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { shortenWalletAddress } from "@/features/auth/services/authService";
import { DEFAULT_AVATAR_URL } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { GlobalSearchButton } from "./GlobalSearchModal";
import { MobileNavigation, Navigation } from "./Navigation";
import { NotificationBell } from "./NotificationBell";

export function Header() {
  const { t } = useI18n();
  const { user, isAuthenticated, signOut } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const activeFlair = user?.favoriteTeamId ?? favoriteTeamId;
  const {
    isMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    openAuthModal,
  } = useUiStore();

  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAccountMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setIsAccountMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsAccountMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isAccountMenuOpen]);

  return (
    <>
      <header className="relative border-b-2 border-f1-red bg-f1-surface/95 text-f1-text shadow-sm backdrop-blur-md transition-colors dark:bg-f1-carbon/95 dark:text-white dark:shadow-md">
      <div className="flex h-14 w-full items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-10">
        <Link
          href={ROUTES.home}
          onClick={closeMobileMenu}
          className="group flex min-w-0 flex-1 items-center gap-2 overflow-hidden sm:flex-initial sm:gap-3"
        >
          <F1Logo
            variant="adaptive"
            className="h-4.5 shrink-0 transition-transform group-hover:scale-[1.03] sm:h-6"
          />
          <div className="min-w-0 leading-none">
            <span className="block truncate font-display text-[13px] font-black tracking-tight text-f1-text uppercase sm:text-base dark:text-white">
              {t.site.name}
            </span>
            <span className="mt-0.5 hidden truncate font-mono text-[9px] font-semibold tracking-[0.18em] text-f1-text-muted uppercase min-[420px]:block sm:text-[10px] sm:tracking-[0.2em] dark:text-zinc-400">
              {t.site.subtitle}
            </span>
          </div>
        </Link>

        <div className="hidden h-full md:block">
          <Suspense fallback={null}>
            <Navigation />
          </Suspense>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <GlobalSearchButton />

          <Link
            href={ROUTES.pricing}
            className="hidden shrink-0 items-center gap-1.5 rounded-md border border-amber-500/50 bg-amber-500/12 px-2.5 py-1.5 font-display text-xs font-black tracking-wider whitespace-nowrap text-amber-700 uppercase transition-colors hover:border-amber-500 hover:bg-amber-500/20 sm:inline-flex dark:border-amber-400/50 dark:text-amber-300 dark:hover:border-amber-400"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span>
              {user?.plan === "vip"
                ? "VIP"
                : user?.plan === "pro"
                  ? "PRO"
                  : t.nav.pricing}
            </span>
          </Link>

          {isAuthenticated && user ? (
            <div ref={accountMenuRef} className="relative flex items-center gap-1.5 sm:gap-2">
              <NotificationBell />
              {user.role === "admin" ? (
                <Link
                  href={ROUTES.admin}
                  className="hidden shrink-0 rounded-md border border-f1-red/60 bg-f1-red/15 px-2.5 py-1.5 font-display text-xs font-bold tracking-wider whitespace-nowrap text-f1-red uppercase transition-colors hover:bg-f1-red hover:text-white sm:inline-flex"
                >
                  {t.nav.admin}
                </Link>
              ) : null}

              <button
                type="button"
                onClick={() => setIsAccountMenuOpen((prev) => !prev)}
                aria-expanded={isAccountMenuOpen}
                className="inline-flex h-8 max-w-[104px] cursor-pointer items-center gap-1 rounded-md border border-f1-border bg-f1-bg-alt px-1.5 font-display text-xs font-bold text-f1-text transition-colors hover:border-f1-red sm:h-9 sm:max-w-none sm:gap-1.5 sm:px-2 dark:border-f1-carbon-border dark:bg-f1-carbon-deep dark:text-white"
              >
                <Image
                  src={user.avatarUrl || DEFAULT_AVATAR_URL}
                  alt={user.nickname ?? "Avatar"}
                  width={22}
                  height={22}
                  unoptimized
                  className="h-5 w-5 shrink-0 rounded object-cover sm:h-5.5 sm:w-5.5"
                />
                <span className="hidden max-w-[52px] truncate min-[380px]:inline sm:max-w-[100px]">
                  {user.nickname}
                </span>
                <span className="hidden sm:inline-flex sm:items-center sm:gap-1.5">
                  <PlanBadge plan={user.plan} compact />
                  <TeamFlairBadge
                    teamId={activeFlair}
                    compact
                    className="dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-100"
                  />
                </span>
                <span className="shrink-0 font-mono text-[9px] text-f1-text-muted sm:text-[10px] dark:text-zinc-400">
                  {isAccountMenuOpen ? "▲" : "▼"}
                </span>
              </button>

              {isAccountMenuOpen ? (
                <div className="absolute top-full right-0 z-50 mt-2 w-60 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-tr-2xl rounded-b-lg rounded-tl-sm border border-f1-border border-t-2 border-t-f1-red bg-f1-surface text-xs text-f1-text-secondary shadow-xl dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-200 dark:shadow-2xl">
                  <div className="border-b border-f1-border bg-f1-bg-alt px-3.5 py-3 dark:border-f1-carbon-border dark:bg-f1-carbon-deep">
                    <div className="text-[10px] font-semibold text-f1-text-muted uppercase dark:text-zinc-400">
                      {t.auth.signedInAs}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <span className="truncate font-display text-sm font-black text-f1-text dark:text-white">
                        {user.nickname}
                      </span>
                      <PlanBadge plan={user.plan} compact />
                      <TeamFlairBadge
                        teamId={activeFlair}
                        compact
                        className="dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-100"
                      />
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-f1-text-muted dark:text-zinc-400">
                      {user.email ||
                        (user.walletAddress
                          ? `${user.walletChain === "solana" ? "SOL" : "ETH"} · ${shortenWalletAddress(user.walletAddress)}`
                          : "")}
                    </div>
                  </div>

                  <div className="p-1.5">
                    <Link
                      href={ROUTES.profile}
                      onClick={() => setIsAccountMenuOpen(false)}
                      className="flex items-center justify-between rounded-md px-3 py-2 font-display font-bold text-f1-text-secondary transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-200 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <span>{t.nav.profile}</span>
                      <span className="text-f1-text-muted dark:text-zinc-500">&rsaquo;</span>
                    </Link>
                    <Link
                      href={`${ROUTES.lounge}?tab=dm`}
                      onClick={() => setIsAccountMenuOpen(false)}
                      className="flex items-center justify-between rounded-md px-3 py-2 font-display font-bold text-f1-text-secondary transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-200 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <span>{t.nav.lounge} · DM</span>
                      <span className="text-f1-text-muted dark:text-zinc-500">&rsaquo;</span>
                    </Link>
                    <Link
                      href={ROUTES.predictions}
                      onClick={() => setIsAccountMenuOpen(false)}
                      className="flex items-center justify-between rounded-md px-3 py-2 font-display font-bold text-f1-text-secondary transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-200 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <span>{t.nav.predictions}</span>
                      <span className="text-f1-text-muted dark:text-zinc-500">&rsaquo;</span>
                    </Link>
                    <Link
                      href={ROUTES.pricing}
                      onClick={() => setIsAccountMenuOpen(false)}
                      className="flex items-center justify-between rounded-md px-3 py-2 font-display font-bold text-amber-700 transition-colors hover:bg-amber-500/15 dark:text-amber-300"
                    >
                      <span>{t.nav.pricing}</span>
                      <PlanBadge plan={user.plan ?? "free"} compact showFree />
                    </Link>
                    {user.role === "admin" ? (
                      <Link
                        href={ROUTES.admin}
                        onClick={() => setIsAccountMenuOpen(false)}
                        className="flex items-center justify-between rounded-md px-3 py-2 font-display font-bold text-f1-red transition-colors hover:bg-f1-red/15"
                      >
                        <span>{t.nav.admin}</span>
                        <span>&rsaquo;</span>
                      </Link>
                    ) : null}

                    <div className="my-1 border-t border-f1-border dark:border-f1-carbon-border" />

                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountMenuOpen(false);
                        void signOut();
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-left font-display font-bold text-f1-text-muted transition-colors hover:bg-f1-red/15 hover:text-f1-red dark:text-zinc-400"
                    >
                      <span>{t.auth.signOut}</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-f1-red px-3 py-1.5 font-display text-xs font-bold tracking-wider whitespace-nowrap text-white uppercase transition-colors hover:bg-f1-red-hover sm:px-3.5"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              <span>{t.nav.account}</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-f1-border text-f1-text-secondary hover:bg-f1-chip hover:text-f1-text sm:h-9 sm:w-9 md:hidden dark:border-f1-carbon-border dark:text-zinc-200 dark:hover:bg-white/10 dark:hover:text-white"
          >
            {isMobileMenuOpen ? (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      </header>

      <Suspense fallback={null}>
        <MobileNavigation />
      </Suspense>
    </>
  );
}
