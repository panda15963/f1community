import Link from "next/link";
import type { ReactNode } from "react";
import { F1Logo } from "@/components/common/F1Logo";
import { LanguageToggle } from "@/components/common/LanguageToggle";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { ROUTES } from "@/lib/constants/routes";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-f1-bg text-f1-text">
      <header className="sticky top-0 z-40 border-b-2 border-f1-red bg-f1-carbon text-white shadow-md">
        <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <F1Logo variant="onDark" className="h-5" />
            <div className="leading-none">
              <span className="block font-display text-sm font-black tracking-wider text-white uppercase">
                RACE CONTROL
              </span>
              <span className="mt-0.5 block font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                ADMIN CONSOLE
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <LanguageToggle />
            <Link
              href={ROUTES.home}
              className="rounded-md border border-zinc-700 px-3 py-1.5 font-display text-xs font-bold tracking-wider text-zinc-200 uppercase transition-colors hover:border-f1-red hover:text-white"
            >
              &larr; Site
            </Link>
          </div>
        </div>
      </header>
      <main className="w-full px-4 py-8 sm:px-6 lg:px-10">{children}</main>
    </div>
  );
}
