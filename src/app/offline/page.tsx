"use client";

import Link from "next/link";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { F1Logo } from "@/components/common/F1Logo";
import { ROUTES } from "@/lib/constants/routes";
import { useI18n } from "@/stores/localeStore";

export default function OfflinePage() {
  const { t } = useI18n();

  return (
    <div className="f1-telemetry-grid flex min-h-screen flex-col items-center justify-center bg-f1-bg px-4 py-12 text-f1-text">
      <div className="mb-6 flex items-center gap-3">
        <F1Logo variant="adaptive" className="h-6" />
        <span className="font-display text-lg font-black tracking-tight uppercase">
          {t.site.name}
        </span>
      </div>

      <Card variant="red" className="w-full max-w-md p-6 text-center sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-f1-red/12 text-f1-red">
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 2l20 20" />
            <path d="M8.5 16.5a5 5 0 0 1 7 0" />
            <path d="M5 13a10 10 0 0 1 5.17-2.6" />
            <path d="M13.9 10.4A10 10 0 0 1 19 13" />
            <line x1="12" y1="20" x2="12.01" y2="20" />
          </svg>
        </div>

        <p className="font-mono text-xs font-bold tracking-[0.2em] text-f1-red uppercase">
          {t.pwa.offlineEyebrow}
        </p>
        <h1 className="mt-2 font-display text-2xl font-black text-f1-text">
          {t.pwa.offlineTitle}
        </h1>
        <p className="mt-2 text-sm text-f1-text-secondary">
          {t.pwa.offlineDescription}
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Button
            variant="primary"
            onClick={() => window.location.reload()}
            className="uppercase"
          >
            {t.pwa.retryConnection}
          </Button>
          <Link
            href={ROUTES.home}
            className="inline-flex items-center justify-center rounded-md border border-f1-border-strong bg-f1-surface px-4 py-2 font-display text-sm font-bold text-f1-text uppercase hover:border-f1-red"
          >
            {t.nav.home}
          </Link>
        </div>
      </Card>
    </div>
  );
}
