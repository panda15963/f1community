"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/common/Card";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { isUuid } from "@/features/social/utils/mentionText";
import { ROUTES } from "@/lib/constants/routes";
import {
  buildSpotifyEmbedUrl,
  extractSpotifyEmbedsFromText,
} from "@/lib/spotify/spotifyUtils";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/formatDate";
import { useI18n } from "@/stores/localeStore";
import { useTheme } from "@/stores/themeStore";
import { useUiStore } from "@/stores/uiStore";
import { localizeCommunityPost } from "../constants/officialNotices";
import {
  getMyBookmarkedPostIds,
  togglePostBookmark,
} from "../services/engagementService";
import { incrementPostView, togglePostLike } from "../services/postService";
import type { Comment, Post } from "../types/post";
import { CommentList } from "./CommentList";
import { ReportContentButton } from "./ReportContentButton";

interface PostDetailViewProps {
  post: Post;
  initialComments: Comment[];
}

const CATEGORY_COLORS: Record<Post["category"], string> = {
  tech: "#E10600",
  race: "#FF8000",
  news: "#3671C6",
  general: "#76768A",
};

export function PostDetailView({ post: rawPost, initialComments }: PostDetailViewProps) {
  const { locale, t, dateLocale } = useI18n();
  const post = localizeCommunityPost(rawPost, locale);
  const isKo = locale === "ko";
  const { resolvedTheme } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const { openAuthModal } = useUiStore();
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const likeCount = post.likeCount + (liked ? 1 : 0);
  const spotifyEmbeds = extractSpotifyEmbedsFromText(post.content);

  useEffect(() => {
    void incrementPostView(post.id);
    let active = true;
    void getMyBookmarkedPostIds().then((ids) => {
      if (active) setBookmarked(ids.includes(post.id));
    });
    return () => {
      active = false;
    };
  }, [post.id]);

  return (
    <div className="space-y-6">
      <Link
        href={ROUTES.community}
        className="inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-wider text-f1-text-secondary uppercase hover:text-f1-red"
      >
        &larr; {t.postDetail.backToCommunity}
      </Link>

      <Card variant="red" className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {post.isPinned ? (
            <span className="rounded-sm bg-f1-red px-2 py-0.5 font-display text-[11px] font-black tracking-wider text-white uppercase">
              {t.postDetail.pinnedBadge}
            </span>
          ) : null}
          <span
            className="font-display font-bold tracking-wider uppercase"
            style={{ color: CATEGORY_COLORS[post.category] }}
          >
            {t.community.categories[post.category]}
          </span>
          <span className="text-f1-text-muted">·</span>
          <time
            dateTime={post.createdAt}
            className="font-mono text-f1-text-muted"
          >
            {formatDate(post.createdAt, dateLocale)}
          </time>
        </div>

        <h1 className="mt-3 font-display text-2xl font-black tracking-tight text-f1-text sm:text-3xl">
          {post.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-f1-border py-3 text-xs">
          <div className="flex items-center gap-2">
            {isUuid(post.authorId) ? (
              <Link
                href={`${ROUTES.users}/${post.authorId}`}
                className="font-display font-bold text-f1-text hover:text-f1-red hover:underline"
              >
                {post.authorName}
              </Link>
            ) : (
              <span className="font-display font-bold text-f1-text">
                {post.authorName}
              </span>
            )}
            <TeamFlairBadge teamId={post.authorTeamId} />
            {isUuid(post.authorId) && user?.id !== post.authorId ? (
              <Link
                href={`${ROUTES.lounge}?tab=dm&to=${post.authorId}`}
                className="rounded border border-f1-border bg-f1-bg-alt px-2 py-0.5 font-mono text-[10px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-red"
              >
                {isKo ? "✉ 1:1 DM" : "✉ DM"}
              </Link>
            ) : null}
          </div>

          <div className="flex items-center gap-4 font-mono text-f1-text-muted tabular-nums">
            <span>
              {t.community.views} {(post.viewCount + 1).toLocaleString()}
            </span>
            <button
              type="button"
              onClick={() => {
                if (hasSupabaseEnv() && !isAuthenticated) {
                  openAuthModal("login");
                  return;
                }
                const prev = bookmarked;
                setBookmarked(!prev);
                void togglePostBookmark(post.id, prev).then((res) => {
                  if (res.data) setBookmarked(res.data.bookmarked);
                });
              }}
              aria-pressed={bookmarked}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-xs font-bold transition-colors",
                bookmarked
                  ? "border-amber-500 bg-amber-500/12 text-amber-600 dark:text-amber-300"
                  : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-amber-500 hover:text-f1-text"
              )}
            >
              <span>{bookmarked ? "★" : "☆"}</span>
              <span>{isKo ? (bookmarked ? "저장됨" : "북마크") : bookmarked ? "Saved" : "Save"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (hasSupabaseEnv() && !isAuthenticated) {
                  openAuthModal("login");
                  return;
                }
                const prev = liked;
                setLiked(!prev);
                void togglePostLike(post.id, prev).then((res) => {
                  if (res.error) setLiked(prev);
                });
              }}
              aria-pressed={liked}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1 font-mono text-xs font-bold transition-colors",
                liked
                  ? "border-f1-red bg-f1-red/12 text-f1-red"
                  : "border-f1-border bg-f1-bg-alt text-f1-text hover:border-f1-red hover:text-f1-red"
              )}
            >
              <span>▲</span>
              <span>{likeCount}</span>
            </button>
            <ReportContentButton
              targetType="post"
              targetId={post.id}
              targetPreview={post.title}
            />
          </div>
        </div>

        {post.imageUrl ? (
          <div className="mt-6 overflow-hidden rounded-xl border border-f1-border bg-f1-bg-alt">
            <Image
              src={post.imageUrl}
              alt={post.title}
              width={960}
              height={540}
              unoptimized
              className="max-h-[480px] w-full object-contain"
            />
          </div>
        ) : null}

        <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-f1-text sm:text-base">
          {post.content}
        </div>

        {spotifyEmbeds.length > 0 ? (
          <div className="mt-6 space-y-3 border-t border-f1-border pt-5">
            <div className="font-display text-xs font-bold tracking-wider text-[#1DB954] uppercase">
              {t.spotify.embeddedInPost}
            </div>
            {spotifyEmbeds.map((item) => (
              <iframe
                key={`${item.type}:${item.id}`}
                title={item.title}
                src={buildSpotifyEmbedUrl(item.type, item.id, resolvedTheme)}
                width="100%"
                height="152"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="rounded-lg border-0"
              />
            ))}
          </div>
        ) : null}
      </Card>

      <div id="comments" className="scroll-mt-28">
        <Card variant="default" className="p-6">
          <CommentList postId={post.id} initialComments={initialComments} />
        </Card>
      </div>
    </div>
  );
}
