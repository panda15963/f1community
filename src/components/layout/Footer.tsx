import Link from "next/link";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants/routes";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 py-8 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
        <p>&copy; 2026 {siteConfig.name}. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <Link href={ROUTES.community} className="hover:text-zinc-900 dark:hover:text-zinc-100">
            커뮤니티
          </Link>
          <Link href={ROUTES.races} className="hover:text-zinc-900 dark:hover:text-zinc-100">
            레이스 일정
          </Link>
          <Link href={ROUTES.admin} className="hover:text-zinc-900 dark:hover:text-zinc-100">
            관리자
          </Link>
        </div>
      </div>
    </footer>
  );
}
