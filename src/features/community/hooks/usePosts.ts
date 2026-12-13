"use client";

import { useCallback, useEffect, useState } from "react";
import { getPosts, type GetPostsParams } from "../services/postService";
import type { Post } from "../types/post";

export function usePosts(params?: GetPostsParams) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const category = params?.category;
  const query = params?.query;
  const page = params?.page;
  const limit = params?.limit;

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getPosts({ category, query, page, limit });
      setPosts(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "게시글을 불러오지 못했습니다."
      );
    } finally {
      setIsLoading(false);
    }
  }, [category, query, page, limit]);

  useEffect(() => {
    let cancelled = false;

    getPosts({ category, query, page, limit })
      .then((data) => {
        if (!cancelled) {
          setPosts(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "게시글을 불러오지 못했습니다."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [category, query, page, limit]);

  return { posts, isLoading, error, refetch };
}
