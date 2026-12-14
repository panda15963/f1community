import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/common/Card";
import { F1Logo } from "@/components/common/F1Logo";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants/routes";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="f1-telemetry-grid flex min-h-screen flex-col items-center justify-center bg-f1-bg px-4 py-12">
      <Link
        href={ROUTES.home}
        className="mb-6 flex items-center gap-3 font-display text-xl font-black tracking-tight text-f1-text uppercase"
      >
        <F1Logo variant="adaptive" className="h-6" />
        {siteConfig.name}
      </Link>
      <Card variant="red" className="w-full max-w-md">
        {children}
      </Card>
    </div>
  );
}
