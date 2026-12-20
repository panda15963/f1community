import Link from "next/link";
import type { ReactNode } from "react";
import { F1Logo } from "@/components/common/F1Logo";
import { LanguageToggle } from "@/components/common/LanguageToggle";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { ROUTES } from "@/lib/constants/routes";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh overflow-x-clip bg-f1-bg text-f1-text">
      <header className="sticky top-0 z-40 border-b-2 border-f1-red bg-f1-surface pt-[env(safe-area-inset-top)] text-f1-text shadow-sm transition-colors dark:bg-f1-carbon dark:text-white dark:shadow-md">
        <div className="flex h-14 w-full items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-10">
          <Link
            href={ROUTES.home}
            aria-label="Go to Home"
            className="group flex min-w-0 items-center gap-2.5 transition-opacity hover:opacity-90 sm:gap-3"
          >
            <F1Logo
              variant="adaptive"
              className="h-4 shrink-0 transition-transform group-hover:scale-[1.03] sm:h-5"
            />
            <div className="min-w-0 leading-none">
              <span className="block truncate font-display text-xs font-black tracking-wider text-f1-text uppercase sm:text-sm dark:text-white">
                RACE CONTROL
              </span>
              <span className="mt-0.5 hidden font-mono text-[10px] tracking-[0.2em] text-f1-text-muted uppercase sm:block dark:text-zinc-400">
                ADMIN CONSOLE
              </span>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <ThemeToggle />
            <LanguageToggle />
            <Link
              href={ROUTES.home}
              className="inline-flex h-8 items-center rounded-md border border-f1-border px-2.5 font-display text-[11px] font-bold tracking-wider text-f1-text-secondary uppercase transition-colors hover:border-f1-red hover:text-f1-text sm:h-9 sm:px-3 sm:text-xs dark:border-zinc-700 dark:text-zinc-200 dark:hover:text-white"
            >
              &larr; <span className="ml-1 hidden min-[380px]:inline">Site</span>
            </Link>
          </div>
        </div>
      </header>
      <main className="w-full pb-[env(safe-area-inset-bottom)]">{children}</main>
    </div>
  );
}
