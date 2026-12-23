"use client";

import { Capacitor } from "@capacitor/core";

export interface ExportTextFileOptions {
  filename: string;
  content: string;
  mimeType: string;
  shareTitle?: string;
}

/**
 * Downloads a text file (.ics, .csv, etc.) in standard web browsers via Blob URL,
 * and uses native Capacitor Filesystem + Share sheet in Android/iOS apps
 * (since Android WebView ignores blob: anchor downloads).
 */
export async function exportTextFile({
  filename,
  content,
  mimeType,
  shareTitle,
}: ExportTextFileOptions): Promise<void> {
  if (typeof window === "undefined") return;

  const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, "_");

  if (
    Capacitor.isNativePlatform() &&
    Capacitor.isPluginAvailable("Filesystem") &&
    Capacitor.isPluginAvailable("Share")
  ) {
    try {
      const [{ Filesystem, Directory, Encoding }, { Share }] =
        await Promise.all([
          import("@capacitor/filesystem"),
          import("@capacitor/share"),
        ]);

      await Filesystem.writeFile({
        path: safeFilename,
        data: content,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });

      const { uri } = await Filesystem.getUri({
        path: safeFilename,
        directory: Directory.Cache,
      });

      await Share.share({
        title: shareTitle ?? safeFilename,
        files: [uri],
        dialogTitle: shareTitle ?? safeFilename,
      });
      return;
    } catch {
      // User dismissed share sheet or plugin unavailable — do not throw
      return;
    }
  }

  // Web / PWA standard Blob download
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = safeFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
