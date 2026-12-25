"use client";

import { Suspense, type ReactNode } from "react";
import { CapacitorBridge } from "@/components/capacitor/CapacitorBridge";
import { PwaInstallBanner } from "@/components/pwa/PwaInstallBanner";
import { SpotifyTopRadio } from "@/components/spotify/SpotifyTopRadio";
import { AuthModal } from "@/features/auth/components/AuthModal";
import { AuthVerifiedToast } from "@/features/auth/components/AuthVerifiedToast";
import { SessionIdleGuard } from "@/features/auth/components/SessionIdleGuard";
import { LocaleSyncEffect } from "@/stores/localeStore";
import { ThemeSyncEffect } from "@/stores/themeStore";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <>
      <ThemeSyncEffect />
      <LocaleSyncEffect />
      <CapacitorBridge />
      {children}
      <Suspense fallback={null}>
        <AuthModal />
      </Suspense>
      <AuthVerifiedToast />
      <SessionIdleGuard />
      <Suspense fallback={null}>
        <SpotifyTopRadio />
      </Suspense>
      <PwaInstallBanner />
    </>
  );
}
