"use client";

import { useEffect, useRef, useState } from "react";
import { usePwa } from "@/lib/pwa/pwaClient";
import { useI18n } from "@/stores/localeStore";

export function PwaInstallButton() {
  const { t } = useI18n();
  const { canInstall, isIosSafari, isStandalone, promptInstall } = usePwa();
  const [showHint, setShowHint] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showHint) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowHint(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowHint(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [showHint]);

  if (isStandalone) return null;

  const handleClick = async () => {
    if (canInstall) {
      await promptInstall();
      return;
    }
    setShowHint((prev) => !prev);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => void handleClick()}
        title={t.pwa.installTitle}
        aria-label={t.pwa.installButton}
        aria-expanded={showHint}
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-surface text-f1-text-secondary transition-colors hover:border-f1-red hover:text-f1-text dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-200 dark:hover:text-white"
      >
        <svg
          className="h-3.5 w-3.5 text-f1-red"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      </button>

      {showHint ? (
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-tr-xl rounded-b-lg rounded-tl-sm border border-f1-border border-t-2 border-t-f1-red bg-f1-surface p-3 text-left text-xs text-f1-text-secondary shadow-xl dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-200 dark:shadow-2xl">
          <p className="font-display font-black text-f1-text uppercase dark:text-white">
            {t.pwa.installTitle}
          </p>
          <p className="mt-1 leading-relaxed text-f1-text-muted dark:text-zinc-400">
            {isIosSafari ? t.pwa.iosInstallHint : t.pwa.browserInstallHint}
          </p>
        </div>
      ) : null}
    </div>
  );
}
