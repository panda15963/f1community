"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/common/Card";
import { getMyProfilePostsAndBookmarks } from "@/features/community/services/engagementService";
import type { Post } from "@/features/community/types/post";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

export function ProfileActivityCard() {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [tab, setTab] = useState<"authored" | "bookmarks">("authored");
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void getMyProfilePostsAndBookmarks().then((data) => {
      if (!active) return;
      setMyPosts(data.myPosts);
      setBookmarkedPosts(data.bookmarkedPosts);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const list = tab === "authored" ? myPosts : bookmarkedPosts;

  return (
    <Card variant="default" className="overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border px-5 py-3.5">
        <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
          {isKo ? "내 커뮤니티 활동 · 북마크" : "My Posts & Bookmarks"}
        </h2>
        <div className="inline-flex rounded-md border border-f1-border bg-f1-bg-alt p-0.5 font-mono text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setTab("authored")}
            className={cn(
              "cursor-pointer rounded px-2.5 py-1 transition-colors",
              tab === "authored"
                ? "bg-f1-red text-white"
                : "text-f1-text-secondary hover:text-f1-text"
            )}
          >
            {isKo ? `내 글 (${myPosts.length})` : `My Posts (${myPosts.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab("bookmarks")}
            className={cn(
              "cursor-pointer rounded px-2.5 py-1 transition-colors",
              tab === "bookmarks"
                ? "bg-f1-red text-white"
                : "text-f1-text-secondary hover:text-f1-text"
            )}
          >
            {isKo
              ? `북마크 (${bookmarkedPosts.length})`
              : `Saved (${bookmarkedPosts.length})`}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-6 text-center font-mono text-xs text-f1-text-muted">
          Loading...
        </div>
      ) : list.length === 0 ? (
        <div className="p-6 text-center text-xs text-f1-text-muted">
          {tab === "authored"
            ? isKo
              ? "작성한 게시글이 아직 없습니다."
              : "You haven't published any posts yet."
            : isKo
              ? "북마크한 게시글이 없습니다. 게시글 상세 화면에서 ☆ 북마크를 눌러 저장해 보세요."
              : "No bookmarked posts yet. Tap Save on any post to bookmark it here."}
        </div>
      ) : (
        <div className="max-h-72 divide-y divide-f1-border overflow-y-auto">
          {list.map((post) => (
            <Link
              key={post.id}
              href={`${ROUTES.community}/${post.id}`}
              className="flex items-center justify-between gap-3 px-5 py-3 text-xs transition-colors hover:bg-f1-bg-alt"
            >
              <div className="min-w-0">
                <span className="font-mono text-[10px] font-bold text-f1-red uppercase">
                  {post.category}
                </span>
                <p className="mt-0.5 truncate font-display text-sm font-bold text-f1-text">
                  {post.title}
                </p>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-f1-text-muted tabular-nums">
                ▲ {post.likeCount} · 💬 {post.commentCount}
              </span>
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}
