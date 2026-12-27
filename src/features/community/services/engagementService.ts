import { hasSupabaseEnv } from "@/config/env";
import { isUuid } from "@/features/social/utils/mentionText";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ActionResult } from "@/types/common";
import type { Post } from "../types/post";

const MAX_POST_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export interface UserNotificationItem {
  id: string;
  type: "comment" | "reply" | "mention" | "dm" | "like" | "system";
  actorName: string;
  title: string;
  link: string;
  isRead: boolean;
  createdAt: string;
}

const LOCAL_BOOKMARK_KEY = "f1community-bookmarks-v1";

function readLocalBookmarks(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_BOOKMARK_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function writeLocalBookmarks(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_BOOKMARK_KEY, JSON.stringify(ids));
  } catch {
    // ignore quota
  }
}

export async function uploadPostImage(
  file: File
): Promise<ActionResult<{ url: string }>> {
  if (!ALLOWED_MIME.has(file.type)) {
    return { error: "JPG, PNG, WEBP, GIF 이미지만 업로드할 수 있습니다." };
  }
  if (file.size > MAX_POST_IMAGE_BYTES) {
    return { error: "이미지 크기는 최대 5MB까지 가능합니다." };
  }

  if (!hasSupabaseEnv()) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve({ data: { url: String(reader.result ?? "") } });
      reader.onerror = () => resolve({ error: "이미지 읽기에 실패했습니다." });
      reader.readAsDataURL(file);
    });
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "이미지 업로드는 로그인 후 이용할 수 있습니다." };
  }

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "webp";
  const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from("post-images")
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) {
    return {
      error: error.message.toLowerCase().includes("bucket")
        ? "Supabase Storage에 post-images 버킷이 없습니다. 마이그레이션(20261225000003)을 적용해 주세요."
        : error.message,
    };
  }

  const { data } = supabase.storage.from("post-images").getPublicUrl(path);
  return { data: { url: data.publicUrl } };
}

export async function getMyBookmarkedPostIds(): Promise<string[]> {
  if (!hasSupabaseEnv()) return readLocalBookmarks();

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return readLocalBookmarks();

  const { data, error } = await supabase
    .from("post_bookmarks")
    .select("post_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) return readLocalBookmarks();
  return (data ?? []).map((row) => row.post_id);
}

export async function togglePostBookmark(
  postId: string,
  currentlyBookmarked: boolean
): Promise<ActionResult<{ bookmarked: boolean }>> {
  const local = readLocalBookmarks();
  const nextLocal = currentlyBookmarked
    ? local.filter((id) => id !== postId)
    : Array.from(new Set([postId, ...local]));

  if (!hasSupabaseEnv() || !isUuid(postId)) {
    writeLocalBookmarks(nextLocal);
    return { data: { bookmarked: !currentlyBookmarked } };
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    writeLocalBookmarks(nextLocal);
    return { data: { bookmarked: !currentlyBookmarked } };
  }

  if (currentlyBookmarked) {
    const { error } = await supabase
      .from("post_bookmarks")
      .delete()
      .eq("user_id", user.id)
      .eq("post_id", postId);
    if (error) {
      writeLocalBookmarks(nextLocal);
      return { data: { bookmarked: false } };
    }
    writeLocalBookmarks(nextLocal);
    return { data: { bookmarked: false } };
  }

  const { error } = await supabase
    .from("post_bookmarks")
    .upsert({ user_id: user.id, post_id: postId }, { onConflict: "user_id,post_id" });
  if (error) {
    writeLocalBookmarks(nextLocal);
    return { data: { bookmarked: true } };
  }
  writeLocalBookmarks(nextLocal);
  return { data: { bookmarked: true } };
}

export async function getMyProfilePostsAndBookmarks(): Promise<{
  myPosts: Post[];
  bookmarkedPosts: Post[];
}> {
  if (!hasSupabaseEnv()) return { myPosts: [], bookmarkedPosts: [] };

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { myPosts: [], bookmarkedPosts: [] };

  const [authoredRes, bookmarkRowsRes] = await Promise.all([
    supabase
      .from("posts")
      .select(
        "id, title, content, category, author_id, author_name, author_team_id, image_url, is_pinned, view_count, like_count, comment_count, created_at, updated_at"
      )
      .eq("author_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("post_bookmarks")
      .select("post_id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const mapRow = (row: {
    id: string;
    title: string;
    content: string;
    category: "general" | "race" | "news" | "tech";
    author_id: string | null;
    author_name: string;
    author_team_id: string | null;
    image_url?: string | null;
    is_pinned: boolean;
    view_count: number;
    like_count: number;
    comment_count: number;
    created_at: string;
    updated_at: string;
  }): Post => ({
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    authorId: row.author_id ?? "",
    authorName: row.author_name,
    authorTeamId: row.author_team_id ?? undefined,
    imageUrl: row.image_url ?? undefined,
    isPinned: row.is_pinned,
    viewCount: row.view_count,
    likeCount: row.like_count,
    commentCount: row.comment_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });

  const myPosts = (authoredRes.data ?? []).map(mapRow);
  const bookmarkIds = (bookmarkRowsRes.data ?? []).map((b) => b.post_id);

  let bookmarkedPosts: Post[] = [];
  if (bookmarkIds.length > 0) {
    const { data: bPosts } = await supabase
      .from("posts")
      .select(
        "id, title, content, category, author_id, author_name, author_team_id, image_url, is_pinned, view_count, like_count, comment_count, created_at, updated_at"
      )
      .in("id", bookmarkIds);
    const byId = new Map((bPosts ?? []).map((p) => [p.id, mapRow(p)]));
    bookmarkedPosts = bookmarkIds
      .map((id) => byId.get(id))
      .filter((p): p is Post => Boolean(p));
  }

  return { myPosts, bookmarkedPosts };
}

export async function getMyNotifications(): Promise<UserNotificationItem[]> {
  if (!hasSupabaseEnv()) return [];
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("notifications")
    .select("id, type, actor_name, title, link, is_read, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    type: row.type,
    actorName: row.actor_name,
    title: row.title,
    link: row.link,
    isRead: row.is_read,
    createdAt: row.created_at,
  }));
}

export async function markAllNotificationsRead(): Promise<void> {
  if (!hasSupabaseEnv()) return;
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);
}
