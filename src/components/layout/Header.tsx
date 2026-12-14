"use client";

import Link from "next/link";
import { Suspense } from "react";
import { F1Logo } from "@/components/common/F1Logo";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { useAuth } from "@/features/auth/hooks/useAuth";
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

  return (
    <header className="sticky top-0 z-40 border-b-2 border-f1-red bg-f1-carbon text-white shadow-md">
      <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Link
          href={ROUTES.home}
          onClick={closeMobileMenu}
          className="group flex items-center gap-3"
        >
          <F1Logo
            variant="onDark"
            className="h-6 transition-transform group-hover:scale-[1.03]"
          />
          <div className="leading-none">
            <span className="block font-display text-base font-black tracking-tight text-white uppercase">
              {t.site.name}
            </span>
            <span className="mt-0.5 block font-mono text-[10px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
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
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              {user.role === "admin" ? (
                <Link
                  href={ROUTES.admin}
                  className="rounded-md border border-f1-red/60 bg-f1-red/15 px-2.5 py-1.5 font-display text-xs font-bold tracking-wider text-f1-red uppercase transition-colors hover:bg-f1-red hover:text-white"
                >
                  {t.nav.admin}
                </Link>
              ) : null}
              <Link
                href={ROUTES.profile}
                className="inline-flex items-center gap-1.5 rounded-md border border-f1-carbon-border bg-f1-carbon-deep px-2.5 py-1.5 font-display text-xs font-bold text-white transition-colors hover:border-f1-red"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="max-w-[110px] truncate">{user.nickname}</span>
                <TeamFlairBadge
                  teamId={activeFlair}
                  compact
                  className="hidden border-f1-carbon-border bg-f1-carbon text-zinc-100 sm:inline-flex"
                />
              </Link>
              <button
                type="button"
                onClick={() => void signOut()}
                className="cursor-pointer rounded-md border border-zinc-700 px-2.5 py-1.5 font-display text-xs font-bold tracking-wider text-zinc-300 uppercase transition-colors hover:border-f1-red hover:text-white"
              >
                {t.auth.signOut}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href={ROUTES.profile}
                title={t.nav.profile}
                className="hidden items-center gap-1.5 rounded-md border border-f1-carbon-border bg-f1-carbon-deep px-2.5 py-1.5 font-display text-xs font-bold text-zinc-300 transition-colors hover:border-f1-red hover:text-white sm:inline-flex"
              >
                {activeFlair ? (
                  <TeamFlairBadge
                    teamId={activeFlair}
                    compact
                    className="border-none bg-transparent p-0 text-zinc-100"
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
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-f1-carbon-border text-zinc-200 hover:bg-white/10 hover:text-white md:hidden"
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

      <Suspense fallback={null}>
        <MobileNavigation />
      </Suspense>
    </header>
  );
}
