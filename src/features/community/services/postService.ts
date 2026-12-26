import { hasSupabaseEnv } from "@/config/env";
import type { PostCategory } from "@/lib/constants/f1";
import { SEED_COMMENTS, SEED_POSTS } from "@/lib/data/f1SeedData";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { ActionResult, PaginationParams } from "@/types/common";
import type { Database } from "@/types/database";
import type { Comment, CreatePostInput, Post } from "../types/post";

type PostRow = Database["public"]["Tables"]["posts"]["Row"];
type CommentRow = Database["public"]["Tables"]["comments"]["Row"];

export interface GetPostsParams extends PaginationParams {
  category?: PostCategory;
  query?: string;
}

function mapPostRow(row: PostRow): Post {
  return {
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
  };
}

function mapCommentRow(row: CommentRow): Comment {
  return {
    id: row.id,
    postId: row.post_id,
    parentId: row.parent_id ?? null,
    authorId: row.author_id ?? "",
    authorName: row.author_name,
    authorTeamId: row.author_team_id ?? undefined,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getPosts(params: GetPostsParams = {}): Promise<Post[]> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    let query = supabase
      .from("posts")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (params.category) {
      query = query.eq("category", params.category);
    }

    if (params.query?.trim()) {
      const q = params.query.trim();
      query = query.or(`title.ilike.%${q}%,content.ilike.%${q}%`);
    }

    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      return data.map(mapPostRow);
    }
  }

  let posts = [...SEED_POSTS];

  if (params.category) {
    posts = posts.filter((post) => post.category === params.category);
  }

  if (params.query) {
    const q = params.query.trim().toLowerCase();
    posts = posts.filter(
      (post) =>
        post.title.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q)
    );
  }

  return posts;
}

export async function getPostById(id: string): Promise<Post | null> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return mapPostRow(data);
    }
  }

  return SEED_POSTS.find((post) => post.id === id) ?? null;
}

export async function incrementPostView(postId: string): Promise<void> {
  if (!hasSupabaseEnv()) return;
  try {
    const supabase = createSupabaseBrowserClient();
    await supabase.rpc("increment_post_view", { target_post_id: postId });
  } catch {
    // Ignore view counter errors for seed IDs
  }
}

export async function createPost(
  input: CreatePostInput,
  authorTeamId?: string | null
): Promise<ActionResult<Post>> {
  if (!hasSupabaseEnv()) {
    return {
      error:
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    };
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to create a post." };
  }

  const metadata = user.user_metadata as
    | { nickname?: string; favorite_team_id?: string }
    | undefined;
  const authorName =
    metadata?.nickname?.trim() || user.email?.split("@")[0] || "Driver";

  const insertPayload = {
    title: input.title.trim(),
    content: input.content.trim(),
    category: input.category,
    author_id: user.id,
    author_name: authorName,
    author_team_id: authorTeamId ?? metadata?.favorite_team_id ?? null,
    ...(input.imageUrl ? { image_url: input.imageUrl } : {}),
  };

  let { data, error } = await supabase
    .from("posts")
    .insert(insertPayload)
    .select("*")
    .single();

  if (error && input.imageUrl && error.message.toLowerCase().includes("image_url")) {
    const fallback = await supabase
      .from("posts")
      .insert({
        title: insertPayload.title,
        content: insertPayload.content,
        category: insertPayload.category,
        author_id: insertPayload.author_id,
        author_name: insertPayload.author_name,
        author_team_id: insertPayload.author_team_id,
      })
      .select("*")
      .single();
    data = fallback.data;
    error = fallback.error;
  }

  if (error || !data) {
    return { error: error?.message ?? "Failed to create post." };
  }

  return { data: mapPostRow(data) };
}

export async function togglePostLike(
  postId: string,
  currentlyLiked: boolean
): Promise<ActionResult<{ liked: boolean }>> {
  if (!hasSupabaseEnv()) {
    return { data: { liked: !currentlyLiked } };
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: { liked: !currentlyLiked } };
  }

  if (currentlyLiked) {
    const { error } = await supabase
      .from("post_likes")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", user.id);

    if (error) return { error: error.message };
    return { data: { liked: false } };
  }

  const { error } = await supabase.from("post_likes").insert({
    post_id: postId,
    user_id: user.id,
  });

  if (error) return { error: error.message };
  return { data: { liked: true } };
}

export async function getCommentsByPostId(postId: string): Promise<Comment[]> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map(mapCommentRow);
    }
  }

  return SEED_COMMENTS.filter((comment) => comment.postId === postId);
}

export async function createComment(
  postId: string,
  content: string,
  fallbackAuthorName: string,
  authorTeamId?: string | null,
  parentId?: string | null
): Promise<ActionResult<Comment>> {
  const trimmed = content.trim();
  if (!trimmed) {
    return { error: "Comment cannot be empty." };
  }

  if (!hasSupabaseEnv()) {
    const now = new Date().toISOString();
    return {
      data: {
        id: `local-${Date.now()}`,
        postId,
        parentId: parentId ?? null,
        authorId: "local-user",
        authorName: fallbackAuthorName,
        authorTeamId: authorTeamId ?? undefined,
        content: trimmed,
        createdAt: now,
        updatedAt: now,
      },
    };
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to post a comment." };
  }

  const metadata = user.user_metadata as
    | { nickname?: string; favorite_team_id?: string }
    | undefined;
  const authorName =
    metadata?.nickname?.trim() || user.email?.split("@")[0] || fallbackAuthorName;

  const insertPayload = {
    post_id: postId,
    author_id: user.id,
    author_name: authorName,
    author_team_id: authorTeamId ?? metadata?.favorite_team_id ?? null,
    content: trimmed,
    ...(parentId ? { parent_id: parentId } : {}),
  };

  let { data, error } = await supabase
    .from("comments")
    .insert(insertPayload)
    .select("*")
    .single();

  if (error && parentId && error.message.toLowerCase().includes("parent_id")) {
    const fallback = await supabase
      .from("comments")
      .insert({
        post_id: insertPayload.post_id,
        author_id: insertPayload.author_id,
        author_name: insertPayload.author_name,
        author_team_id: insertPayload.author_team_id,
        content: insertPayload.content,
      })
      .select("*")
      .single();
    data = fallback.data;
    error = fallback.error;
  }

  if (error || !data) {
    return { error: error?.message ?? "Failed to post comment." };
  }

  return { data: mapCommentRow(data) };
}

export async function deleteComment(commentId: string): Promise<ActionResult> {
  if (!hasSupabaseEnv() || commentId.startsWith("local-")) {
    return {};
  }

  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId);

  if (error) return { error: error.message };
  return {};
}
