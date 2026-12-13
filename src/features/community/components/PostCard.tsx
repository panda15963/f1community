import { Card } from "@/components/common/Card";
import { formatDate } from "@/lib/utils/formatDate";
import type { Post } from "../types/post";

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
      <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="rounded bg-zinc-100 px-2 py-0.5 font-medium uppercase dark:bg-zinc-800">
          {post.category}
        </span>
        <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
      </div>
      <h2 className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {post.title}
      </h2>
      <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
        {post.content}
      </p>
      <div className="mt-4 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>{post.authorName}</span>
        <span>
          조회 {post.viewCount} · 좋아요 {post.likeCount} · 댓글 {post.commentCount}
        </span>
      </div>
    </Card>
  );
}
