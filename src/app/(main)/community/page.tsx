import type { Metadata } from "next";
import { PostList } from "@/features/community/components/PostList";
import { getPosts } from "@/features/community/services/postService";

export const metadata: Metadata = {
  title: "Community",
};

export default async function CommunityPage() {
  const posts = await getPosts();

  return <PostList posts={posts} />;
}
