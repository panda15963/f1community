"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/common/Card";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { isUuid } from "@/features/social/utils/mentionText";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/formatDate";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { localizeCommunityPost } from "../constants/officialNotices";
import { togglePostLike } from "../services/postService";
import type { Post } from "../types/post";

interface PostCardProps {
  post: Post;
  isHot?: boolean;
}

const CATEGORY_COLORS: Record<Post["category"], string> = {
  tech: "#E10600",
  race: "#FF8000",
  news: "#3671C6",
  general: "#76768A",
};

export function PostCard({ post: rawPost, isHot }: PostCardProps) {
  const { locale, t, dateLocale } = useI18n();
  const post = localizeCommunityPost(rawPost, locale);
  const { isAuthenticated } = useAuth();
  const { openAuthModal } = useUiStore();
  const [liked, setLiked] = useState(false);

  const likeCount = post.likeCount + (liked ? 1 : 0);

  return (
    <Card
      variant={post.isPinned ? "red" : "bracket"}
      className="flex items-start justify-between gap-4 p-4 sm:p-5"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {post.isPinned ? (
            <span className="rounded-sm bg-f1-red px-1.5 py-0.5 font-display text-[11px] font-black tracking-wider text-white uppercase">
              {t.postDetail.pinnedBadge}
            </span>
          ) : isHot ? (
            <span className="rounded-sm bg-f1-red px-1.5 py-0.5 font-display text-[11px] font-black tracking-wider text-white uppercase">
              {t.community.hotBadge}
            </span>
          ) : null}
          <span
            className="font-display font-bold tracking-wider uppercase"
            style={{ color: CATEGORY_COLORS[post.category] }}
          >
            {t.community.categories[post.category]}
          </span>
          <span className="text-f1-text-muted">·</span>
          {isUuid(post.authorId) ? (
            <Link
              href={`${ROUTES.users}/${post.authorId}`}
              className="font-medium text-f1-text-secondary hover:text-f1-red hover:underline"
            >
              {post.authorName}
            </Link>
          ) : (
            <span className="font-medium text-f1-text-secondary">
              {post.authorName}
            </span>
          )}
          <TeamFlairBadge teamId={post.authorTeamId} compact />
          <span className="text-f1-text-muted">·</span>
          <time
            dateTime={post.createdAt}
            className="font-mono text-f1-text-muted"
          >
            {formatDate(post.createdAt, dateLocale)}
          </time>
        </div>

        <Link
          href={`${ROUTES.community}/${post.id}`}
          className="group block"
        >
          <h2 className="mt-2 font-display text-base font-bold text-f1-text transition-colors group-hover:text-f1-red sm:text-lg">
            {post.title}
          </h2>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-f1-text-secondary">
            {post.content}
          </p>
          {post.imageUrl ? (
            <div className="mt-2.5 overflow-hidden rounded-lg border border-f1-border bg-f1-bg-alt">
              <Image
                src={post.imageUrl}
                alt={post.title}
                width={480}
                height={240}
                unoptimized
                className="max-h-44 w-full object-cover"
              />
            </div>
          ) : null}
        </Link>

        <div className="mt-3.5 flex flex-wrap items-center gap-4 font-mono text-xs text-f1-text-muted tabular-nums">
          <span>
            {t.community.views} {post.viewCount.toLocaleString()}
          </span>
          <span>
            {t.community.comments} {post.commentCount}
          </span>
        </div>
      </div>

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
        aria-label={t.community.likes}
        className={cn(
          "flex min-w-[54px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-lg border px-2.5 py-2 transition-colors",
          liked
            ? "border-f1-red bg-f1-red/12 text-f1-red"
            : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-red"
        )}
      >
        <span className="text-xs leading-none">▲</span>
        <span className="mt-1 font-mono text-xs font-bold tabular-nums">
          {likeCount}
        </span>
      </button>
    </Card>
  );
}
