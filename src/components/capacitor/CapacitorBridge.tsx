"use client";

import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";

/**
 * Runtime bridge for native Android/iOS shells powered by Capacitor.
 * Safely no-ops when running in a standard desktop or mobile web browser.
 */
export function CapacitorBridge() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let active = true;

    async function initNativeShell() {
      try {
        const [{ StatusBar, Style }, { SplashScreen }] = await Promise.all([
          import("@capacitor/status-bar"),
          import("@capacitor/splash-screen"),
        ]);

        if (!active) return;

        await StatusBar.setStyle({ style: Style.Dark });
        if (Capacitor.getPlatform() === "android") {
          await StatusBar.setOverlaysWebView({ overlay: false });
          await StatusBar.setBackgroundColor({ color: "#15151E" });
        }
        await SplashScreen.hide();
      } catch {
        // Ignore if native plugins are unavailable in preview
      }
    }

    void initNativeShell();

    return () => {
      active = false;
    };
  }, []);

  return null;
}
