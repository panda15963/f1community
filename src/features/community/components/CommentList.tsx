"use client";

import { useEffect, useState, type FormEvent } from "react";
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

export function CommentList({ postId, initialComments }: CommentListProps) {
  const { t, dateLocale } = useI18n();
  const { user, isAuthenticated } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const { openAuthModal } = useUiStore();

  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Realtime subscription to Supabase comments table when configured
  useEffect(() => {
    if (!hasSupabaseEnv()) return;

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel(`comments:${postId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "comments",
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            post_id: string;
            author_id: string | null;
            author_name: string;
            author_team_id: string | null;
            content: string;
            created_at: string;
            updated_at: string;
          };
          setComments((prev) => {
            if (prev.some((c) => c.id === row.id)) return prev;
            return [
              ...prev,
              {
                id: row.id,
                postId: row.post_id,
                authorId: row.author_id ?? "",
                authorName: row.author_name,
                authorTeamId: row.author_team_id ?? undefined,
                content: row.content,
                createdAt: row.created_at,
                updatedAt: row.updated_at,
              },
            ];
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "comments",
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          const oldRow = payload.old as { id?: string };
          if (!oldRow.id) return;
          setComments((prev) => prev.filter((c) => c.id !== oldRow.id));
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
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
      setComments((prev) =>
        prev.some((c) => c.id === result.data!.id)
          ? prev
          : [...prev, result.data!]
      );
      setDraft("");
    }
  };

  const handleDelete = async (commentId: string) => {
    const result = await deleteComment(commentId);
    if (!result.error) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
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
