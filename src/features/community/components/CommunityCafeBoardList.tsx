"use client";

import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { isUuid } from "@/features/social/utils/mentionText";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/formatDate";
import { useI18n } from "@/stores/localeStore";
import type { Post } from "../types/post";
import { PostCard } from "./PostCard";

export type CafeViewMode = "list" | "card" | "album";

const CATEGORY_COLORS: Record<Post["category"], string> = {
  tech: "#E10600",
  race: "#FF8000",
  news: "#3671C6",
  general: "#76768A",
};

interface CommunityCafeBoardListProps {
  pinnedPosts: Post[];
  regularPosts: Post[];
  viewMode: CafeViewMode;
  hideNotices: boolean;
  page: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
}

export function CommunityCafeBoardList({
  pinnedPosts,
  regularPosts,
  viewMode,
  hideNotices,
  page,
  pageSize,
  onPageChange,
}: CommunityCafeBoardListProps) {
  const { locale, t, dateLocale } = useI18n();
  const isKo = locale === "ko";

  const visibleNotices = hideNotices ? [] : pinnedPosts;
  const totalPages = Math.max(1, Math.ceil(regularPosts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pagedRegular = regularPosts.slice(startIdx, startIdx + pageSize);

  const combinedForCardOrAlbum =
    safePage === 1 ? [...visibleNotices, ...pagedRegular] : pagedRegular;

  if (visibleNotices.length === 0 && regularPosts.length === 0) {
    return (
      <EmptyState
        title={t.community.emptyTitle}
        description={t.community.emptyDesc}
      />
    );
  }

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    return (
      <div className="flex flex-wrap items-center justify-center gap-1 pt-2 font-mono text-xs">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="cursor-pointer rounded border border-f1-border bg-f1-surface px-2.5 py-1 font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-text disabled:cursor-not-allowed disabled:opacity-40"
        >
          &lsaquo; {isKo ? "이전" : "Prev"}
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={cn(
              "min-w-[30px] cursor-pointer rounded border px-2 py-1 font-bold tabular-nums transition-colors",
              p === safePage
                ? "border-f1-red bg-f1-red text-white"
                : "border-f1-border bg-f1-surface text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
            )}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="cursor-pointer rounded border border-f1-border bg-f1-surface px-2.5 py-1 font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-text disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isKo ? "다음" : "Next"} &rsaquo;
        </button>
      </div>
    );
  };

  if (viewMode === "card") {
    return (
      <div className="space-y-4">
        <div className="space-y-3">
          {combinedForCardOrAlbum.map((post, idx) => (
            <PostCard
              key={post.id}
              post={post}
              isHot={idx === 0 && !post.isPinned && post.likeCount >= 100}
            />
          ))}
        </div>
        {renderPagination()}
      </div>
    );
  }

  if (viewMode === "album") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {combinedForCardOrAlbum.map((post) => (
            <Link
              key={post.id}
              href={`${ROUTES.community}/${post.id}`}
              className="group block h-full"
            >
              <Card
                variant={post.isPinned ? "red" : "default"}
                className="flex h-full flex-col overflow-hidden p-0 transition-all group-hover:-translate-y-0.5 group-hover:border-f1-red/70"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-f1-border bg-f1-bg-alt">
                  {post.imageUrl ? (
                    <Image
                      src={post.imageUrl}
                      alt={post.title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full flex-col justify-between p-4"
                      style={{
                        background: `linear-gradient(135deg, ${CATEGORY_COLORS[post.category]}22 0%, transparent 75%)`,
                      }}
                    >
                      <span
                        className="w-fit rounded px-2 py-0.5 font-mono text-[10px] font-black text-white uppercase"
                        style={{
                          backgroundColor: post.isPinned
                            ? "#E10600"
                            : CATEGORY_COLORS[post.category],
                        }}
                      >
                        {post.isPinned
                          ? isKo
                            ? "공지"
                            : "NOTICE"
                          : t.community.categories[post.category]}
                      </span>
                      <p className="line-clamp-3 text-xs leading-relaxed text-f1-text-secondary">
                        {post.content}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <h3 className="line-clamp-2 font-display text-sm font-bold text-f1-text group-hover:text-f1-red">
                      {post.title}
                      {post.commentCount > 0 ? (
                        <span className="ml-1 font-mono text-xs font-black text-f1-red">
                          [{post.commentCount}]
                        </span>
                      ) : null}
                    </h3>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-f1-border pt-2 text-[11px] text-f1-text-muted">
                    <span className="truncate font-semibold text-f1-text-secondary">
                      {post.authorName}
                    </span>
                    <span className="shrink-0 font-mono tabular-nums">
                      ▲ {post.likeCount} · {post.viewCount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
        {renderPagination()}
      </div>
    );
  }

  // Default: Naver Cafe Compact Table / Mobile App List View
  const renderDesktopRow = (post: Post, isNoticeRow: boolean) => {
    const isHot = !isNoticeRow && post.likeCount >= 100;
    const hasProfile = isUuid(post.authorId);

    return (
      <tr
        key={post.id}
        className={cn(
          "border-b border-f1-border text-xs transition-colors last:border-b-0",
          isNoticeRow
            ? "bg-f1-red/[0.06] hover:bg-f1-red/[0.1]"
            : "hover:bg-f1-bg-alt/80"
        )}
      >
        <td className="w-24 py-2.5 pr-2 pl-4 whitespace-nowrap">
          {isNoticeRow ? (
            <span className="inline-flex rounded bg-f1-red px-2 py-0.5 font-display text-[10px] font-black text-white">
              {isKo ? "공지" : "NOTICE"}
            </span>
          ) : (
            <span
              className="inline-flex rounded border px-1.5 py-0.5 font-display text-[10px] font-bold"
              style={{
                color: CATEGORY_COLORS[post.category],
                borderColor: `${CATEGORY_COLORS[post.category]}44`,
                backgroundColor: `${CATEGORY_COLORS[post.category]}12`,
              }}
            >
              {t.community.categories[post.category]}
            </span>
          )}
        </td>

        <td className="max-w-0 py-2.5 pr-3">
          <div className="flex items-center gap-1.5">
            <Link
              href={`${ROUTES.community}/${post.id}`}
              className={cn(
                "truncate hover:text-f1-red hover:underline",
                isNoticeRow
                  ? "font-display font-black text-f1-text"
                  : "font-medium text-f1-text"
              )}
            >
              {post.title}
            </Link>
            {post.imageUrl ? (
              <span
                title={isKo ? "이미지 첨부" : "Has image"}
                className="shrink-0 text-[11px] text-emerald-600 dark:text-emerald-400"
              >
                🖼
              </span>
            ) : null}
            {post.commentCount > 0 ? (
              <Link
                href={`${ROUTES.community}/${post.id}#comments`}
                className="shrink-0 font-mono text-[11px] font-black text-f1-red hover:underline"
              >
                [{post.commentCount}]
              </Link>
            ) : null}
            {isHot ? (
              <span className="shrink-0 rounded bg-amber-500/15 px-1 py-0.5 font-mono text-[9px] font-black text-amber-600 dark:text-amber-300">
                HOT
              </span>
            ) : null}
          </div>
        </td>

        <td className="w-36 py-2.5 pr-2 whitespace-nowrap">
          <div className="flex items-center gap-1">
            {hasProfile ? (
              <Link
                href={`${ROUTES.users}/${post.authorId}`}
                className="max-w-[92px] truncate font-medium text-f1-text-secondary hover:text-f1-red hover:underline"
              >
                {post.authorName}
              </Link>
            ) : (
              <span className="max-w-[92px] truncate font-medium text-f1-text-secondary">
                {post.authorName}
              </span>
            )}
            <TeamFlairBadge teamId={post.authorTeamId} compact />
          </div>
        </td>

        <td className="w-24 py-2.5 pr-2 text-center font-mono text-[11px] whitespace-nowrap text-f1-text-muted tabular-nums">
          {formatDate(post.createdAt, dateLocale)}
        </td>

        <td className="w-16 py-2.5 pr-2 text-center font-mono text-[11px] whitespace-nowrap text-f1-text-muted tabular-nums">
          {post.viewCount.toLocaleString()}
        </td>

        <td className="w-14 py-2.5 pr-4 text-center font-mono text-[11px] font-bold whitespace-nowrap text-f1-text-secondary tabular-nums">
          {post.likeCount}
        </td>
      </tr>
    );
  };

  const renderMobileRow = (post: Post, isNoticeRow: boolean) => {
    const isHot = !isNoticeRow && post.likeCount >= 100;
    return (
      <li
        key={post.id}
        className={cn(
          "px-3.5 py-3 transition-colors",
          isNoticeRow ? "bg-f1-red/[0.06]" : "bg-f1-surface"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Link
              href={`${ROUTES.community}/${post.id}`}
              className="group block"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                {isNoticeRow ? (
                  <span className="rounded bg-f1-red px-1.5 py-0.5 font-display text-[10px] font-black text-white">
                    {isKo ? "공지" : "NOTICE"}
                  </span>
                ) : (
                  <span
                    className="font-display text-[11px] font-bold"
                    style={{ color: CATEGORY_COLORS[post.category] }}
                  >
                    [{t.community.categories[post.category]}]
                  </span>
                )}
                {isHot ? (
                  <span className="rounded bg-amber-500/15 px-1 py-0.5 font-mono text-[9px] font-black text-amber-600 dark:text-amber-300">
                    HOT
                  </span>
                ) : null}
              </div>

              <h3
                className={cn(
                  "mt-1 line-clamp-2 text-sm leading-snug text-f1-text group-hover:text-f1-red",
                  isNoticeRow ? "font-display font-black" : "font-semibold"
                )}
              >
                {post.title}
                {post.commentCount > 0 ? (
                  <span className="ml-1.5 font-mono text-xs font-black text-f1-red">
                    [{post.commentCount}]
                  </span>
                ) : null}
              </h3>
            </Link>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-f1-text-muted">
              {isUuid(post.authorId) ? (
                <Link
                  href={`${ROUTES.users}/${post.authorId}`}
                  className="font-medium text-f1-text-secondary hover:text-f1-red"
                >
                  {post.authorName}
                </Link>
              ) : (
                <span className="font-medium text-f1-text-secondary">
                  {post.authorName}
                </span>
              )}
              <TeamFlairBadge teamId={post.authorTeamId} compact />
              <span>·</span>
              <time dateTime={post.createdAt} className="font-mono">
                {formatDate(post.createdAt, dateLocale)}
              </time>
              <span>·</span>
              <span className="font-mono tabular-nums">
                {isKo ? "조회" : "Views"} {post.viewCount.toLocaleString()}
              </span>
              <span>·</span>
              <span className="font-mono font-bold text-f1-text-secondary tabular-nums">
                ▲ {post.likeCount}
              </span>
            </div>
          </div>

          {post.imageUrl ? (
            <Link
              href={`${ROUTES.community}/${post.id}`}
              className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-f1-border bg-f1-bg-alt"
            >
              <Image
                src={post.imageUrl}
                alt={post.title}
                fill
                unoptimized
                sizes="56px"
                className="object-cover"
              />
            </Link>
          ) : null}
        </div>
      </li>
    );
  };

  return (
    <div className="space-y-4">
      <Card variant="default" className="overflow-hidden p-0">
        {/* Desktop Naver Cafe Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b-2 border-f1-border bg-f1-bg-alt font-display text-[11px] font-black tracking-wider text-f1-text-secondary uppercase">
                <th className="w-24 py-2.5 pr-2 pl-4 text-left">
                  {isKo ? "말머리" : "Category"}
                </th>
                <th className="py-2.5 pr-3 text-left">
                  {isKo ? "제목" : "Title"}
                </th>
                <th className="w-36 py-2.5 pr-2 text-left">
                  {isKo ? "작성자" : "Author"}
                </th>
                <th className="w-24 py-2.5 pr-2 text-center">
                  {isKo ? "작성일" : "Date"}
                </th>
                <th className="w-16 py-2.5 pr-2 text-center">
                  {isKo ? "조회" : "Views"}
                </th>
                <th className="w-14 py-2.5 pr-4 text-center">
                  {isKo ? "좋아요" : "Likes"}
                </th>
              </tr>
            </thead>
            <tbody>
              {safePage === 1
                ? visibleNotices.map((post) => renderDesktopRow(post, true))
                : null}
              {pagedRegular.map((post) => renderDesktopRow(post, false))}
            </tbody>
          </table>
        </div>

        {/* Mobile Naver Cafe Compact List */}
        <ul className="divide-y divide-f1-border md:hidden">
          {safePage === 1
            ? visibleNotices.map((post) => renderMobileRow(post, true))
            : null}
          {pagedRegular.map((post) => renderMobileRow(post, false))}
        </ul>
      </Card>

      {renderPagination()}
    </div>
  );
}
