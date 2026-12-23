"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { setAuthUser } from "@/features/auth/hooks/useAuth";
import {
  fetchEnrichedAuthUser,
  NATIVE_OAUTH_FINISHED_EVENT,
  supportsNativeInAppOAuth,
} from "@/features/auth/services/authService";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { setFavoriteTeamFlair } from "@/stores/flairStore";
import { useTheme } from "@/stores/themeStore";
import { uiStoreActions } from "@/stores/uiStore";

const HANDLED_DEEP_LINK_KEY = "f1community.handledAuthDeepLink";

function sanitizeAppNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

/**
 * Runtime bridge for native Android/iOS shells powered by Capacitor.
 * Safely no-ops when running in a standard desktop or mobile web browser.
 */
export function CapacitorBridge() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let active = true;

    async function hideNativeSplash() {
      try {
        const { SplashScreen } = await import("@capacitor/splash-screen");
        if (active) await SplashScreen.hide();
      } catch {
        // Ignore if plugin is unavailable
      }
    }

    void hideNativeSplash();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!supportsNativeInAppOAuth()) {
      return;
    }

    let active = true;
    let removeUrlListener: (() => Promise<void>) | null = null;

    async function handleAuthDeepLink(rawUrl: string) {
      if (!active || !rawUrl) return;

      let parsed: URL;
      try {
        parsed = new URL(rawUrl);
      } catch {
        return;
      }

      if (
        parsed.protocol !== "com.f1community.app:" ||
        parsed.host !== "auth"
      ) {
        return;
      }

      // Deduplicate in case getLaunchUrl() returns an already-consumed intent after reload
      try {
        if (window.sessionStorage.getItem(HANDLED_DEEP_LINK_KEY) === rawUrl) {
          return;
        }
        window.sessionStorage.setItem(HANDLED_DEEP_LINK_KEY, rawUrl);
      } catch {
        // Ignore storage restrictions
      }

      if (
        Capacitor.getPlatform() === "ios" &&
        Capacitor.isPluginAvailable("Browser")
      ) {
        try {
          const { Browser } = await import("@capacitor/browser");
          await Browser.close();
        } catch {
          // Ignore if browser sheet is already dismissed
        }
      }

      // 1. Supabase OAuth callback (Google / Kakao login & account linking)
      // Exchange the PKCE code directly in the WebView via fetch() instead of
      // navigating to /auth/callback, because Capacitor's WebViewLocalServer
      // HttpURLConnection proxy drops Set-Cookie headers on 302 redirects.
      if (parsed.pathname === "/callback") {
        const code = parsed.searchParams.get("code");
        const flow = parsed.searchParams.get("flow") || "oauth";
        const next = sanitizeAppNextPath(parsed.searchParams.get("next"));

        if (code) {
          try {
            const supabase = createSupabaseBrowserClient();
            const { data, error } =
              await supabase.auth.exchangeCodeForSession(code);

            if (!error && data.user) {
              const enriched = await fetchEnrichedAuthUser(data.user);
              setAuthUser(enriched);
              if (enriched.favoriteTeamId) {
                setFavoriteTeamFlair(enriched.favoriteTeamId);
              }
              uiStoreActions.closeAuthModal();
              window.dispatchEvent(new CustomEvent(NATIVE_OAUTH_FINISHED_EVENT));

              const linkedCount = data.user.identities?.length ?? 0;
              const destPath =
                flow === "oauth" && linkedCount >= 2
                  ? `${next}${next.includes("?") ? "&" : "?"}auth=linked`
                  : next;
              router.push(destPath);
              router.refresh();
              return;
            }
          } catch {
            // Fall through and reset button loading state
          }
        }

        window.dispatchEvent(new CustomEvent(NATIVE_OAUTH_FINISHED_EVENT));
        return;
      }

      // 2. Spotify OAuth handoff callback
      // Use fetch() with ?format=json so Set-Cookie is applied directly to the
      // WebView cookie jar without triggering WebViewLocalServer's 302 HTML proxy.
      if (parsed.pathname === "/spotify") {
        const token = parsed.searchParams.get("token");
        if (token) {
          try {
            const res = await fetch(
              `/api/spotify/complete?token=${encodeURIComponent(token)}&format=json`,
              { credentials: "same-origin", cache: "no-store" }
            );
            window.dispatchEvent(new CustomEvent(NATIVE_OAUTH_FINISHED_EVENT));
            if (res.ok) {
              router.push("/?spotify=connected");
              router.refresh();
              return;
            }
          } catch {
            // Fall through and reset button loading state
          }
        }
        window.dispatchEvent(new CustomEvent(NATIVE_OAUTH_FINISHED_EVENT));
      }
    }

    async function registerDeepLinkHandler() {
      try {
        const { App } = await import("@capacitor/app");
        const handle = await App.addListener("appUrlOpen", ({ url }) => {
          void handleAuthDeepLink(url);
        });
        if (!active) {
          await handle.remove();
          return;
        }
        removeUrlListener = () => handle.remove();

        // Also recover cold-start deep links if Android killed the activity during OAuth
        const launch = await App.getLaunchUrl();
        if (launch?.url) {
          void handleAuthDeepLink(launch.url);
        }
      } catch {
        // Ignore if App plugin is unavailable
      }
    }

    void registerDeepLinkHandler();

    return () => {
      active = false;
      if (removeUrlListener) {
        void removeUrlListener();
      }
    };
  }, [router]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let active = true;

    async function syncStatusBarTheme() {
      try {
        const { StatusBar, Style } = await import("@capacitor/status-bar");
        if (!active) return;

        const isDark = resolvedTheme === "dark";
        await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
        if (Capacitor.getPlatform() === "android") {
          await StatusBar.setBackgroundColor({
            color: isDark ? "#15151E" : "#EAE8E3",
          });
        }
      } catch {
        // Ignore if status bar plugin is unavailable
      }
    }

    void syncStatusBarTheme();

    return () => {
      active = false;
    };
  }, [resolvedTheme]);

  // Open external / target="_blank" links inside an in-app Chrome Custom Tab
  // instead of escaping to an external browser window.
  useEffect(() => {
    if (
      !Capacitor.isNativePlatform() ||
      !Capacitor.isPluginAvailable("Browser")
    ) {
      return;
    }

    const handleExternalLinkClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      const target = event.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("intent:")
      ) {
        return;
      }

      let parsed: URL;
      try {
        parsed = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return;
      }

      const isExternalOrigin = parsed.origin !== window.location.origin;
      const isBlankTarget = anchor.target === "_blank";
      if (!isExternalOrigin && !isBlankTarget) return;

      // Let SpotifyTopRadio's own handler manage /api/spotify/login
      if (!isExternalOrigin && parsed.pathname === "/api/spotify/login") {
        return;
      }

      event.preventDefault();
      void import("@capacitor/browser")
        .then(({ Browser }) =>
          Browser.open({
            url: parsed.toString(),
            toolbarColor: "#15151E",
            presentationStyle: "popover",
          })
        )
        .catch(() => {
          // Ignore if browser sheet cannot be opened
        });
    };

    document.addEventListener("click", handleExternalLinkClick, true);
    return () => {
      document.removeEventListener("click", handleExternalLinkClick, true);
    };
  }, []);

  // Navigate to the target F1 route inside the app when a native notification is tapped
  useEffect(() => {
    if (
      !Capacitor.isNativePlatform() ||
      !Capacitor.isPluginAvailable("LocalNotifications")
    ) {
      return;
    }

    let active = true;
    let removeNotifListener: (() => Promise<void>) | null = null;

    async function registerNotificationTap() {
      try {
        const { LocalNotifications } = await import(
          "@capacitor/local-notifications"
        );
        const handle = await LocalNotifications.addListener(
          "localNotificationActionPerformed",
          (action) => {
            const extraUrl = (
              action.notification.extra as { url?: unknown } | undefined
            )?.url;
            if (typeof extraUrl === "string") {
              router.push(sanitizeAppNextPath(extraUrl));
            }
          }
        );
        if (!active) {
          await handle.remove();
          return;
        }
        removeNotifListener = () => handle.remove();
      } catch {
        // Ignore if plugin is unavailable
      }
    }

    void registerNotificationTap();

    return () => {
      active = false;
      if (removeNotifListener) {
        void removeNotifListener();
      }
    };
  }, [router]);

  return null;
}
