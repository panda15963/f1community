"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { POST_CATEGORIES, type PostCategory } from "@/lib/constants/f1";
import { validatePostInput } from "../schemas/postSchema";
import type { CreatePostInput } from "../types/post";

interface PostEditorProps {
  onSubmit?: (input: CreatePostInput) => Promise<void> | void;
}

export function PostEditor({ onSubmit }: PostEditorProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<PostCategory>("general");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input: CreatePostInput = { title, content, category };
    const validation = validatePostInput(input);

    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0];
      setErrorMessage(firstError ?? "입력 값을 확인해 주세요.");
      return;
    }

    setErrorMessage(null);
    await onSubmit?.(input);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="post-category" className="block text-sm font-medium">
          카테고리
        </label>
        <select
          id="post-category"
          value={category}
          onChange={(e) => setCategory(e.target.value as PostCategory)}
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        >
          {POST_CATEGORIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="post-title" className="block text-sm font-medium">
          제목
        </label>
        <input
          id="post-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="게시글 제목을 입력하세요"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div>
        <label htmlFor="post-content" className="block text-sm font-medium">
          내용
        </label>
        <textarea
          id="post-content"
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="내용을 입력하세요"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      {errorMessage ? (
        <p className="text-sm text-red-600">{errorMessage}</p>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit">작성하기</Button>
      </div>
    </form>
  );
}
