"use client";

import { useState } from "react";
import {
  ANDROID_APK_DOWNLOAD_URL,
  openCurrentPageInAndroidChrome,
  usePwa,
} from "@/lib/pwa/pwaClient";
import { useI18n } from "@/stores/localeStore";

/**
 * Displays:
 * 1. Top offline status banner when connectivity is lost.
 * 2. Dismissible floating App Install bar on mobile & tablet (< lg) above the bottom nav.
 */
export function PwaInstallBanner() {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const {
    isOnline,
    canInstall,
    isAndroid,
    isNativeApp,
    isIosSafari,
    isInAppBrowser,
    isStandalone,
    isDismissed,
    promptInstall,
    dismissBanner,
  } = usePwa();
  const [showGuide, setShowGuide] = useState(false);

  const guideText = isInAppBrowser
    ? t.pwa.inAppInstallHint
    : isIosSafari
      ? t.pwa.iosInstallHint
      : t.pwa.browserInstallHint;

  const handleInstallClick = async () => {
    // Priority 1: Warning-free official Chrome / Edge one-tap WebAPK install
    if (canInstall) {
      const accepted = await promptInstall();
      if (accepted) return;
    }
    setShowGuide((prev) => !prev);
  };

  const shouldShowBanner = !isNativeApp && !isStandalone && !isDismissed;

  return (
    <>
      {!isOnline ? (
        <div className="fixed inset-x-0 top-0 z-50 bg-f1-red px-4 pt-[calc(0.375rem+var(--f1-safe-top))] pb-1.5 text-center font-display text-xs font-bold tracking-wider text-white uppercase shadow-md">
          {t.pwa.offlineBanner}
        </div>
      ) : null}

      {shouldShowBanner ? (
        <div
          role="region"
          aria-label={t.pwa.installTitle}
          className="fixed inset-x-3 bottom-[calc(8.5rem+var(--f1-safe-bottom))] z-40 rounded-tr-2xl rounded-b-xl rounded-tl-md border border-f1-border border-t-2 border-t-f1-red bg-f1-surface/95 p-3 shadow-xl backdrop-blur-md md:right-4 md:bottom-20 md:left-auto md:w-96 lg:hidden dark:border-f1-carbon-border dark:bg-f1-carbon/95 dark:shadow-2xl"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-f1-red text-white shadow-xs">
              <svg
                className="h-5 w-5"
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
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-xs font-black tracking-wide text-f1-text uppercase dark:text-white">
                {t.pwa.installTitle}
              </p>
              <p className="mt-0.5 line-clamp-1 text-[11px] text-f1-text-secondary dark:text-zinc-300">
                {t.pwa.installSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="shrink-0 cursor-pointer rounded-md bg-f1-red px-3 py-1.5 font-display text-xs font-black tracking-wider text-white uppercase transition-colors hover:bg-f1-red-hover"
            >
              {t.pwa.installButton}
            </button>

            <button
              type="button"
              onClick={dismissBanner}
              aria-label={t.pwa.dismiss}
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-f1-text-muted transition-colors hover:bg-f1-chip hover:text-f1-text dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              ✕
            </button>
          </div>

          {showGuide ? (
            <div className="mt-2.5 space-y-2 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-[11px] leading-relaxed text-f1-text-secondary dark:border-f1-carbon-border dark:bg-f1-carbon-deep dark:text-zinc-200">
              <p>{guideText}</p>
              {isAndroid ? (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={openCurrentPageInAndroidChrome}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-md bg-f1-red px-2.5 py-1.5 font-display text-[11px] font-black tracking-wider text-white uppercase transition-colors hover:bg-f1-red-hover"
                  >
                    {isKo ? "Chrome으로 열기 →" : "Open in Chrome →"}
                  </button>
                  <a
                    href={ANDROID_APK_DOWNLOAD_URL}
                    download="F1Community.apk"
                    className="inline-flex items-center justify-center rounded-md border border-f1-border bg-f1-surface px-2.5 py-1.5 font-display text-[11px] font-bold text-f1-text hover:border-f1-red dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-200"
                  >
                    .apk
                  </a>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
