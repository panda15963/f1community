"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import {
  openInAppAuthBrowser,
  supportsNativeInAppOAuth,
} from "@/features/auth/services/authService";
import {
  parseSpotifyInput,
  type SpotifyEmbedItem,
} from "@/lib/spotify/spotifyUtils";
import type { SpotifySessionData } from "@/lib/spotify/useSpotifySdk";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

export type PickerTab = "curated" | "custom" | "account";
export type CatalogFilter = "all" | "track" | "playlist" | "show";

interface SpotifyPickerTabsProps {
  tab: PickerTab;
  onChangeTab: (tab: PickerTab) => void;
  activeItem: SpotifyEmbedItem;
  recentCustom: SpotifyEmbedItem[];
  catalogQuery: string;
  onChangeCatalogQuery: (q: string) => void;
  catalogFilter: CatalogFilter;
  onChangeCatalogFilter: (f: CatalogFilter) => void;
  catalogItems: SpotifyEmbedItem[];
  catalogLoading: boolean;
  catalogHasMore: boolean;
  catalogLoadingMore: boolean;
  onLoadMoreCatalog: () => Promise<void>;
  onPickItem: (item: SpotifyEmbedItem) => void;
  onAddCustomItem: (item: SpotifyEmbedItem) => void;
  isAuthenticated: boolean;
  onOpenSignIn: () => void;
  oauthNotice: string | null;
  loadingSession: boolean;
  session: SpotifySessionData | null;
  sdkReady: boolean;
  playlists: SpotifyEmbedItem[];
  onPlayUriViaSdk: (uri: string) => Promise<boolean>;
  onDisconnect: () => Promise<void>;
}

export function SpotifyPickerTabs({
  tab,
  onChangeTab,
  activeItem,
  recentCustom,
  catalogQuery,
  onChangeCatalogQuery,
  catalogFilter,
  onChangeCatalogFilter,
  catalogItems,
  catalogLoading,
  catalogHasMore,
  catalogLoadingMore,
  onLoadMoreCatalog,
  onPickItem,
  onAddCustomItem,
  isAuthenticated,
  onOpenSignIn,
  oauthNotice,
  loadingSession,
  session,
  sdkReady,
  playlists,
  onPlayUriViaSdk,
  onDisconnect,
}: SpotifyPickerTabsProps) {
  const { t } = useI18n();
  const [customUrl, setCustomUrl] = useState("");
  const [customError, setCustomError] = useState<string | null>(null);

  const handleCustomSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseSpotifyInput(customUrl);
    if (!parsed) {
      setCustomError(t.spotify.customInvalid);
      return;
    }
    setCustomError(null);
    onAddCustomItem(parsed);
    setCustomUrl("");
  };

  return (
    <>
      <div className="mb-3 grid grid-cols-3 border-b border-f1-border font-display text-xs font-bold">
        {(
          [
            { id: "curated", label: t.spotify.tabCurated },
            { id: "custom", label: t.spotify.tabCustom },
            { id: "account", label: t.spotify.tabAccount },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onChangeTab(item.id)}
            className={cn(
              "cursor-pointer border-b-2 py-2 transition-colors",
              tab === item.id
                ? "border-[#1DB954] text-emerald-700 dark:text-[#1DB954]"
                : "border-transparent text-f1-text-muted hover:text-f1-text"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: DYNAMIC F1 RADIO CATALOG */}
      {tab === "curated" ? (
        <div className="space-y-2.5">
          <div className="relative">
            <input
              type="text"
              value={catalogQuery}
              onChange={(e) => onChangeCatalogQuery(e.target.value)}
              placeholder={t.spotify.searchPlaceholder}
              className="w-full rounded-lg border border-f1-border bg-f1-bg-alt py-1.5 pr-7 pl-3 text-base text-f1-text placeholder:text-f1-text-muted focus:border-[#1DB954] focus:outline-none sm:text-xs"
            />
            {catalogQuery ? (
              <button
                type="button"
                onClick={() => onChangeCatalogQuery("")}
                aria-label={t.spotify.close}
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-[11px] text-f1-text-muted hover:text-f1-text"
              >
                ✕
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: t.spotify.filterAll },
                { id: "track", label: t.spotify.filterTracks },
                { id: "playlist", label: t.spotify.filterPlaylists },
                { id: "show", label: t.spotify.filterPodcasts },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => onChangeCatalogFilter(chip.id)}
                className={cn(
                  "cursor-pointer rounded-full border px-2.5 py-0.5 font-display text-[11px] font-bold transition-colors",
                  catalogFilter === chip.id
                    ? "border-[#1DB954] bg-[#1DB954] text-black"
                    : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-[#1DB954]/70 hover:text-f1-text"
                )}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="f1-scrollbar-spotify max-h-56 space-y-1.5 overflow-y-auto pr-1.5">
            {catalogLoading && catalogItems.length === 0 ? (
              <p className="py-4 text-center font-mono text-[11px] text-f1-text-muted">
                {t.spotify.loadingMore}
              </p>
            ) : catalogItems.length === 0 ? (
              <p className="py-4 text-center text-xs text-f1-text-muted">
                {t.spotify.noResults}
              </p>
            ) : (
              catalogItems.map((preset) => {
                const isSelected =
                  activeItem.id === preset.id && activeItem.type === preset.type;
                return (
                  <button
                    key={`${preset.type}:${preset.id}`}
                    type="button"
                    onClick={() => onPickItem(preset)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                      isSelected
                        ? "border-[#1DB954] bg-[#1DB954]/10 text-f1-text"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-[#1DB954]/70 hover:text-f1-text"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="shrink-0 rounded bg-f1-chip px-1 py-0.5 font-mono text-[9px] font-bold text-f1-text-muted uppercase">
                          {preset.type === "show"
                            ? "POD"
                            : preset.type.slice(0, 5)}
                        </span>
                        <span className="truncate font-display text-xs font-black text-f1-text">
                          {preset.title}
                        </span>
                      </div>
                      {preset.subtitle ? (
                        <div className="mt-0.5 truncate text-[11px] text-f1-text-muted">
                          {preset.subtitle}
                        </div>
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                        isSelected
                          ? "bg-[#1DB954] text-black"
                          : "text-emerald-700 dark:text-[#1DB954]"
                      )}
                    >
                      {isSelected ? "ON AIR" : "PLAY"}
                    </span>
                  </button>
                );
              })
            )}

            {catalogHasMore ? (
              <button
                type="button"
                disabled={catalogLoadingMore || catalogLoading}
                onClick={() => void onLoadMoreCatalog()}
                className="w-full cursor-pointer rounded-lg border border-f1-border bg-f1-surface py-1.5 font-display text-xs font-bold text-f1-text-secondary transition-colors hover:border-[#1DB954] hover:text-f1-text disabled:cursor-not-allowed disabled:opacity-50"
              >
                {catalogLoadingMore
                  ? t.spotify.loadingMore
                  : `+ ${t.spotify.loadMore}`}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* TAB 2: CUSTOM URL */}
      {tab === "custom" ? (
        <div className="space-y-3">
          <form onSubmit={handleCustomSubmit} className="flex gap-2">
            <input
              type="text"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder={t.spotify.customPlaceholder}
              className="min-w-0 flex-1 rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2 text-base text-f1-text placeholder:text-f1-text-muted focus:border-[#1DB954] focus:outline-none sm:text-xs"
            />
            <Button type="submit" size="sm" className="uppercase">
              {t.spotify.customLoad}
            </Button>
          </form>
          {customError ? (
            <p className="text-xs font-medium text-f1-red">{customError}</p>
          ) : null}

          {recentCustom.length > 0 ? (
            <div className="space-y-1.5">
              <div className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                {t.spotify.recentLinks}
              </div>
              <div className="f1-scrollbar-spotify max-h-36 space-y-1.5 overflow-y-auto pr-1.5">
                {recentCustom.map((item) => (
                  <button
                    key={`${item.type}:${item.id}`}
                    type="button"
                    onClick={() => onPickItem(item)}
                    className="flex w-full cursor-pointer items-center justify-between rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 text-left text-xs hover:border-[#1DB954]"
                  >
                    <span className="truncate font-mono text-[11px] text-f1-text">
                      {item.type}/{item.id}
                    </span>
                    <span className="font-mono text-[10px] text-emerald-700 dark:text-[#1DB954]">
                      ▶
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* TAB 3: MY SPOTIFY */}
      {tab === "account" ? (
        <div className="space-y-3">
          {!isAuthenticated ? (
            <div className="space-y-3 rounded-lg border border-f1-border bg-f1-bg-alt p-4 text-center">
              <div className="space-y-1">
                <div className="font-display text-xs font-black text-f1-text">
                  {t.spotify.signInRequiredTitle}
                </div>
                <p className="text-[11px] leading-relaxed text-f1-text-muted">
                  {t.spotify.signInRequiredBody}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSignIn}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-md bg-f1-red px-4 py-2 font-display text-xs font-black tracking-wider text-white uppercase transition-colors hover:bg-f1-red-hover"
              >
                {t.spotify.signInButton}
              </button>
            </div>
          ) : (
            <>
              {oauthNotice ? (
                <p className="rounded-md border border-f1-red/40 bg-f1-red/10 px-3 py-2 text-[11px] font-medium text-f1-red">
                  {oauthNotice}
                </p>
              ) : null}

              {loadingSession ? (
                <p className="py-3 text-center text-xs text-f1-text-muted">
                  Loading...
                </p>
              ) : session?.connected && session.profile ? (
                <>
                  <div className="flex items-center justify-between rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <span className="text-[10px] text-f1-text-muted">
                        {t.spotify.connectedAs}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-display font-bold text-f1-text">
                          {session.profile.displayName}
                        </span>
                        {session.profile.isPremium ? (
                          <span className="rounded bg-[#1DB954]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-700 dark:bg-[#1DB954]/20 dark:text-[#1DB954]">
                            PREMIUM
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onDisconnect()}
                      className="cursor-pointer rounded border border-f1-border px-2 py-1 text-[11px] font-semibold text-f1-text-secondary hover:border-f1-red hover:text-f1-red"
                    >
                      {t.spotify.disconnectButton}
                    </button>
                  </div>

                  {!session.profile.isPremium ? (
                    <p className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-[11px] text-f1-text-secondary">
                      {t.spotify.sdkPremiumOnly}
                    </p>
                  ) : (
                    <div className="flex items-center justify-between rounded-md border border-[#1DB954]/40 bg-[#1DB954]/10 px-3 py-2 text-[11px]">
                      <span className="font-display font-bold text-emerald-700 dark:text-[#1DB954]">
                        {t.spotify.sdkTitle}:{" "}
                        {sdkReady ? t.spotify.sdkReady : t.spotify.sdkConnecting}
                      </span>
                      {sdkReady ? (
                        <button
                          type="button"
                          onClick={() => void onPlayUriViaSdk(activeItem.uri)}
                          className="cursor-pointer rounded bg-[#1DB954] px-2 py-0.5 font-display text-[10px] font-black text-black uppercase"
                        >
                          {t.spotify.sdkPlaySelected}
                        </button>
                      ) : null}
                    </div>
                  )}

                  <div>
                    <div className="mb-1.5 font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                      {t.spotify.myPlaylists}
                    </div>
                    {playlists.length === 0 ? (
                      <p className="text-xs text-f1-text-muted">
                        {t.spotify.noPlaylists}
                      </p>
                    ) : (
                      <div className="f1-scrollbar-spotify max-h-44 space-y-1.5 overflow-y-auto pr-1.5">
                        {playlists.map((pl) => (
                          <button
                            key={pl.id}
                            type="button"
                            onClick={() => onPickItem(pl)}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-2 text-left text-xs hover:border-[#1DB954]"
                          >
                            <div className="min-w-0">
                              <div className="truncate font-display font-bold text-f1-text">
                                {pl.title}
                              </div>
                              <div className="truncate text-[10px] text-f1-text-muted">
                                {pl.subtitle}
                              </div>
                            </div>
                            <span className="font-mono text-[10px] text-emerald-700 dark:text-[#1DB954]">
                              ▶
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3 text-xs">
                  {session && !session.configured ? (
                    <p className="leading-relaxed text-f1-text-secondary">
                      {t.spotify.unconfiguredNotice}
                    </p>
                  ) : (
                    <a
                      href="/api/spotify/login"
                      onClick={(event) => {
                        if (!supportsNativeInAppOAuth()) return;
                        event.preventDefault();
                        void (async () => {
                          try {
                            const res = await fetch(
                              "/api/spotify/login?native=1&format=json",
                              { cache: "no-store" }
                            );
                            const data = (await res.json()) as {
                              authorizeUrl?: string;
                            };
                            if (data.authorizeUrl) {
                              await openInAppAuthBrowser(data.authorizeUrl);
                            }
                          } catch {
                            window.location.replace(
                              `${window.location.origin}/api/spotify/login`
                            );
                          }
                        })();
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1DB954] px-4 py-2 font-display text-xs font-black tracking-wider text-black uppercase transition-opacity hover:opacity-90"
                    >
                      {t.spotify.connectButton}
                    </a>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      ) : null}
    </>
  );
}
