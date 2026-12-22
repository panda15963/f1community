"use client";

import { Capacitor } from "@capacitor/core";
import { useSyncExternalStore } from "react";

export const ANDROID_APK_DOWNLOAD_URL =
  process.env.NEXT_PUBLIC_ANDROID_APK_URL?.trim() ||
  "/downloads/F1Community.apk";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    __f1DeferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

/**
 * Synchronous inline <head> script that captures `beforeinstallprompt` even if
 * the browser fires it before React hydrates and registers its React listeners.
 */
export const PWA_INSTALL_CAPTURE_SCRIPT = `(function(){try{window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__f1DeferredInstallPrompt=e;});window.addEventListener('appinstalled',function(){window.__f1DeferredInstallPrompt=null;});}catch(e){}})();`;

export type PushPermissionState = "unsupported" | "default" | "granted" | "denied";

interface PwaSnapshot {
  canInstall: boolean;
  isAndroid: boolean;
  isNativeApp: boolean;
  isIosSafari: boolean;
  isInAppBrowser: boolean;
  isStandalone: boolean;
  isDismissed: boolean;
  isOnline: boolean;
  pushPermission: PushPermissionState;
  isPushSubscribed: boolean;
}

const DISMISS_KEY = "f1-pwa-install-dismissed";

const SERVER_SNAPSHOT: PwaSnapshot = {
  canInstall: false,
  isAndroid: false,
  isNativeApp: false,
  isIosSafari: false,
  isInAppBrowser: false,
  isStandalone: false,
  isDismissed: true,
  isOnline: true,
  pushPermission: "unsupported",
  isPushSubscribed: false,
};

let snapshot: PwaSnapshot = SERVER_SNAPSHOT;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let initialized = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function updateSnapshot(partial: Partial<PwaSnapshot>) {
  snapshot = { ...snapshot, ...partial };
  emit();
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const output = new Uint8Array(new ArrayBuffer(rawData.length));
  for (let i = 0; i < rawData.length; i += 1) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}

function detectInAppBrowser(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const referrer = typeof document !== "undefined" ? document.referrer : "";
  return (
    /KAKAOTALK|Instagram|FBAN|FBAV|NAVER|DaumApps|Line\/|BAND|wv\)/i.test(ua) ||
    referrer.startsWith("android-app://")
  );
}

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  // Android Custom Tabs / in-app WebViews can match standalone media queries even though they are not installed PWAs
  if (detectInAppBrowser()) return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    Boolean(nav.standalone)
  );
}

function detectIosSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && (window.navigator.maxTouchPoints ?? 0) > 1);
  const isSafari =
    /Safari/.test(ua) &&
    !/CriOS|FxiOS|EdgiOS|KAKAOTALK|Instagram|FBAN|FBAV|NAVER|Line/i.test(ua);
  return isIos && isSafari;
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  let isDismissed = false;
  try {
    isDismissed = window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    isDismissed = false;
  }

  const pushPermission: PushPermissionState =
    "Notification" in window
      ? (Notification.permission as PushPermissionState)
      : "unsupported";

  const preCapturedPrompt = window.__f1DeferredInstallPrompt ?? null;
  if (preCapturedPrompt) {
    deferredPrompt = preCapturedPrompt;
  }

  let isNativeApp = false;
  try {
    isNativeApp = Capacitor.isNativePlatform();
  } catch {
    isNativeApp = false;
  }

  snapshot = {
    canInstall: Boolean(deferredPrompt),
    isAndroid: /Android/i.test(window.navigator.userAgent),
    isNativeApp,
    isIosSafari: detectIosSafari(),
    isInAppBrowser: detectInAppBrowser(),
    isStandalone: isNativeApp || detectStandalone(),
    isDismissed,
    isOnline: window.navigator.onLine,
    pushPermission,
    isPushSubscribed: pushPermission === "granted",
  };

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    window.__f1DeferredInstallPrompt = deferredPrompt;
    updateSnapshot({ canInstall: true });
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    window.__f1DeferredInstallPrompt = null;
    updateSnapshot({ canInstall: false, isStandalone: true, isDismissed: true });
  });

  window.addEventListener("online", () => updateSnapshot({ isOnline: true }));
  window.addEventListener("offline", () => updateSnapshot({ isOnline: false }));

  if ("serviceWorker" in navigator) {
    const isProd = process.env.NODE_ENV === "production";

    if (!isProd) {
      // Unregister stale dev Service Workers & clear cached Next.js dev chunks
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          Promise.all(registrations.map((reg) => reg.unregister()))
        )
        .catch(() => {});

      if ("caches" in window) {
        caches
          .keys()
          .then((keys) =>
            Promise.all(
              keys
                .filter((key) => key.startsWith("f1community-"))
                .map((key) => caches.delete(key))
            )
          )
          .catch(() => {});
      }
    } else {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then(async (registration) => {
          if ("pushManager" in registration) {
            const existing = await registration.pushManager.getSubscription();
            if (existing) {
              updateSnapshot({ isPushSubscribed: true });
            }
          }
        })
        .catch(() => {
          // Service worker registration may fail on non-HTTPS origins
        });
    }
  }
}

function subscribe(listener: () => void) {
  ensureInitialized();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): PwaSnapshot {
  ensureInitialized();
  return snapshot;
}

function getServerSnapshot(): PwaSnapshot {
  return SERVER_SNAPSHOT;
}

export async function promptPwaInstall(): Promise<boolean> {
  const promptEvent =
    deferredPrompt ??
    (typeof window !== "undefined"
      ? window.__f1DeferredInstallPrompt ?? null
      : null);
  if (!promptEvent) return false;
  await promptEvent.prompt();
  const choice = await promptEvent.userChoice;
  deferredPrompt = null;
  if (typeof window !== "undefined") {
    window.__f1DeferredInstallPrompt = null;
  }
  updateSnapshot({
    canInstall: false,
    isDismissed: choice.outcome === "accepted",
  });
  return choice.outcome === "accepted";
}

/**
 * Triggers direct download of the signed Android APK package.
 */
export function downloadAndroidApk() {
  if (typeof document === "undefined") return;
  const link = document.createElement("a");
  link.href = ANDROID_APK_DOWNLOAD_URL;
  link.download = "F1Community.apk";
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Builds an Android Chrome Intent URI so users trapped in KakaoTalk / Custom Tabs
 * can jump straight into the full Chrome browser where PWA installation is enabled.
 */
export function openCurrentPageInAndroidChrome() {
  if (typeof window === "undefined") return;
  const { host, pathname, search, hash } = window.location;
  const intentUrl = `intent://${host}${pathname}${search}${hash}#Intent;scheme=https;package=com.android.chrome;end`;
  window.location.href = intentUrl;
}

export function dismissPwaInstallBanner() {
  try {
    window.localStorage.setItem(DISMISS_KEY, "1");
  } catch {
    // Ignore storage errors
  }
  updateSnapshot({ isDismissed: true });
}

export async function enablePushNotifications(
  title: string,
  body: string
): Promise<{ ok: boolean; reason?: string }> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return { ok: false, reason: "unsupported" };
  }

  const permission = await Notification.requestPermission();
  updateSnapshot({ pushPermission: permission as PushPermissionState });

  if (permission !== "granted") {
    return { ok: false, reason: permission };
  }

  let subscribed = false;

  if ("serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

      if (vapidKey && "pushManager" in registration) {
        let subscription = await registration.pushManager.getSubscription();
        if (!subscription) {
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidKey),
          });
        }

        await fetch("/api/push/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(subscription.toJSON()),
        });
        subscribed = true;
      }

      // Show immediate welcome/test race alert notification
      await registration.showNotification(title, {
        body,
        icon: "/icons/f1-app-icon.svg",
        badge: "/icons/f1-app-icon.svg",
        tag: "f1-community-welcome",
        data: { url: "/races" },
      });
      subscribed = true;
    } catch {
      // Fallback to basic Notification API
      new Notification(title, { body, icon: "/icons/f1-app-icon.svg" });
      subscribed = true;
    }
  } else {
    new Notification(title, { body, icon: "/icons/f1-app-icon.svg" });
    subscribed = true;
  }

  updateSnapshot({ isPushSubscribed: subscribed });
  return { ok: true };
}

export function usePwa() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    ...state,
    promptInstall: promptPwaInstall,
    dismissBanner: dismissPwaInstallBanner,
    enablePush: enablePushNotifications,
  };
}
