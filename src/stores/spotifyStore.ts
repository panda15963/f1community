"use client";

import { useSyncExternalStore } from "react";
import {
  F1_CURATED_SPOTIFY_PRESETS,
  type SpotifyEmbedItem,
} from "@/lib/spotify/spotifyUtils";

interface SpotifyUiSnapshot {
  isCollapsed: boolean;
  isPickerOpen: boolean;
  activeItem: SpotifyEmbedItem;
  recentCustom: SpotifyEmbedItem[];
}

const CUSTOM_STORAGE_KEY = "f1-spotify-custom-items";

const DEFAULT_SNAPSHOT: SpotifyUiSnapshot = {
  isCollapsed: false,
  isPickerOpen: false,
  activeItem: F1_CURATED_SPOTIFY_PRESETS[0],
  recentCustom: [],
};

let snapshot: SpotifyUiSnapshot = DEFAULT_SNAPSHOT;
let initialized = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  try {
    const raw = window.localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SpotifyEmbedItem[];
      if (Array.isArray(parsed)) {
        snapshot = { ...snapshot, recentCustom: parsed.slice(0, 6) };
      }
    }
  } catch {
    // Ignore malformed localStorage
  }

  if (window.location.search.includes("spotify=connected")) {
    snapshot = { ...snapshot, isCollapsed: false, isPickerOpen: true };
  } else if (window.matchMedia("(max-width: 767px)").matches) {
    // On mobile web / Capacitor / PWA apps, start collapsed as a compact FAB
    // so it never crowds or covers MobileBottomNav on first load.
    snapshot = { ...snapshot, isCollapsed: true, isPickerOpen: false };
  }
}

function subscribe(listener: () => void) {
  ensureInitialized();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): SpotifyUiSnapshot {
  ensureInitialized();
  return snapshot;
}

function getServerSnapshot(): SpotifyUiSnapshot {
  return DEFAULT_SNAPSHOT;
}

export const spotifyStoreActions = {
  toggleCollapse() {
    ensureInitialized();
    const nextCollapsed = !snapshot.isCollapsed;
    snapshot = {
      ...snapshot,
      isCollapsed: nextCollapsed,
      isPickerOpen: nextCollapsed ? false : snapshot.isPickerOpen,
    };
    emit();
  },
  expand() {
    ensureInitialized();
    snapshot = { ...snapshot, isCollapsed: false };
    emit();
  },
  openPicker() {
    ensureInitialized();
    snapshot = {
      ...snapshot,
      isCollapsed: false,
      isPickerOpen: true,
    };
    emit();
  },
  togglePicker() {
    ensureInitialized();
    snapshot = {
      ...snapshot,
      isCollapsed: false,
      isPickerOpen: !snapshot.isPickerOpen,
    };
    emit();
  },
  closePicker() {
    ensureInitialized();
    if (!snapshot.isPickerOpen) return;
    snapshot = { ...snapshot, isPickerOpen: false };
    emit();
  },
  selectItem(item: SpotifyEmbedItem, keepPickerOpen = false) {
    ensureInitialized();
    snapshot = {
      ...snapshot,
      activeItem: item,
      isCollapsed: false,
      isPickerOpen: keepPickerOpen ? snapshot.isPickerOpen : false,
    };
    emit();
  },
  addCustomItem(item: SpotifyEmbedItem) {
    ensureInitialized();
    const deduped = [
      item,
      ...snapshot.recentCustom.filter(
        (existing) => !(existing.type === item.type && existing.id === item.id)
      ),
    ].slice(0, 6);

    snapshot = {
      ...snapshot,
      activeItem: item,
      recentCustom: deduped,
      isCollapsed: false,
      isPickerOpen: false,
    };

    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(deduped));
      } catch {
        // Ignore storage errors
      }
    }
    emit();
  },
};

export function useSpotifyStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    ...state,
    ...spotifyStoreActions,
  };
}
