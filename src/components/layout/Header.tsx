import Link from "next/link";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants/routes";
import { Navigation } from "./Navigation";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href={ROUTES.home}
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-600" />
          {siteConfig.name}
        </Link>

        <div className="hidden md:block">
          <Navigation />
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={ROUTES.login}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            로그인
          </Link>
          <Link
            href={ROUTES.signup}
            className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          >
            회원가입
          </Link>
        </div>
      </div>
    </header>
  );
}
