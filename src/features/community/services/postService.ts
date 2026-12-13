import type { PostCategory } from "@/lib/constants/f1";
import type { ActionResult, PaginationParams } from "@/types/common";
import type { Comment, CreatePostInput, Post } from "../types/post";

export interface GetPostsParams extends PaginationParams {
  category?: PostCategory;
  query?: string;
}

export async function getPosts(_params: GetPostsParams = {}): Promise<Post[]> {
  void _params;
  // TODO: Replace with Supabase query against `posts` table
  return [];
}

export async function getPostById(_id: string): Promise<Post | null> {
  void _id;
  // TODO: Replace with Supabase single-row query
  return null;
}

export async function createPost(
  input: CreatePostInput
): Promise<ActionResult<Post>> {
  void input;
  // TODO: Replace with Supabase insert
  return { error: "게시글 작성 API가 아직 연결되지 않았습니다." };
}

export async function getCommentsByPostId(_postId: string): Promise<Comment[]> {
  void _postId;
  // TODO: Replace with Supabase query against `comments` table
  return [];
}
