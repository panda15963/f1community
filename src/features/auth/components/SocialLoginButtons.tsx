"use client";

import { useEffect, useState } from "react";
import { usePwa } from "@/lib/pwa/pwaClient";
import { setFavoriteTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { setAuthUser } from "../hooks/useAuth";
import {
  NATIVE_OAUTH_FINISHED_EVENT,
  signInWithOAuthProvider,
  signInWithWeb3Wallet,
  type SocialOAuthProvider,
} from "../services/authService";
import type { AuthUser, Web3Chain } from "../types/auth";
import { formatAuthError } from "../utils/formatAuthError";

interface SocialLoginButtonsProps {
  disabled?: boolean;
  nextPath?: string;
  onError?: (message: string) => void;
  onWeb3Success?: (user: AuthUser) => void;
}

export function SocialLoginButtons({
  disabled = false,
  nextPath,
  onError,
  onWeb3Success,
}: SocialLoginButtonsProps) {
  const { isKoreaRegion, t } = useI18n();
  const { isNativeApp } = usePwa();
  const [loadingProvider, setLoadingProvider] =
    useState<SocialOAuthProvider | null>(null);
  const [loadingWallet, setLoadingWallet] = useState<Web3Chain | null>(null);

  useEffect(() => {
    if (!loadingProvider) return;
    const resetLoading = () => setLoadingProvider(null);
    window.addEventListener(NATIVE_OAUTH_FINISHED_EVENT, resetLoading);
    return () => {
      window.removeEventListener(NATIVE_OAUTH_FINISHED_EVENT, resetLoading);
    };
  }, [loadingProvider]);

  const isKorea = isKoreaRegion;
  const isBusy =
    disabled || loadingProvider !== null || loadingWallet !== null;

  const handleOAuth = async (provider: SocialOAuthProvider) => {
    if (isBusy) return;
    setLoadingProvider(provider);

    const targetPath =
      nextPath ??
      (typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`
        : "/");
    const safeTarget =
      targetPath.startsWith("/login") || targetPath.startsWith("/signup")
        ? "/"
        : targetPath;

    const result = await signInWithOAuthProvider(provider, safeTarget);
    if (result.error) {
      setLoadingProvider(null);
      onError?.(result.error);
    }
  };

  const handleWeb3SignIn = async (chain: Web3Chain) => {
    if (isBusy) return;
    setLoadingWallet(chain);

    const result = await signInWithWeb3Wallet(chain);
    setLoadingWallet(null);

    if (result.error) {
      const formatted = formatAuthError(result.error, t.auth);
      onError?.(formatted.text);
      return;
    }

    if (result.data) {
      setAuthUser(result.data);
      if (result.data.favoriteTeamId) {
        setFavoriteTeamFlair(result.data.favoriteTeamId);
      }
      onWeb3Success?.(result.data);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="relative flex items-center py-0.5">
        <div className="flex-1 border-t border-f1-border" />
        <span className="px-2.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
          {t.auth.orContinueWith}
        </span>
        <div className="flex-1 border-t border-f1-border" />
      </div>

      <div className="space-y-2">
        {/* Google OAuth (Global + Korea) */}
        <button
          type="button"
          disabled={isBusy}
          onClick={() => void handleOAuth("google")}
          className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-md border border-f1-border bg-f1-surface px-4 py-2 text-xs font-bold text-f1-text shadow-xs transition-colors hover:border-f1-border-strong hover:bg-f1-surface-hover disabled:cursor-not-allowed disabled:opacity-60 dark:bg-f1-bg-alt dark:hover:bg-f1-chip"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.09A12 12 0 0 0 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.27a12 12 0 0 0 0 10.76l4.01-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.09c.95-2.84 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>
            {loadingProvider === "google" ? "..." : t.auth.continueWithGoogle}
          </span>
        </button>

        {/* Kakao OAuth (Korea locale only) */}
        {isKorea ? (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleOAuth("kakao")}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-md border border-[#e5ce00] bg-[#FEE500] px-4 py-2 text-xs font-bold text-[#191919] shadow-xs transition-colors hover:bg-[#f5dc00] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 3C6.48 3 2 6.58 2 11c0 2.83 1.84 5.31 4.61 6.73l-1.17 4.3a.45.45 0 0 0 .68.49l5.02-3.33c.28.02.57.04.86.04 5.52 0 10-3.58 10-8.23C22 6.58 17.52 3 12 3z" />
            </svg>
            <span>
              {loadingProvider === "kakao" ? "..." : t.auth.continueWithKakao}
            </span>
          </button>
        ) : null}
      </div>

      {/* Web3 Crypto Wallets (Browser extensions: Ethereum SIWE + Solana SIWS; hidden inside native WebView) */}
      {!isNativeApp ? (
        <>
          <div className="relative flex items-center pt-1">
            <div className="flex-1 border-t border-f1-border" />
            <span className="px-2.5 font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              {t.auth.orWeb3Wallet}
            </span>
            <div className="flex-1 border-t border-f1-border" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleWeb3SignIn("ethereum")}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-f1-border bg-f1-surface px-3 py-2 text-xs font-bold text-f1-text shadow-xs transition-colors hover:border-[#627EEA] hover:bg-[#627EEA]/10 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-f1-bg-alt"
            >
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path d="M12 2L5.5 12.2L12 16L18.5 12.2L12 2Z" fill="#627EEA" />
                <path
                  d="M12 2L5.5 12.2L12 16V2Z"
                  fill="#8C9EFF"
                  fillOpacity="0.65"
                />
                <path d="M12 17.4L5.5 13.6L12 22L18.5 13.6L12 17.4Z" fill="#627EEA" />
                <path
                  d="M12 17.4L5.5 13.6L12 22V17.4Z"
                  fill="#8C9EFF"
                  fillOpacity="0.65"
                />
              </svg>
              <span className="truncate">
                {loadingWallet === "ethereum"
                  ? t.auth.walletConnecting
                  : t.auth.continueWithEthereum}
              </span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleWeb3SignIn("solana")}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-f1-border bg-f1-surface px-3 py-2 text-xs font-bold text-f1-text shadow-xs transition-colors hover:border-[#9945FF] hover:bg-[#9945FF]/10 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-f1-bg-alt"
            >
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M5.5 16.5L7.6 14.3H18.5L16.4 16.5H5.5Z"
                  fill="#14F195"
                />
                <path
                  d="M5.5 7.5L7.6 9.7H18.5L16.4 7.5H5.5Z"
                  fill="#9945FF"
                />
                <path
                  d="M7.6 10.9L5.5 13.1H16.4L18.5 10.9H7.6Z"
                  fill="#00C2FF"
                />
              </svg>
              <span className="truncate">
                {loadingWallet === "solana"
                  ? t.auth.walletConnecting
                  : t.auth.continueWithSolana}
              </span>
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
