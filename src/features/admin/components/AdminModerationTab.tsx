"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import type { Post } from "@/features/community/types/post";
import type { PostCategory } from "@/lib/constants/f1";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type { AdminChatRow, AdminCommentRow } from "../services/adminService";

interface ContentReportRow {
  id: string;
  reporter_email: string;
  target_type: "post" | "comment";
  target_id: string;
  target_preview: string;
  reason: string;
  details: string;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
}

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
  const [reports, setReports] = useState<ContentReportRow[]>([]);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reportsMissingTable, setReportsMissingTable] = useState(false);

  const fetchReportsPayload = async () => {
    const res = await fetch("/api/reports", { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as {
      reports?: ContentReportRow[];
      tableMissing?: boolean;
    };
  };

  const loadReports = async () => {
    setReportsLoading(true);
    try {
      const data = await fetchReportsPayload();
      if (data) {
        setReports(data.reports ?? []);
        setReportsMissingTable(Boolean(data.tableMissing));
      }
    } finally {
      setReportsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    void fetchReportsPayload()
      .then((data) => {
        if (!active || !data) return;
        setReports(data.reports ?? []);
        setReportsMissingTable(Boolean(data.tableMissing));
      })
      .finally(() => {
        if (active) setReportsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateReport = async (
    id: string,
    status: "resolved" | "dismissed"
  ) => {
    const res = await fetch("/api/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
    }
  };

  const openReportCount = reports.filter((r) => r.status === "open").length;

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
      {/* Reported Content Queue (UGC Moderation) */}
      <Card variant="red" className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border p-4">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo ? "신고 접수함" : "Reported Content Queue"}
            </h2>
            {openReportCount > 0 ? (
              <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                {openReportCount} OPEN
              </span>
            ) : null}
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={reportsLoading}
            onClick={() => void loadReports()}
          >
            {reportsLoading
              ? isKo
                ? "불러오는 중..."
                : "Loading..."
              : isKo
                ? "새로고침"
                : "Refresh"}
          </Button>
        </div>

        {reportsMissingTable ? (
          <div className="p-5 text-xs text-amber-600 dark:text-amber-300">
            {isKo
              ? "content_reports 테이블이 아직 적용되지 않았습니다. supabase db push --remote 로 마이그레이션을 반영해 주세요."
              : "content_reports table not found yet. Run supabase db push --remote to apply migration."}
          </div>
        ) : reports.length === 0 ? (
          <div className="p-6 text-center text-xs text-f1-text-muted">
            {isKo
              ? "접수된 신고가 없습니다."
              : "No content reports submitted yet."}
          </div>
        ) : (
          <div className="max-h-[300px] divide-y divide-f1-border overflow-y-auto">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase">
                    <span
                      className={cn(
                        "rounded border px-1.5 py-0.5 font-bold",
                        report.status === "open"
                          ? "border-f1-red/50 bg-f1-red/12 text-f1-red"
                          : "border-f1-border bg-f1-bg-alt text-f1-text-muted"
                      )}
                    >
                      {report.status}
                    </span>
                    <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-bold text-f1-text">
                      {report.target_type} · {report.reason}
                    </span>
                    <span className="text-f1-text-muted">
                      {report.reporter_email} · {formatShortDate(report.created_at)}
                    </span>
                  </div>
                  <p className="truncate text-xs font-semibold text-f1-text">
                    {report.target_preview || report.target_id}
                  </p>
                  {report.details ? (
                    <p className="text-xs text-f1-text-secondary">
                      {report.details}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {report.status === "open" ? (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                        onClick={async () => {
                          if (report.target_type === "post") {
                            await onDeletePost(report.target_id);
                          } else {
                            await onDeleteComment(report.target_id);
                          }
                          await handleUpdateReport(report.id, "resolved");
                        }}
                      >
                        {isKo ? "삭제 & 처리" : "Delete & Resolve"}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          void handleUpdateReport(report.id, "dismissed")
                        }
                      >
                        {isKo ? "기각" : "Dismiss"}
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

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
