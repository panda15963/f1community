import { EmptyState } from "@/components/common/EmptyState";
import { formatDate } from "@/lib/utils/formatDate";
import type { Comment } from "../types/post";

interface CommentListProps {
  comments: Comment[];
}

export function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return (
      <EmptyState
        title="댓글이 아직 없습니다"
        description="이 게시글에 첫 댓글을 남겨 보세요."
      />
    );
  }

  return (
    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {comments.map((comment) => (
        <li key={comment.id} className="py-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {comment.authorName}
            </span>
            <time dateTime={comment.createdAt}>
              {formatDate(comment.createdAt)}
            </time>
          </div>
          <p className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300">
            {comment.content}
          </p>
        </li>
      ))}
    </ul>
  );
}
