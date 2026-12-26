import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import type { Post } from "@/features/community/types/post";
import { PublicProfileView } from "@/features/social/components/PublicProfileView";
import type { PublicUserProfile } from "@/features/social/services/socialService";
import { isUuid } from "@/features/social/utils/mentionText";
import { createSupabasePublicClient } from "@/lib/supabase/public";

interface PublicUserPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Member Profile",
};

async function loadPublicUser(
  userId: string
): Promise<{ profile: PublicUserProfile; posts: Post[] } | null> {
  if (!isUuid(userId)) return null;
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;

  const [rpcRes, postsRes] = await Promise.all([
    supabase.rpc("get_public_profile", { target_user_id: userId }),
    supabase
      .from("posts")
      .select(
        "id, title, content, category, author_id, author_name, author_team_id, image_url, is_pinned, view_count, like_count, comment_count, created_at, updated_at"
      )
      .eq("author_id", userId)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const posts: Post[] = (postsRes.data ?? []).map((row) => ({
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
  }));

  if (!rpcRes.error && Array.isArray(rpcRes.data) && rpcRes.data.length > 0) {
    const row = rpcRes.data[0];
    const plan =
      row.plan === "vip" || row.plan === "pro" ? row.plan : "free";
    return {
      profile: {
        id: row.id,
        nickname: row.nickname,
        avatarUrl: row.avatar_url ?? null,
        favoriteTeamId: row.favorite_team_id ?? null,
        role: row.role === "admin" ? "admin" : "user",
        plan,
        createdAt: row.created_at,
        postCount: Number(row.post_count ?? posts.length),
        commentCount: Number(row.comment_count ?? 0),
      },
      posts,
    };
  }

  if (posts.length > 0) {
    const latest = posts[0];
    return {
      profile: {
        id: userId,
        nickname: latest.authorName,
        avatarUrl: null,
        favoriteTeamId: latest.authorTeamId ?? null,
        role: "user",
        plan: "free",
        createdAt: latest.createdAt,
        postCount: posts.length,
        commentCount: 0,
      },
      posts,
    };
  }

  return null;
}

async function PublicUserContent({ params }: PublicUserPageProps) {
  const { id } = await params;
  const loaded = await loadPublicUser(id);
  if (!loaded) notFound();
  return <PublicProfileView profile={loaded.profile} posts={loaded.posts} />;
}

export default function PublicUserPage(props: PublicUserPageProps) {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <PublicUserContent {...props} />
    </Suspense>
  );
}
