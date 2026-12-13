import { EmptyState } from "@/components/common/EmptyState";
import type { Post } from "../types/post";
import { PostCard } from "./PostCard";

interface PostListProps {
  posts: Post[];
}

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return (
      <EmptyState
        title="등록된 게시글이 없습니다"
        description="첫 번째 F1 커뮤니티 게시글을 작성해 보세요."
      />
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
