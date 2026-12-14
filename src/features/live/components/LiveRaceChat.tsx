"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { SEED_LIVE_CHAT, type LiveChatMessage } from "@/lib/data/f1SeedData";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";

interface LiveRaceChatProps {
  roomId?: string;
}

export function LiveRaceChat({
  roomId = "global-race-weekend",
}: LiveRaceChatProps) {
  const { t } = useI18n();
  const { user, isAuthenticated } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const { openAuthModal } = useUiStore();

  const [messages, setMessages] = useState<LiveChatMessage[]>(SEED_LIVE_CHAT);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!hasSupabaseEnv()) return;

    let active = true;
    const supabase = createSupabaseBrowserClient();

    supabase
      .from("live_chat_messages")
      .select("*")
      .eq("room_id", roomId)
      .order("created_at", { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (!active || !data || data.length === 0) return;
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
      });

    const channel = supabase
      .channel(`live-chat:${roomId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "live_chat_messages",
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            room_id: string;
            author_id: string | null;
            author_name: string;
            author_team_id: string | null;
            content: string;
            created_at: string;
          };
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            return [
              ...prev.slice(-39),
              {
                id: row.id,
                roomId: row.room_id,
                authorId: row.author_id ?? undefined,
                authorName: row.author_name,
                authorTeamId: row.author_team_id ?? undefined,
                content: row.content,
                createdAt: row.created_at,
              },
            ];
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [roomId]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    const activeFlair = user?.favoriteTeamId ?? favoriteTeamId;

    if (!hasSupabaseEnv()) {
      setMessages((prev) => [
        ...prev.slice(-39),
        {
          id: `local-${Date.now()}`,
          roomId,
          authorName: user?.nickname ?? "PaddockFan",
          authorTeamId: activeFlair ?? undefined,
          content: trimmed,
          createdAt: new Date().toISOString(),
        },
      ]);
      setDraft("");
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
      .select("*")
      .single();
    setSending(false);

    if (!error && data) {
      setMessages((prev) =>
        prev.some((m) => m.id === data.id)
          ? prev
          : [
              ...prev.slice(-39),
              {
                id: data.id,
                roomId: data.room_id,
                authorId: data.author_id ?? undefined,
                authorName: data.author_name,
                authorTeamId: data.author_team_id ?? undefined,
                content: data.content,
                createdAt: data.created_at,
              },
            ]
      );
      setDraft("");
    }
  };

  return (
    <Card variant="red" className="flex flex-col p-5">
      <div className="flex items-center justify-between gap-2 border-b border-f1-border pb-3">
        <div>
          <div className="flex items-center gap-2 font-display text-[11px] font-bold tracking-wider text-f1-red uppercase">
            <span className="f1-live-dot h-2 w-2 rounded-full bg-f1-red" />
            {t.liveChat.liveBadge} · {t.liveChat.eyebrow}
          </div>
          <h3 className="mt-0.5 font-display text-base font-black text-f1-text">
            {t.liveChat.title}
          </h3>
        </div>
        <span className="rounded bg-f1-chip px-2 py-0.5 font-mono text-[10px] font-semibold text-f1-text-muted">
          RT
        </span>
      </div>

      <div className="mt-3 max-h-64 space-y-2.5 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <p className="py-6 text-center text-xs text-f1-text-muted">
            {t.liveChat.empty}
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-bold text-f1-text">
                    {msg.authorName}
                  </span>
                  <TeamFlairBadge teamId={msg.authorTeamId} compact />
                </div>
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
              <p className="mt-1 leading-relaxed text-f1-text-secondary">
                {msg.content}
              </p>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSend} className="mt-3 flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={400}
          placeholder={t.liveChat.placeholder}
          className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
        <Button type="submit" size="sm" disabled={sending} className="uppercase">
          {t.liveChat.send}
        </Button>
      </form>
      <p className="mt-2 font-mono text-[10px] text-f1-text-muted">
        {t.liveChat.realtimeHint}
      </p>
    </Card>
  );
}
