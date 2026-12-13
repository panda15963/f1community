"use client";

import { useSyncExternalStore } from "react";

interface UiSnapshot {
  isMobileMenuOpen: boolean;
}

let state: UiSnapshot = {
  isMobileMenuOpen: false,
};

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): UiSnapshot {
  return state;
}

export const uiStoreActions = {
  toggleMobileMenu() {
    state = { ...state, isMobileMenuOpen: !state.isMobileMenuOpen };
    emitChange();
  },
  closeMobileMenu() {
    if (!state.isMobileMenuOpen) return;
    state = { ...state, isMobileMenuOpen: false };
    emitChange();
  },
};

export function useUiStore() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return {
    ...snapshot,
    ...uiStoreActions,
  };
}
