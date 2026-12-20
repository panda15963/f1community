"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { F1Logo } from "@/components/common/F1Logo";
import { PlanBadge } from "@/components/common/PlanBadge";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { DEFAULT_AVATAR_URL } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { MobileNavigation, Navigation } from "./Navigation";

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
      <header className="sticky top-0 z-40 border-b-2 border-f1-red bg-f1-surface/95 text-f1-text shadow-sm backdrop-blur-md transition-colors dark:bg-f1-carbon/95 dark:text-white dark:shadow-md">
      <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Link
          href={ROUTES.home}
          onClick={closeMobileMenu}
          className="group flex items-center gap-3"
        >
          <F1Logo
            variant="adaptive"
            className="h-6 transition-transform group-hover:scale-[1.03]"
          />
          <div className="leading-none">
            <span className="block font-display text-base font-black tracking-tight text-f1-text uppercase dark:text-white">
              {t.site.name}
            </span>
            <span className="mt-0.5 block font-mono text-[10px] font-semibold tracking-[0.2em] text-f1-text-muted uppercase dark:text-zinc-400">
              {t.site.subtitle}
            </span>
          </div>
        </Link>

        <div className="hidden h-full md:block">
          <Suspense fallback={null}>
            <Navigation />
          </Suspense>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={ROUTES.pricing}
            className="hidden items-center gap-1.5 rounded-md border border-amber-500/50 bg-amber-500/12 px-2.5 py-1.5 font-display text-xs font-black tracking-wider text-amber-700 uppercase transition-colors hover:border-amber-500 hover:bg-amber-500/20 sm:inline-flex dark:border-amber-400/50 dark:text-amber-300 dark:hover:border-amber-400"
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
            <div ref={accountMenuRef} className="relative flex items-center gap-2">
              {user.role === "admin" ? (
                <Link
                  href={ROUTES.admin}
                  className="hidden rounded-md border border-f1-red/60 bg-f1-red/15 px-2.5 py-1.5 font-display text-xs font-bold tracking-wider text-f1-red uppercase transition-colors hover:bg-f1-red hover:text-white sm:inline-flex"
                >
                  {t.nav.admin}
                </Link>
              ) : null}

              <button
                type="button"
                onClick={() => setIsAccountMenuOpen((prev) => !prev)}
                aria-expanded={isAccountMenuOpen}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-f1-border bg-f1-bg-alt px-2 py-1 font-display text-xs font-bold text-f1-text transition-colors hover:border-f1-red dark:border-f1-carbon-border dark:bg-f1-carbon-deep dark:text-white"
              >
                <Image
                  src={user.avatarUrl || DEFAULT_AVATAR_URL}
                  alt={user.nickname ?? "Avatar"}
                  width={22}
                  height={22}
                  unoptimized
                  className="h-5.5 w-5.5 shrink-0 rounded object-cover"
                />
                <span className="max-w-[110px] truncate">{user.nickname}</span>
                <PlanBadge plan={user.plan} compact />
                <TeamFlairBadge
                  teamId={activeFlair}
                  compact
                  className="hidden sm:inline-flex dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-100"
                />
                <span className="font-mono text-[10px] text-f1-text-muted dark:text-zinc-400">
                  {isAccountMenuOpen ? "▲" : "▼"}
                </span>
              </button>

              {isAccountMenuOpen ? (
                <div className="absolute top-full right-0 z-50 mt-2 w-60 overflow-hidden rounded-tr-2xl rounded-b-lg rounded-tl-sm border border-f1-border border-t-2 border-t-f1-red bg-f1-surface text-xs text-f1-text-secondary shadow-xl dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-200 dark:shadow-2xl">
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
                      {user.email}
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
            <div className="flex items-center gap-2">
              <Link
                href={ROUTES.profile}
                title={t.nav.profile}
                className="hidden items-center gap-1.5 rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-display text-xs font-bold text-f1-text-secondary transition-colors hover:border-f1-red hover:text-f1-text sm:inline-flex dark:border-f1-carbon-border dark:bg-f1-carbon-deep dark:text-zinc-300 dark:hover:text-white"
              >
                {activeFlair ? (
                  <TeamFlairBadge
                    teamId={activeFlair}
                    compact
                    className="border-none bg-transparent p-0 text-f1-text dark:text-zinc-100"
                  />
                ) : (
                  <span>{t.nav.profile}</span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-f1-red px-3.5 py-1.5 font-display text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-f1-red-hover"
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
            </div>
          )}

          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-f1-border text-f1-text-secondary hover:bg-f1-chip hover:text-f1-text md:hidden dark:border-f1-carbon-border dark:text-zinc-200 dark:hover:bg-white/10 dark:hover:text-white"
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
