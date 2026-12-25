"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import type { Post } from "@/features/community/types/post";
import type { PostCategory } from "@/lib/constants/f1";
import { useI18n } from "@/stores/localeStore";
import type { AdminChatRow, AdminCommentRow } from "../services/adminService";

interface AdminModerationTabProps {
  posts: Post[];
  comments: AdminCommentRow[];
  chatMessages: AdminChatRow[];
  onTogglePin: (post: Post) => Promise<void>;
  onDeletePost: (postId: string) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
  onDeleteChat: (messageId: string) => Promise<void>;
}

type PostCategoryFilter = "all" | PostCategory;

function formatShortDate(iso: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return date.toISOString().slice(0, 10);
}

export function AdminModerationTab({
  posts,
  comments,
  chatMessages,
  onTogglePin,
  onDeletePost,
  onDeleteComment,
  onDeleteChat,
}: AdminModerationTabProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const [postQuery, setPostQuery] = useState("");
  const [postCategoryFilter, setPostCategoryFilter] =
    useState<PostCategoryFilter>("all");

  const filteredPosts = useMemo(() => {
    const q = postQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (postCategoryFilter !== "all" && post.category !== postCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q)
      );
    });
  }, [posts, postQuery, postCategoryFilter]);

  return (
    <div className="space-y-6">
      <Card variant="default" className="overflow-hidden p-0">
        <div className="flex flex-col justify-between gap-3 border-b border-f1-border p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo ? "게시글 관리" : "Posts Moderation"}
            </h2>
            <span className="font-mono text-xs text-f1-text-muted">
              ({filteredPosts.length})
            </span>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <input
              type="search"
              value={postQuery}
              onChange={(e) => setPostQuery(e.target.value)}
              placeholder={
                isKo ? "제목·작성자 검색..." : "Search title or author..."
              }
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-52"
            />
            <select
              aria-label={isKo ? "카테고리 필터" : "Category filter"}
              value={postCategoryFilter}
              onChange={(e) =>
                setPostCategoryFilter(e.target.value as PostCategoryFilter)
              }
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-xs text-f1-text uppercase sm:w-auto"
            >
              <option value="all">ALL</option>
              <option value="general">GENERAL</option>
              <option value="race">RACE</option>
              <option value="news">NEWS</option>
              <option value="tech">TECH</option>
            </select>
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="p-8 text-center text-xs text-f1-text-muted">
            {isKo ? "표시할 게시글이 없습니다." : "No posts found."}
          </div>
        ) : (
          <div className="max-h-[380px] divide-y divide-f1-border overflow-y-auto">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {post.isPinned ? (
                      <span className="rounded bg-f1-red px-1.5 py-0.5 font-display text-[10px] font-black text-white uppercase">
                        PINNED
                      </span>
                    ) : null}
                    <span className="font-mono uppercase text-f1-text-muted">
                      {post.category}
                    </span>
                    <span className="text-f1-text-secondary">
                      · {post.authorName}
                    </span>
                    <span className="font-mono text-[11px] text-f1-text-muted">
                      · {formatShortDate(post.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-display text-sm font-bold text-f1-text">
                    {post.title}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void onTogglePin(post)}
                  >
                    {post.isPinned ? t.admin.unpinPost : t.admin.pinPost}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                    onClick={() => void onDeletePost(post.id)}
                  >
                    {t.admin.deletePost}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card variant="default" className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-f1-border px-4 py-3">
            <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {isKo ? "최근 댓글 관리" : "Recent Comments"}
            </h3>
            <span className="font-mono text-[11px] text-f1-text-muted">
              {comments.length}
            </span>
          </div>
          {comments.length === 0 ? (
            <div className="p-6 text-center text-xs text-f1-text-muted">
              {isKo ? "최근 댓글이 없습니다." : "No recent comments."}
            </div>
          ) : (
            <div className="max-h-[340px] divide-y divide-f1-border overflow-y-auto">
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="flex items-start justify-between gap-3 p-3.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-f1-text">
                        {comment.authorName}
                      </span>
                      <span className="font-mono text-[10px] text-f1-text-muted">
                        {formatShortDate(comment.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 break-words text-f1-text-secondary">
                      {comment.content}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="shrink-0 text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                    onClick={() => void onDeleteComment(comment.id)}
                  >
                    {t.admin.deletePost}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card variant="default" className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-f1-border px-4 py-3">
            <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {isKo ? "실시간 채팅 관리" : "Live Race Chat"}
            </h3>
            <span className="font-mono text-[11px] text-f1-text-muted">
              {chatMessages.length}
            </span>
          </div>
          {chatMessages.length === 0 ? (
            <div className="p-6 text-center text-xs text-f1-text-muted">
              {isKo
                ? "최근 라이브 채팅 메시지가 없습니다."
                : "No recent live chat messages."}
            </div>
          ) : (
            <div className="max-h-[340px] divide-y divide-f1-border overflow-y-auto">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="flex items-start justify-between gap-3 p-3.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] font-semibold text-f1-red">
                        #{msg.roomId}
                      </span>
                      <span className="font-display font-bold text-f1-text">
                        {msg.authorName}
                      </span>
                      <span className="font-mono text-[10px] text-f1-text-muted">
                        {formatShortDate(msg.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 break-words text-f1-text-secondary">
                      {msg.content}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="shrink-0 text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                    onClick={() => void onDeleteChat(msg.id)}
                  >
                    {t.admin.deletePost}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
