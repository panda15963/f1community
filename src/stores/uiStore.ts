"use client";

import { useSyncExternalStore } from "react";

export type AuthModalMode = "login" | "signup" | "forgot";

interface UiSnapshot {
  isMobileMenuOpen: boolean;
  isAuthModalOpen: boolean;
  authModalMode: AuthModalMode;
}

let state: UiSnapshot = {
  isMobileMenuOpen: false,
  isAuthModalOpen: false,
  authModalMode: "login",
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
  openAuthModal(mode: AuthModalMode = "login") {
    state = {
      ...state,
      isMobileMenuOpen: false,
      isAuthModalOpen: true,
      authModalMode: mode,
    };
    emitChange();
  },
  setAuthModalMode(mode: AuthModalMode) {
    if (state.authModalMode === mode) return;
    state = { ...state, authModalMode: mode };
    emitChange();
  },
  closeAuthModal() {
    if (!state.isAuthModalOpen) return;
    state = { ...state, isAuthModalOpen: false };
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
