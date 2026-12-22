"use client";

import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { useTheme } from "@/stores/themeStore";

/**
 * Runtime bridge for native Android/iOS shells powered by Capacitor.
 * Safely no-ops when running in a standard desktop or mobile web browser.
 */
export function CapacitorBridge() {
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

  return null;
}
