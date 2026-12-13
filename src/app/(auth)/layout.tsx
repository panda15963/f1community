import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/common/Card";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants/routes";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <Link
        href={ROUTES.home}
        className="mb-6 flex items-center gap-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
      >
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-600" />
        {siteConfig.name}
      </Link>
      <Card className="w-full max-w-md">{children}</Card>
    </div>
  );
}
