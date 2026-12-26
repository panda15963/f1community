"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/lib/constants/routes";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[F1Community ErrorBoundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-[75dvh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-full max-w-lg rounded-2xl border border-f1-red/40 bg-f1-surface p-8 shadow-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-f1-red/50 bg-f1-red/12 px-3 py-1 font-mono text-[11px] font-black tracking-[0.2em] text-f1-red uppercase">
          <span className="h-2 w-2 animate-pulse rounded-full bg-f1-red" />
          RED FLAG · SESSION INTERRUPTED
        </div>

        <h1 className="mt-4 font-display text-2xl font-black text-f1-text sm:text-3xl">
          일시적인 오류가 발생했습니다
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
          Something went wrong while loading this page. Click retry below to
          resume the session.
        </p>

        {error.digest ? (
          <p className="mt-3 rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-[11px] text-f1-text-muted">
            REF: {error.digest}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => reset()}
            className="uppercase"
          >
            다시 시도 · Retry
          </Button>
          <Link
            href={ROUTES.home}
            className="rounded-md border border-f1-border bg-f1-bg-alt px-4 py-2 font-display text-xs font-bold tracking-wider text-f1-text uppercase transition-colors hover:border-f1-red hover:text-f1-red"
          >
            홈으로 · Home
          </Link>
        </div>
      </div>
    </div>
  );
}
