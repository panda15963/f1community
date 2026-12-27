"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  isUuid,
  renderTextWithMentions,
} from "@/features/social/utils/mentionText";
import { ROUTES } from "@/lib/constants/routes";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils/formatDate";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { createComment, deleteComment } from "../services/postService";
import type { Comment } from "../types/post";
import { ReportContentButton } from "./ReportContentButton";

interface CommentListProps {
  postId: string;
  initialComments: Comment[];
}

interface ReplyTarget {
  parentId: string;
  authorName: string;
}

function isValidBroadcastComment(
  value: unknown,
  expectedPostId: string
): value is Comment {
  if (!value || typeof value !== "object") return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.id === "string" &&
    c.id.length > 0 &&
    c.postId === expectedPostId &&
    typeof c.authorName === "string" &&
    c.authorName.length > 0 &&
    typeof c.content === "string" &&
    c.content.trim().length > 0 &&
    typeof c.createdAt === "string"
  );
}

export function CommentList({ postId, initialComments }: CommentListProps) {
  const { t, locale, dateLocale } = useI18n();
  const isKo = locale === "ko";
  const { user, isAuthenticated } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const { openAuthModal } = useUiStore();

  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [draft, setDraft] = useState("");
  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  // Realtime Broadcast subscription (zero PostgreSQL WAL / RLS fan-out overhead)
  useEffect(() => {
    if (!hasSupabaseEnv()) return;

    let active = true;
    const supabase = createSupabaseBrowserClient();

    const detachChannel = () => {
      if (channelRef.current) {
        const current = channelRef.current;
        channelRef.current = null;
        void supabase.removeChannel(current);
      }
    };

    const attachChannel = () => {
      if (!active || channelRef.current) return;
      const channel = supabase
        .channel(`comments:${postId}`, {
          config: { broadcast: { self: false } },
        })
        .on("broadcast", { event: "comment_created" }, ({ payload }) => {
          if (!active || !isValidBroadcastComment(payload, postId)) return;
          setComments((prev) =>
            prev.some((c) => c.id === payload.id) ? prev : [...prev, payload]
          );
        })
        .on("broadcast", { event: "comment_deleted" }, ({ payload }) => {
          const id =
            payload &&
            typeof payload === "object" &&
            typeof (payload as { id?: unknown }).id === "string"
              ? (payload as { id: string }).id
              : null;
          if (!active || !id) return;
          setComments((prev) =>
            prev.filter((c) => c.id !== id && c.parentId !== id)
          );
        })
        .subscribe();

      channelRef.current = channel;
    };

    if (!document.hidden) {
      attachChannel();
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        detachChannel();
      } else {
        attachChannel();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      detachChannel();
    };
  }, [postId]);

  const { topLevel, repliesByParent } = useMemo(() => {
    const idSet = new Set(comments.map((c) => c.id));
    const roots: Comment[] = [];
    const grouped = new Map<string, Comment[]>();

    for (const c of comments) {
      if (c.parentId && idSet.has(c.parentId)) {
        const list = grouped.get(c.parentId) ?? [];
        list.push(c);
        grouped.set(c.parentId, list);
      } else {
        roots.push(c);
      }
    }

    return { topLevel: roots, repliesByParent: grouped };
  }, [comments]);

  const handleStartReply = (comment: Comment, rootParentId: string) => {
    setReplyTarget({
      parentId: rootParentId,
      authorName: comment.authorName,
    });
    const mention = `@${comment.authorName} `;
    setDraft((prev) => {
      const stripped = prev.replace(/^@[A-Za-z0-9가-힣._-]{2,24}\s+/, "");
      return `${mention}${stripped}`;
    });
    composerRef.current?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;

    if (hasSupabaseEnv() && !isAuthenticated) {
      openAuthModal("login");
      return;
    }

    setError(null);
    setSubmitting(true);
    const activeFlair = user?.favoriteTeamId ?? favoriteTeamId;
    const result = await createComment(
      postId,
      draft,
      user?.nickname ?? "PaddockFan",
      activeFlair,
      replyTarget?.parentId ?? null
    );
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.data) {
      const created = result.data;
      setComments((prev) =>
        prev.some((c) => c.id === created.id) ? prev : [...prev, created]
      );
      setDraft("");
      setReplyTarget(null);
      if (channelRef.current) {
        void channelRef.current.send({
          type: "broadcast",
          event: "comment_created",
          payload: created,
        });
      }
    }
  };

  const handleDelete = async (commentId: string) => {
    const result = await deleteComment(commentId);
    if (!result.error) {
      setComments((prev) =>
        prev.filter((c) => c.id !== commentId && c.parentId !== commentId)
      );
      if (channelRef.current) {
        void channelRef.current.send({
          type: "broadcast",
          event: "comment_deleted",
          payload: { id: commentId },
        });
      }
    }
  };

  const renderCommentBody = (
    comment: Comment,
    rootParentId: string,
    isReply: boolean
  ) => {
    const canDelete =
      comment.id.startsWith("local-") ||
      (user && (user.id === comment.authorId || user.role === "admin"));
    const hasProfileLink = isUuid(comment.authorId);

    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            {isReply ? (
              <span className="font-mono text-[10px] font-bold text-f1-red">
                ↳
              </span>
            ) : null}
            {hasProfileLink ? (
              <Link
                href={`${ROUTES.users}/${comment.authorId}`}
                className="font-display font-bold text-f1-text hover:text-f1-red hover:underline"
              >
                {comment.authorName}
              </Link>
            ) : (
              <span className="font-display font-bold text-f1-text">
                {comment.authorName}
              </span>
            )}
            <TeamFlairBadge teamId={comment.authorTeamId} compact />
          </div>
          <div className="flex items-center gap-3">
            <time
              dateTime={comment.createdAt}
              className="font-mono text-f1-text-muted"
            >
              {formatDate(comment.createdAt, dateLocale)}
            </time>
            <button
              type="button"
              onClick={() => handleStartReply(comment, rootParentId)}
              className="cursor-pointer font-display font-bold text-f1-text-secondary hover:text-f1-red"
            >
              {isKo ? "답글" : "Reply"}
            </button>
            {canDelete ? (
              <button
                type="button"
                onClick={() => void handleDelete(comment.id)}
                className="cursor-pointer font-semibold text-f1-text-muted hover:text-f1-red"
              >
                {t.postDetail.deleteComment}
              </button>
            ) : (
              <ReportContentButton
                targetType="comment"
                targetId={comment.id}
                targetPreview={comment.content}
                compact
              />
            )}
          </div>
        </div>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-f1-text-secondary">
          {renderTextWithMentions(comment.content)}
        </p>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-f1-border pb-3">
        <h2 className="font-display text-lg font-black text-f1-text">
          {t.postDetail.commentsTitle}{" "}
          <span className="font-mono text-sm text-f1-red">
            ({comments.length})
          </span>
        </h2>
        <span className="font-mono text-[11px] text-f1-text-muted">
          {isKo ? "@닉네임 멘션 알림 지원" : "Supports @mentions & replies"}
        </span>
      </div>

      {/* Comment Composer */}
      <form onSubmit={handleSubmit} className="space-y-3">
        {replyTarget ? (
          <div className="flex items-center justify-between gap-2 rounded-md border border-f1-red/40 bg-f1-red/10 px-3 py-1.5 text-xs">
            <span className="font-medium text-f1-text">
              {isKo
                ? `@${replyTarget.authorName}님에게 답글 작성 중`
                : `Replying to @${replyTarget.authorName}`}
            </span>
            <button
              type="button"
              onClick={() => setReplyTarget(null)}
              className="cursor-pointer font-mono text-[11px] font-bold text-f1-red hover:underline"
            >
              {isKo ? "취소" : "Cancel"}
            </button>
          </div>
        ) : null}

        <textarea
          ref={composerRef}
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            replyTarget
              ? isKo
                ? `@${replyTarget.authorName}님에게 답글을 남겨보세요...`
                : `Write a reply to @${replyTarget.authorName}...`
              : t.postDetail.commentPlaceholder
          }
          className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-base text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:text-sm"
        />
        {error ? <p className="text-xs font-medium text-f1-red">{error}</p> : null}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-f1-text-muted">
            {isAuthenticated ? user?.nickname : t.postDetail.signInToComment}
          </p>
          <Button type="submit" size="sm" disabled={submitting} className="uppercase">
            {replyTarget
              ? isKo
                ? "답글 등록"
                : "Post Reply"
              : t.postDetail.postComment}
          </Button>
        </div>
      </form>

      {comments.length === 0 ? (
        <EmptyState
          title={t.postDetail.noCommentsTitle}
          description={t.postDetail.noCommentsDesc}
        />
      ) : (
        <ul className="divide-y divide-f1-border rounded-lg border border-f1-border bg-f1-surface">
          {topLevel.map((comment) => {
            const replies = repliesByParent.get(comment.id) ?? [];
            return (
              <li key={comment.id} className="p-4">
                {renderCommentBody(comment, comment.id, false)}

                {replies.length > 0 ? (
                  <ul className="mt-3 space-y-3 border-l-2 border-f1-red/40 pl-4">
                    {replies.map((reply) => (
                      <li
                        key={reply.id}
                        className="rounded-lg border border-f1-border bg-f1-bg-alt/70 p-3"
                      >
                        {renderCommentBody(reply, comment.id, true)}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
