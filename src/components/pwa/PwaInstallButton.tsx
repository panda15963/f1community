"use client";

import { useEffect, useRef, useState } from "react";
import {
  ANDROID_APK_DOWNLOAD_URL,
  openCurrentPageInAndroidChrome,
  usePwa,
} from "@/lib/pwa/pwaClient";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

interface PwaInstallButtonProps {
  size?: "sm" | "md";
  className?: string;
}

export function PwaInstallButton({
  size = "sm",
  className,
}: PwaInstallButtonProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const {
    canInstall,
    isAndroid,
    isNativeApp,
    isIosSafari,
    isInAppBrowser,
    isStandalone,
    promptInstall,
  } = usePwa();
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

  // Hide inside the installed native Android/iOS Capacitor app
  if (isNativeApp) return null;

  const hintText = isAndroid
    ? t.pwa.apkInstallHint
    : isStandalone
      ? t.pwa.alreadyInstalledHint
      : isInAppBrowser
        ? t.pwa.inAppInstallHint
        : isIosSafari
          ? t.pwa.iosInstallHint
          : t.pwa.browserInstallHint;

  const handleClick = async () => {
    // On desktop/non-Android, trigger native PWA install prompt if available
    if (!isAndroid && canInstall) {
      const accepted = await promptInstall();
      if (accepted) return;
    }
    setShowHint((prev) => !prev);
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => void handleClick()}
        title={t.pwa.installTitle}
        aria-label={t.pwa.installButton}
        aria-expanded={showHint}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-surface text-f1-text-secondary transition-colors hover:border-f1-red hover:text-f1-text dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-200 dark:hover:text-white",
          size === "md" ? "h-9 w-9" : "h-7 w-7"
        )}
      >
        <svg
          className={cn("text-f1-red", size === "md" ? "h-4 w-4" : "h-3.5 w-3.5")}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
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
        <div className="fixed inset-x-4 top-[2.75rem] z-50 rounded-tr-xl rounded-b-lg rounded-tl-sm border border-f1-border border-t-2 border-t-f1-red bg-f1-surface p-3.5 text-left text-xs text-f1-text-secondary shadow-xl sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-72 sm:p-3 dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-200 dark:shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <p className="font-display font-black text-f1-text uppercase dark:text-white">
              {t.pwa.installTitle}
            </p>
            <button
              type="button"
              onClick={() => setShowHint(false)}
              aria-label={t.nav.closeMenu}
              className="text-f1-text-muted hover:text-f1-text dark:text-zinc-400 dark:hover:text-white"
            >
              ✕
            </button>
          </div>

          {isAndroid ? (
            <div className="mt-2.5 space-y-2">
              <a
                href={ANDROID_APK_DOWNLOAD_URL}
                download="F1Community.apk"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-f1-red px-3 py-2 font-display text-xs font-black tracking-wider text-white uppercase transition-colors hover:bg-f1-red-hover"
              >
                <span>⬇</span>
                <span>{t.pwa.apkDownloadButton}</span>
              </a>
              <p className="text-[11px] leading-relaxed text-f1-text-muted dark:text-zinc-300">
                {hintText}
              </p>
              {canInstall ? (
                <button
                  type="button"
                  onClick={() => void promptInstall()}
                  className="inline-flex w-full cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-display text-[11px] font-bold text-f1-text transition-colors hover:border-f1-red dark:border-f1-carbon-border dark:bg-f1-carbon-deep dark:text-zinc-200"
                >
                  {isKo ? "또는 웹 앱(PWA)으로 바로 추가" : "Or install lightweight Web App (PWA)"}
                </button>
              ) : isInAppBrowser ? (
                <button
                  type="button"
                  onClick={openCurrentPageInAndroidChrome}
                  className="inline-flex w-full cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-display text-[11px] font-bold text-f1-text transition-colors hover:border-f1-red dark:border-f1-carbon-border dark:bg-f1-carbon-deep dark:text-zinc-200"
                >
                  {isKo ? "Chrome 브라우저로 열기 →" : "Open in Chrome →"}
                </button>
              ) : null}
            </div>
          ) : (
            <p className="mt-1.5 leading-relaxed text-f1-text-muted dark:text-zinc-300">
              {hintText}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
