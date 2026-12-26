import type { PostCategory } from "@/lib/constants/f1";
import type { BaseEntity } from "@/types/common";

export interface Post extends BaseEntity {
  title: string;
  content: string;
  category: PostCategory;
  authorId: string;
  authorName: string;
  authorTeamId?: string;
  imageUrl?: string;
  isPinned?: boolean;
  viewCount: number;
  likeCount: number;
  commentCount: number;
}

export interface Comment extends BaseEntity {
  postId: string;
  parentId?: string | null;
  authorId: string;
  authorName: string;
  authorTeamId?: string;
  content: string;
}

export interface CreatePostInput {
  title: string;
  content: string;
  category: PostCategory;
  imageUrl?: string | null;
}
