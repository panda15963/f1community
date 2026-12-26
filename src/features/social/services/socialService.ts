import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ActionResult } from "@/types/common";
import { isUuid } from "../utils/mentionText";

export interface PublicUserProfile {
  id: string;
  nickname: string;
  avatarUrl: string | null;
  favoriteTeamId: string | null;
  role: "user" | "admin";
  plan: "free" | "pro" | "vip";
  createdAt: string;
  postCount: number;
  commentCount: number;
}

export interface PublicProfileSummary {
  id: string;
  nickname: string;
  avatarUrl: string | null;
  favoriteTeamId: string | null;
  plan: "free" | "pro" | "vip";
}

export interface DirectMessageItem {
  id: string;
  senderId: string;
  recipientId: string;
  senderName: string;
  senderTeamId?: string | null;
  recipientName: string;
  recipientTeamId?: string | null;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface DmConversationSummary {
  partnerId: string;
  partnerName: string;
  partnerTeamId?: string | null;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export function buildDmChannelName(userA: string, userB: string): string {
  const [first, second] = [userA, userB].sort();
  return `dm:${first}:${second}`;
}

function normalizePlan(val: string | null | undefined): "free" | "pro" | "vip" {
  if (val === "vip" || val === "pro") return val;
  return "free";
}

export async function getPublicProfileClient(
  userId: string
): Promise<PublicUserProfile | null> {
  if (!hasSupabaseEnv() || !isUuid(userId)) return null;
  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase.rpc("get_public_profile", {
    target_user_id: userId,
  });

  if (!error && Array.isArray(data) && data.length > 0) {
    const row = data[0];
    return {
      id: row.id,
      nickname: row.nickname,
      avatarUrl: row.avatar_url ?? null,
      favoriteTeamId: row.favorite_team_id ?? null,
      role: row.role === "admin" ? "admin" : "user",
      plan: normalizePlan(row.plan),
      createdAt: row.created_at,
      postCount: Number(row.post_count ?? 0),
      commentCount: Number(row.comment_count ?? 0),
    };
  }

  // Graceful fallback from authored posts if RPC migration hasn't been applied yet
  const { data: postRow } = await supabase
    .from("posts")
    .select("author_id, author_name, author_team_id, created_at")
    .eq("author_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!postRow) return null;
  return {
    id: userId,
    nickname: postRow.author_name,
    avatarUrl: null,
    favoriteTeamId: postRow.author_team_id ?? null,
    role: "user",
    plan: "free",
    createdAt: postRow.created_at,
    postCount: 1,
    commentCount: 0,
  };
}

export async function searchPublicProfiles(
  query: string
): Promise<PublicProfileSummary[]> {
  if (!hasSupabaseEnv()) return [];
  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase.rpc("search_public_profiles", {
    query_text: query.trim(),
  });

  if (error || !Array.isArray(data)) return [];
  return data.map((row) => ({
    id: row.id,
    nickname: row.nickname,
    avatarUrl: row.avatar_url ?? null,
    favoriteTeamId: row.favorite_team_id ?? null,
    plan: normalizePlan(row.plan),
  }));
}

function mapDmRow(row: {
  id: string;
  sender_id: string;
  recipient_id: string;
  sender_name: string;
  sender_team_id: string | null;
  recipient_name: string;
  recipient_team_id: string | null;
  content: string;
  is_read: boolean;
  created_at: string;
}): DirectMessageItem {
  return {
    id: row.id,
    senderId: row.sender_id,
    recipientId: row.recipient_id,
    senderName: row.sender_name,
    senderTeamId: row.sender_team_id,
    recipientName: row.recipient_name,
    recipientTeamId: row.recipient_team_id,
    content: row.content,
    isRead: row.is_read,
    createdAt: row.created_at,
  };
}

export async function getMyConversations(): Promise<{
  conversations: DmConversationSummary[];
  migrationMissing: boolean;
}> {
  if (!hasSupabaseEnv()) {
    return { conversations: [], migrationMissing: false };
  }
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { conversations: [], migrationMissing: false };

  const { data, error } = await supabase
    .from("direct_messages")
    .select(
      "id, sender_id, recipient_id, sender_name, sender_team_id, recipient_name, recipient_team_id, content, is_read, created_at"
    )
    .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
    .order("created_at", { ascending: false })
    .limit(150);

  if (error) {
    const missing =
      error.message.toLowerCase().includes("direct_messages") ||
      error.code === "42P01";
    return { conversations: [], migrationMissing: missing };
  }

  const byPartner = new Map<string, DmConversationSummary>();
  for (const row of data ?? []) {
    const isSender = row.sender_id === user.id;
    const partnerId = isSender ? row.recipient_id : row.sender_id;
    const partnerName = isSender ? row.recipient_name : row.sender_name;
    const partnerTeamId = isSender
      ? row.recipient_team_id
      : row.sender_team_id;
    const isUnreadIncoming = !isSender && !row.is_read;

    const existing = byPartner.get(partnerId);
    if (!existing) {
      byPartner.set(partnerId, {
        partnerId,
        partnerName,
        partnerTeamId,
        lastMessage: row.content,
        lastMessageAt: row.created_at,
        unreadCount: isUnreadIncoming ? 1 : 0,
      });
    } else if (isUnreadIncoming) {
      existing.unreadCount += 1;
    }
  }

  return {
    conversations: Array.from(byPartner.values()),
    migrationMissing: false,
  };
}

export async function getConversationMessages(
  partnerId: string
): Promise<DirectMessageItem[]> {
  if (!hasSupabaseEnv() || !isUuid(partnerId)) return [];
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("direct_messages")
    .select(
      "id, sender_id, recipient_id, sender_name, sender_team_id, recipient_name, recipient_team_id, content, is_read, created_at"
    )
    .or(
      `and(sender_id.eq.${user.id},recipient_id.eq.${partnerId}),and(sender_id.eq.${partnerId},recipient_id.eq.${user.id})`
    )
    .order("created_at", { ascending: true })
    .limit(80);

  if (error || !data) return [];
  return data.map(mapDmRow);
}

export async function markConversationRead(partnerId: string): Promise<void> {
  if (!hasSupabaseEnv() || !isUuid(partnerId)) return;
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("direct_messages")
    .update({ is_read: true })
    .eq("sender_id", partnerId)
    .eq("recipient_id", user.id)
    .eq("is_read", false);
}

export async function sendDirectMessage(params: {
  recipientId: string;
  recipientName: string;
  recipientTeamId?: string | null;
  content: string;
  senderTeamId?: string | null;
}): Promise<ActionResult<DirectMessageItem>> {
  const trimmed = params.content.trim();
  if (!trimmed) return { error: "Message cannot be empty." };
  if (trimmed.length > 1000) {
    return { error: "Message must be 1000 characters or fewer." };
  }
  if (!hasSupabaseEnv()) {
    return { error: "Supabase is required for 1:1 direct messages." };
  }
  if (!isUuid(params.recipientId)) {
    return { error: "Invalid recipient." };
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Please sign in to send direct messages." };
  }
  if (user.id === params.recipientId) {
    return { error: "You cannot send a message to yourself." };
  }

  const metadata = user.user_metadata as
    | { nickname?: string; favorite_team_id?: string }
    | undefined;
  const senderName =
    metadata?.nickname?.trim() || user.email?.split("@")[0] || "Driver";

  const { data, error } = await supabase
    .from("direct_messages")
    .insert({
      sender_id: user.id,
      recipient_id: params.recipientId,
      sender_name: senderName,
      sender_team_id: params.senderTeamId ?? metadata?.favorite_team_id ?? null,
      recipient_name: params.recipientName,
      recipient_team_id: params.recipientTeamId ?? null,
      content: trimmed,
    })
    .select(
      "id, sender_id, recipient_id, sender_name, sender_team_id, recipient_name, recipient_team_id, content, is_read, created_at"
    )
    .single();

  if (error || !data) {
    return { error: error?.message ?? "Failed to send message." };
  }

  return { data: mapDmRow(data) };
}
