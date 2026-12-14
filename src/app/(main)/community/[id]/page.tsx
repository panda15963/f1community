import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PostDetailView } from "@/features/community/components/PostDetailView";
import {
  getCommentsByPostId,
  getPostById,
} from "@/features/community/services/postService";

interface PostDetailPageProps {
  params: Promise<{ id: string }>;
}

async function PostDetailLoader({ params }: PostDetailPageProps) {
  const { id } = await params;
  const [post, comments] = await Promise.all([
    getPostById(id),
    getCommentsByPostId(id),
  ]);

  if (!post) {
    notFound();
  }

  return <PostDetailView post={post} initialComments={comments} />;
}

export default function PostDetailPage({ params }: PostDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-tr-2xl border border-f1-border bg-f1-surface" />
      }
    >
      <PostDetailLoader params={params} />
    </Suspense>
  );
}
