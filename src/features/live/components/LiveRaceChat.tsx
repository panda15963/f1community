"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  isUuid,
  renderTextWithMentions,
} from "@/features/social/utils/mentionText";
import { ROUTES } from "@/lib/constants/routes";
import { SEED_LIVE_CHAT, type LiveChatMessage } from "@/lib/data/f1SeedData";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";

interface LiveRaceChatProps {
  roomId?: string;
  roomTitle?: string;
  roomSubtitle?: string;
  accentColor?: string;
  tall?: boolean;
  showLoungeLink?: boolean;
}

const CHAT_SELECT_COLUMNS =
  "id, room_id, author_id, author_name, author_team_id, content, created_at";
const SEND_COOLDOWN_MS = 3_000;
const MAX_VISIBLE_MESSAGES = 60;

function isValidBroadcastMessage(
  value: unknown,
  expectedRoomId: string
): value is LiveChatMessage {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    candidate.roomId === expectedRoomId &&
    typeof candidate.authorName === "string" &&
    candidate.authorName.length > 0 &&
    candidate.authorName.length <= 80 &&
    typeof candidate.content === "string" &&
    candidate.content.trim().length > 0 &&
    candidate.content.length <= 400 &&
    typeof candidate.createdAt === "string" &&
    candidate.createdAt.length > 0
  );
}

export function LiveRaceChat({
  roomId = "global-race-weekend",
  roomTitle,
  roomSubtitle,
  accentColor,
  tall = false,
  showLoungeLink = false,
}: LiveRaceChatProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const { user, isAuthenticated } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const { openAuthModal } = useUiStore();

  const [messages, setMessages] = useState<LiveChatMessage[]>(() =>
    roomId === "global-race-weekend" ? SEED_LIVE_CHAT : []
  );
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [sendError, setSendError] = useState<string | null>(null);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const cooldownUntilRef = useRef<number>(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const appendMessage = useCallback((incoming: LiveChatMessage) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === incoming.id)) return prev;
      return [...prev.slice(-(MAX_VISIBLE_MESSAGES - 1)), incoming];
    });
  }, []);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      const remaining = Math.ceil((cooldownUntilRef.current - Date.now()) / 1000);
      setCooldownSec(remaining > 0 ? remaining : 0);
    }, 250);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  useEffect(() => {
    if (!hasSupabaseEnv()) return;

    let active = true;
    const supabase = createSupabaseBrowserClient();

    const fetchRecentMessages = async () => {
      const { data } = await supabase
        .from("live_chat_messages")
        .select(CHAT_SELECT_COLUMNS)
        .eq("room_id", roomId)
        .order("created_at", { ascending: false })
        .limit(40);

      if (!active) return;
      if (!data || data.length === 0) {
        setMessages(roomId === "global-race-weekend" ? SEED_LIVE_CHAT : []);
        return;
      }
      const mapped: LiveChatMessage[] = data.reverse().map((row) => ({
        id: row.id,
        roomId: row.room_id,
        authorId: row.author_id ?? undefined,
        authorName: row.author_name,
        authorTeamId: row.author_team_id ?? undefined,
        content: row.content,
        createdAt: row.created_at,
      }));
      setMessages(mapped);
    };

    const detachChannel = () => {
      if (channelRef.current) {
        const current = channelRef.current;
        channelRef.current = null;
        void supabase.removeChannel(current);
      }
    };

    const attachChannel = () => {
      if (!active || channelRef.current) return;
      const channel = supabase
        .channel(`live-chat:${roomId}`, {
          config: { broadcast: { self: false } },
        })
        .on("broadcast", { event: "chat_message" }, ({ payload }) => {
          if (!active || !isValidBroadcastMessage(payload, roomId)) return;
          appendMessage({
            id: payload.id,
            roomId: payload.roomId,
            authorId:
              typeof payload.authorId === "string"
                ? payload.authorId
                : undefined,
            authorName: payload.authorName,
            authorTeamId:
              typeof payload.authorTeamId === "string"
                ? payload.authorTeamId
                : undefined,
            content: payload.content,
            createdAt: payload.createdAt,
          });
        })
        .subscribe();

      channelRef.current = channel;
    };

    void fetchRecentMessages();
    if (!document.hidden) {
      attachChannel();
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        detachChannel();
      } else {
        attachChannel();
        void fetchRecentMessages();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      detachChannel();
    };
  }, [roomId, appendMessage]);

  useEffect(() => {
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length]);

  const startCooldown = () => {
    cooldownUntilRef.current = Date.now() + SEND_COOLDOWN_MS;
    setCooldownSec(Math.ceil(SEND_COOLDOWN_MS / 1000));
  };

  const handleInsertMention = (nickname: string) => {
    const handle = `@${nickname} `;
    setDraft((prev) => (prev.includes(handle) ? prev : `${handle}${prev}`));
    inputRef.current?.focus();
  };

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    if (Date.now() < cooldownUntilRef.current) {
      return;
    }

    setSendError(null);
    const activeFlair = user?.favoriteTeamId ?? favoriteTeamId;

    if (!hasSupabaseEnv()) {
      appendMessage({
        id: `local-${Date.now()}`,
        roomId,
        authorName: user?.nickname ?? "PaddockFan",
        authorTeamId: activeFlair ?? undefined,
        content: trimmed,
        createdAt: new Date().toISOString(),
      });
      setDraft("");
      startCooldown();
      return;
    }

    if (!isAuthenticated || !user) {
      openAuthModal("login");
      return;
    }

    setSending(true);
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from("live_chat_messages")
      .insert({
        room_id: roomId,
        author_id: user.id,
        author_name: user.nickname ?? "Driver",
        author_team_id: activeFlair ?? null,
        content: trimmed,
      })
      .select(CHAT_SELECT_COLUMNS)
      .single();
    setSending(false);

    if (error || !data) {
      setSendError(
        isKo
          ? "메시지 전송에 실패했습니다. 잠시 후 다시 시도해 주세요."
          : "Failed to send message. Please try again."
      );
      return;
    }

    const newMessage: LiveChatMessage = {
      id: data.id,
      roomId: data.room_id,
      authorId: data.author_id ?? undefined,
      authorName: data.author_name,
      authorTeamId: data.author_team_id ?? undefined,
      content: data.content,
      createdAt: data.created_at,
    };

    appendMessage(newMessage);
    setDraft("");
    startCooldown();

    if (channelRef.current) {
      void channelRef.current.send({
        type: "broadcast",
        event: "chat_message",
        payload: newMessage,
      });
    }
  };

  const isDisabled = sending || cooldownSec > 0;

  return (
    <Card
      variant={accentColor ? "team" : "red"}
      teamColor={accentColor}
      className="flex flex-col p-5"
    >
      <div className="flex items-start justify-between gap-2 border-b border-f1-border pb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-display text-[11px] font-bold tracking-wider text-f1-red uppercase">
            <span
              className="f1-live-dot h-2 w-2 rounded-full"
              style={{ backgroundColor: accentColor ?? "#E10600" }}
            />
            {t.liveChat.liveBadge} · {t.liveChat.eyebrow}
          </div>
          <h3 className="mt-0.5 truncate font-display text-base font-black text-f1-text">
            {roomTitle ?? t.liveChat.title}
          </h3>
          {roomSubtitle ? (
            <p className="mt-0.5 text-xs text-f1-text-muted">{roomSubtitle}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {showLoungeLink ? (
            <Link
              href={ROUTES.lounge}
              className="rounded border border-f1-red/40 bg-f1-red/10 px-2 py-0.5 font-display text-[10px] font-black text-f1-red uppercase transition-colors hover:bg-f1-red hover:text-white"
            >
              {isKo ? "전체 라운지" : "All Rooms"} &rsaquo;
            </Link>
          ) : (
            <span className="rounded bg-f1-chip px-2 py-0.5 font-mono text-[10px] font-semibold text-f1-text-muted">
              RT
            </span>
          )}
        </div>
      </div>

      <div
        ref={listRef}
        className={cn(
          "mt-3 space-y-2.5 overflow-y-auto pr-1",
          tall ? "h-[420px] sm:h-[460px]" : "max-h-64"
        )}
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-10 text-center text-xs text-f1-text-muted">
            <p className="font-display font-bold text-f1-text-secondary">
              {isKo
                ? "아직 이 채팅방에 첫 메시지가 없습니다."
                : "No messages in this room yet."}
            </p>
            <p className="mt-1">
              {isKo
                ? "첫 인사를 남겨 패독 대화를 시작해 보세요!"
                : "Drop the first message to kick off the conversation!"}
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const hasRealAuthor = isUuid(msg.authorId);
            const isOwn = Boolean(user?.id && msg.authorId === user.id);

            return (
              <div
                key={msg.id}
                className={cn(
                  "group rounded-lg border px-3 py-2 text-xs",
                  isOwn
                    ? "border-f1-red/35 bg-f1-red/5"
                    : "border-f1-border bg-f1-bg-alt"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    {hasRealAuthor ? (
                      <Link
                        href={`${ROUTES.users}/${msg.authorId}`}
                        className="font-display font-bold text-f1-text hover:text-f1-red hover:underline"
                      >
                        {msg.authorName}
                      </Link>
                    ) : (
                      <span className="font-display font-bold text-f1-text">
                        {msg.authorName}
                      </span>
                    )}
                    <TeamFlairBadge teamId={msg.authorTeamId} compact />
                  </div>
                  <div className="flex items-center gap-2">
                    {!isOwn ? (
                      <button
                        type="button"
                        onClick={() => handleInsertMention(msg.authorName)}
                        title={
                          isKo
                            ? `${msg.authorName} 멘션하기`
                            : `Mention @${msg.authorName}`
                        }
                        className="cursor-pointer rounded px-1 py-0.5 font-mono text-[10px] font-bold text-f1-text-muted opacity-70 transition-opacity hover:bg-f1-chip hover:text-f1-red group-hover:opacity-100"
                      >
                        @
                      </button>
                    ) : null}
                    <span
                      suppressHydrationWarning
                      className="font-mono text-[10px] text-f1-text-muted tabular-nums"
                    >
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
                <p className="mt-1 leading-relaxed break-words text-f1-text-secondary">
                  {renderTextWithMentions(msg.content)}
                </p>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSend} className="mt-3 flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={400}
          placeholder={t.liveChat.placeholder}
          className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
        <Button
          type="submit"
          size="sm"
          disabled={isDisabled}
          className="min-w-[60px] uppercase tabular-nums"
        >
          {cooldownSec > 0 ? `${cooldownSec}s` : t.liveChat.send}
        </Button>
      </form>
      {sendError ? (
        <p className="mt-1.5 text-[11px] font-medium text-f1-red">{sendError}</p>
      ) : null}
      <p className="mt-2 font-mono text-[10px] text-f1-text-muted">
        {t.liveChat.realtimeHint}
      </p>
    </Card>
  );
}
