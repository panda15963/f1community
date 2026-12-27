"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PlanBadge } from "@/components/common/PlanBadge";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ROUTES } from "@/lib/constants/routes";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import {
  buildDmChannelName,
  getConversationMessages,
  getMyConversations,
  getPublicProfileClient,
  markConversationRead,
  searchPublicProfiles,
  sendDirectMessage,
  type DirectMessageItem,
  type DmConversationSummary,
  type PublicProfileSummary,
} from "../services/socialService";
import { isUuid } from "../utils/mentionText";

interface DirectMessagesPanelProps {
  initialPartnerId?: string | null;
}

interface ActivePartner {
  id: string;
  name: string;
  teamId?: string | null;
}

export function DirectMessagesPanel({
  initialPartnerId,
}: DirectMessagesPanelProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const { user, isAuthenticated } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const { openAuthModal } = useUiStore();

  const [conversations, setConversations] = useState<DmConversationSummary[]>(
    []
  );
  const [migrationMissing, setMigrationMissing] = useState(false);
  const [activePartner, setActivePartner] = useState<ActivePartner | null>(
    null
  );
  const [mobileView, setMobileView] = useState<"inbox" | "thread">(() =>
    initialPartnerId && isUuid(initialPartnerId) ? "thread" : "inbox"
  );
  const [messages, setMessages] = useState<DirectMessageItem[]>([]);
  const [loadingThread, setLoadingThread] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PublicProfileSummary[]>(
    []
  );
  const [searching, setSearching] = useState(false);

  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);

  const userId = user?.id ?? null;
  const activePartnerId = activePartner?.id ?? null;

  const refreshConversations = useCallback(async () => {
    const res = await getMyConversations();
    setConversations(res.conversations);
    setMigrationMissing(res.migrationMissing);
    return res.conversations;
  }, []);

  // Load inbox, subscribe to inbox-level DM pings, and refresh on tab visibility return
  useEffect(() => {
    if (!isAuthenticated || !userId) return;
    let active = true;

    void (async () => {
      const list = await refreshConversations();
      if (!active) return;

      if (initialPartnerId && isUuid(initialPartnerId) && initialPartnerId !== userId) {
        const existing = list.find((c) => c.partnerId === initialPartnerId);
        if (existing) {
          setActivePartner({
            id: existing.partnerId,
            name: existing.partnerName,
            teamId: existing.partnerTeamId,
          });
        } else {
          const profile = await getPublicProfileClient(initialPartnerId);
          if (active && profile) {
            setActivePartner({
              id: profile.id,
              name: profile.nickname,
              teamId: profile.favoriteTeamId,
            });
          }
        }
      } else if (list.length > 0) {
        setActivePartner((prev) =>
          prev
            ? prev
            : {
                id: list[0].partnerId,
                name: list[0].partnerName,
                teamId: list[0].partnerTeamId,
              }
        );
      }
    })();

    const handleVisibilityChange = () => {
      if (!document.hidden && active) {
        void refreshConversations();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    let inboxChannel: RealtimeChannel | null = null;
    let supabaseClient: ReturnType<typeof createSupabaseBrowserClient> | null =
      null;
    if (hasSupabaseEnv()) {
      supabaseClient = createSupabaseBrowserClient();
      inboxChannel = supabaseClient
        .channel(`dm-inbox:${userId}`, {
          config: { broadcast: { self: false } },
        })
        .on("broadcast", { event: "dm_ping" }, () => {
          if (active) void refreshConversations();
        })
        .subscribe();
    }

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (supabaseClient && inboxChannel) {
        void supabaseClient.removeChannel(inboxChannel);
      }
    };
  }, [isAuthenticated, userId, initialPartnerId, refreshConversations]);

  // Search members by nickname
  useEffect(() => {
    if (!isAuthenticated || !userId) return;
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    let active = true;
    const timer = window.setTimeout(async () => {
      setSearching(true);
      const found = await searchPublicProfiles(trimmed);
      if (!active) return;
      setSearchResults(found.filter((p) => p.id !== userId));
      setSearching(false);
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [searchQuery, isAuthenticated, userId]);

  // Load selected conversation + Realtime Broadcast subscription (keyed on primitive IDs)
  useEffect(() => {
    if (!isAuthenticated || !userId || !activePartnerId || !hasSupabaseEnv()) {
      return;
    }

    let active = true;
    const partnerId = activePartnerId;
    const supabase = createSupabaseBrowserClient();

    void (async () => {
      setLoadingThread(true);
      const msgs = await getConversationMessages(partnerId);
      if (!active) return;
      setMessages(msgs);
      setLoadingThread(false);
      await markConversationRead(partnerId);
      if (active) {
        setConversations((prev) =>
          prev.map((c) =>
            c.partnerId === partnerId ? { ...c, unreadCount: 0 } : c
          )
        );
      }
    })();

    const channel = supabase
      .channel(buildDmChannelName(userId, partnerId), {
        config: { broadcast: { self: false } },
      })
      .on("broadcast", { event: "dm_message" }, ({ payload }) => {
        if (!active || !payload || typeof payload !== "object") return;
        const incoming = payload as DirectMessageItem;
        if (typeof incoming.id !== "string" || typeof incoming.content !== "string") {
          return;
        }
        setMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
        );
        void markConversationRead(partnerId);
        void refreshConversations();
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      active = false;
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [isAuthenticated, userId, activePartnerId, refreshConversations]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activePartner || !draft.trim() || !user) return;

    setErrorText(null);
    setSending(true);
    const activeFlair = user.favoriteTeamId ?? favoriteTeamId;
    const res = await sendDirectMessage({
      recipientId: activePartner.id,
      recipientName: activePartner.name,
      recipientTeamId: activePartner.teamId,
      content: draft,
      senderTeamId: activeFlair,
    });
    setSending(false);

    if (res.error || !res.data) {
      setErrorText(
        res.error ??
          (isKo ? "메시지 전송에 실패했습니다." : "Failed to send message.")
      );
      return;
    }

    const created = res.data;
    setMessages((prev) =>
      prev.some((m) => m.id === created.id) ? prev : [...prev, created]
    );
    setDraft("");

    if (channelRef.current) {
      void channelRef.current.send({
        type: "broadcast",
        event: "dm_message",
        payload: created,
      });
    }

    // Notify recipient's inbox channel so their unread badge updates even if viewing another thread
    if (hasSupabaseEnv()) {
      const supabase = createSupabaseBrowserClient();
      const pingChannel = supabase.channel(`dm-inbox:${activePartner.id}`);
      pingChannel.subscribe((status) => {
        if (status === "SUBSCRIBED") {
          void pingChannel
            .send({
              type: "broadcast",
              event: "dm_ping",
              payload: { from: user.id },
            })
            .finally(() => {
              void supabase.removeChannel(pingChannel);
            });
        }
      });
    }

    void refreshConversations();
  };

  if (!isAuthenticated || !user) {
    return (
      <Card variant="default" className="p-8 text-center">
        <p className="font-mono text-xs font-bold tracking-widest text-f1-red uppercase">
          DIRECT MESSAGES
        </p>
        <h3 className="mt-2 font-display text-xl font-black text-f1-text">
          {isKo
            ? "로그인 후 1:1 메시지를 이용할 수 있습니다"
            : "Sign in to start 1:1 Direct Messages"}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-f1-text-secondary">
          {isKo
            ? "커뮤니티 멤버의 닉네임을 검색하거나 프로필에서 바로 1:1 대화를 시작해 보세요."
            : "Search community members by nickname or message them directly from their profile."}
        </p>
        <Button
          variant="primary"
          size="sm"
          onClick={() => openAuthModal("login")}
          className="mt-5 uppercase"
        >
          {isKo ? "로그인 / 회원가입" : "Sign In / Sign Up"}
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {migrationMissing ? (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          {isKo
            ? "Supabase에 최신 소셜 마이그레이션(20261226000003_social_lounge_dm_polls.sql)을 적용하면 1:1 메시지가 활성화됩니다."
            : "Apply the latest SQL migration (20261226000003_social_lounge_dm_polls.sql) on Supabase to enable 1:1 DMs."}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Member Search & Conversations Inbox */}
        <Card
          variant="default"
          className={cn(
            "flex-col p-4 lg:col-span-4 lg:flex",
            mobileView === "thread" && activePartner ? "hidden" : "flex"
          )}
        >
          <div className="border-b border-f1-border pb-3">
            <h3 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo ? "대화 목록 · 멤버 검색" : "Inbox & Find Members"}
            </h3>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                const next = e.target.value;
                setSearchQuery(next);
                if (!next.trim()) setSearchResults([]);
              }}
              placeholder={
                isKo ? "닉네임으로 새 대화 상대 검색..." : "Search nickname to message..."
              }
              className="mt-2.5 w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-base text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:text-xs"
            />
          </div>

          {searchQuery.trim() ? (
            <div className="mt-3 space-y-1.5 border-b border-f1-border pb-3">
              <p className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                {searching
                  ? isKo
                    ? "검색 중..."
                    : "Searching..."
                  : isKo
                    ? "멤버 검색 결과"
                    : "Member Results"}
              </p>
              {!searching && searchResults.length === 0 ? (
                <p className="py-2 text-xs text-f1-text-muted">
                  {isKo
                    ? "일치하는 멤버가 없습니다."
                    : "No matching members found."}
                </p>
              ) : (
                searchResults.map((member) => (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => {
                      setActivePartner({
                        id: member.id,
                        name: member.nickname,
                        teamId: member.favoriteTeamId,
                      });
                      setMobileView("thread");
                      setSearchQuery("");
                      setSearchResults([]);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2 text-left text-xs transition-colors hover:border-f1-red"
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate font-display font-bold text-f1-text">
                        {member.nickname}
                      </span>
                      <PlanBadge plan={member.plan} compact />
                      <TeamFlairBadge teamId={member.favoriteTeamId} compact />
                    </div>
                    <span className="shrink-0 font-mono text-[10px] font-bold text-f1-red">
                      DM &rsaquo;
                    </span>
                  </button>
                ))
              )}
            </div>
          ) : null}

          <div className="mt-3 max-h-[420px] flex-1 space-y-1.5 overflow-y-auto pr-0.5">
            {conversations.length === 0 ? (
              <p className="py-8 text-center text-xs text-f1-text-muted">
                {isKo
                  ? "아직 1:1 대화 내역이 없습니다. 위 검색창에서 멤버를 찾아 첫 메시지를 보내보세요."
                  : "No direct messages yet. Search a member above to start chatting."}
              </p>
            ) : (
              conversations.map((conv) => {
                const isSelected = activePartner?.id === conv.partnerId;
                return (
                  <button
                    key={conv.partnerId}
                    type="button"
                    onClick={() => {
                      setActivePartner({
                        id: conv.partnerId,
                        name: conv.partnerName,
                        teamId: conv.partnerTeamId,
                      });
                      setMobileView("thread");
                    }}
                    className={cn(
                      "w-full cursor-pointer rounded-lg border p-3 text-left transition-colors",
                      isSelected
                        ? "border-f1-red bg-f1-red/10"
                        : "border-f1-border bg-f1-bg-alt hover:border-f1-border-strong"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate font-display text-xs font-black text-f1-text">
                          {conv.partnerName}
                        </span>
                        <TeamFlairBadge teamId={conv.partnerTeamId} compact />
                      </div>
                      {conv.unreadCount > 0 ? (
                        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-f1-red px-1 font-mono text-[9px] font-black text-white">
                          {conv.unreadCount}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 truncate text-xs text-f1-text-secondary">
                      {conv.lastMessage}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </Card>

        {/* Right: Active 1:1 Conversation Thread */}
        <Card
          variant="red"
          className={cn(
            "flex-col p-4 sm:p-5 lg:col-span-8 lg:flex",
            mobileView === "thread" && activePartner ? "flex" : "hidden"
          )}
        >
          {!activePartner ? (
            <div className="flex h-[440px] flex-col items-center justify-center text-center">
              <p className="font-display text-base font-black text-f1-text">
                {isKo ? "대화 상대를 선택해 주세요" : "Select a conversation"}
              </p>
              <p className="mt-1 text-xs text-f1-text-muted">
                {isKo
                  ? "왼쪽에서 대화 목록을 누르거나 닉네임을 검색해 1:1 메시지를 시작할 수 있습니다."
                  : "Pick a thread on the left or search any member's nickname to start messaging."}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-f1-border pb-3">
                <div className="flex min-w-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileView("inbox")}
                    className="inline-flex shrink-0 cursor-pointer items-center rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-display text-xs font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-text lg:hidden"
                  >
                    &larr; {isKo ? "목록" : "Inbox"}
                  </button>
                  <Link
                    href={`${ROUTES.users}/${activePartner.id}`}
                    className="truncate font-display text-base font-black text-f1-text hover:text-f1-red"
                  >
                    {activePartner.name}
                  </Link>
                  <TeamFlairBadge teamId={activePartner.teamId} compact />
                </div>
                <Link
                  href={`${ROUTES.users}/${activePartner.id}`}
                  className="shrink-0 rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1 font-display text-[11px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                >
                  {isKo ? "프로필 보기" : "View Profile"} &rsaquo;
                </Link>
              </div>

              <div
                ref={listRef}
                className="mt-3 h-[360px] space-y-2.5 overflow-y-auto pr-1 sm:h-[400px]"
              >
                {loadingThread ? (
                  <p className="py-10 text-center font-mono text-xs text-f1-text-muted">
                    Loading...
                  </p>
                ) : messages.length === 0 ? (
                  <p className="py-12 text-center text-xs text-f1-text-muted">
                    {isKo
                      ? `${activePartner.name}님에게 첫 1:1 메시지를 보내보세요.`
                      : `Send the first direct message to ${activePartner.name}.`}
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.senderId === user.id;
                    return (
                      <div
                        key={msg.id}
                        className={cn(
                          "flex flex-col",
                          isMine ? "items-end" : "items-start"
                        )}
                      >
                        <div
                          className={cn(
                            "max-w-[82%] rounded-xl px-3.5 py-2 text-xs leading-relaxed break-words",
                            isMine
                              ? "rounded-br-sm bg-f1-red text-white"
                              : "rounded-bl-sm border border-f1-border bg-f1-bg-alt text-f1-text"
                          )}
                        >
                          {msg.content}
                        </div>
                        <span
                          suppressHydrationWarning
                          className="mt-1 font-mono text-[10px] text-f1-text-muted tabular-nums"
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSend} className="mt-3 flex items-center gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={1000}
                  placeholder={
                    isKo
                      ? `${activePartner.name}님에게 메시지 입력...`
                      : `Message ${activePartner.name}...`
                  }
                  className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-base text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:text-xs"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={sending || !draft.trim()}
                  className="uppercase"
                >
                  {isKo ? "전송" : "Send"}
                </Button>
              </form>
              {errorText ? (
                <p className="mt-1.5 text-xs font-medium text-f1-red">
                  {errorText}
                </p>
              ) : null}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
