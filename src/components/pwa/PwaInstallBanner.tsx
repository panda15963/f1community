"use client";

import { usePwa } from "@/lib/pwa/pwaClient";
import { useI18n } from "@/stores/localeStore";

/**
 * Displays a compact top banner only when the device loses network connectivity.
 * App installation is handled via the top-menu PwaInstallButton rather than a popup.
 */
export function PwaInstallBanner() {
  const { t } = useI18n();
  const { isOnline } = usePwa();

  if (isOnline) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-50 bg-f1-red px-4 py-1.5 text-center font-display text-xs font-bold tracking-wider text-white uppercase shadow-md">
      {t.pwa.offlineBanner}
    </div>
  );
}
