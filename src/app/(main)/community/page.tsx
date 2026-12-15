import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { PostList } from "@/features/community/components/PostList";
import { getPosts } from "@/features/community/services/postService";

export const metadata: Metadata = {
  title: "Community",
};

async function CommunityContent() {
  const posts = await getPosts();
  return <PostList posts={posts} />;
}

export default function CommunityPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <CommunityContent />
    </Suspense>
  );
}
