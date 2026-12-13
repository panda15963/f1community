import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { PostList } from "@/features/community/components/PostList";
import { getPosts } from "@/features/community/services/postService";

export const metadata: Metadata = {
  title: "커뮤니티",
};

export default async function CommunityPage() {
  const posts = await getPosts();

  return (
    <div>
      <PageHeader
        title="커뮤니티"
        description="레이스 토론, 테크 분석, F1 뉴스를 공유하는 공간입니다."
      />
      <PostList posts={posts} />
    </div>
  );
}
