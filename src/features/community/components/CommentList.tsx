"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils/formatDate";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { createComment, deleteComment } from "../services/postService";
import type { Comment } from "../types/post";

interface CommentListProps {
  postId: string;
  initialComments: Comment[];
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
  const { t, dateLocale } = useI18n();
  const { user, isAuthenticated } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const { openAuthModal } = useUiStore();

  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const channelRef = useRef<RealtimeChannel | null>(null);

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
          setComments((prev) => prev.filter((c) => c.id !== id));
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
      activeFlair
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
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      if (channelRef.current) {
        void channelRef.current.send({
          type: "broadcast",
          event: "comment_deleted",
          payload: { id: commentId },
        });
      }
    }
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
      </div>

      {/* Comment Composer */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.postDetail.commentPlaceholder}
          className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2.5 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
        />
        {error ? <p className="text-xs font-medium text-f1-red">{error}</p> : null}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-f1-text-muted">
            {isAuthenticated ? user?.nickname : t.postDetail.signInToComment}
          </p>
          <Button type="submit" size="sm" disabled={submitting} className="uppercase">
            {t.postDetail.postComment}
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
          {comments.map((comment) => {
            const canDelete =
              comment.id.startsWith("local-") ||
              (user && (user.id === comment.authorId || user.role === "admin"));

            return (
              <li key={comment.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-f1-text">
                      {comment.authorName}
                    </span>
                    <TeamFlairBadge teamId={comment.authorTeamId} compact />
                  </div>
                  <div className="flex items-center gap-3">
                    <time
                      dateTime={comment.createdAt}
                      className="font-mono text-f1-text-muted"
                    >
                      {formatDate(comment.createdAt, dateLocale)}
                    </time>
                    {canDelete ? (
                      <button
                        type="button"
                        onClick={() => void handleDelete(comment.id)}
                        className="cursor-pointer font-semibold text-f1-text-muted hover:text-f1-red"
                      >
                        {t.postDetail.deleteComment}
                      </button>
                    ) : null}
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-f1-text-secondary">
                  {comment.content}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
