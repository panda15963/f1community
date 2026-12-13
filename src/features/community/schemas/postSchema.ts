import { POST_CATEGORIES, type PostCategory } from "@/lib/constants/f1";
import type { CreatePostInput } from "../types/post";

export interface PostValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CreatePostInput, string>>;
}

const VALID_CATEGORIES = new Set<string>(POST_CATEGORIES.map((c) => c.id));

export function validatePostInput(input: CreatePostInput): PostValidationResult {
  const errors: Partial<Record<keyof CreatePostInput, string>> = {};

  if (!input.title.trim()) {
    errors.title = "제목을 입력해 주세요.";
  } else if (input.title.trim().length > 120) {
    errors.title = "제목은 120자 이내로 입력해 주세요.";
  }

  if (!input.content.trim()) {
    errors.content = "내용을 입력해 주세요.";
  }

  if (!VALID_CATEGORIES.has(input.category as PostCategory)) {
    errors.category = "올바른 카테고리를 선택해 주세요.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
