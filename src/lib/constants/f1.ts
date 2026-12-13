export const CURRENT_F1_SEASON = 2026;

export const POST_CATEGORIES = [
  { id: "general", label: "자유" },
  { id: "race", label: "레이스 토론" },
  { id: "news", label: "뉴스" },
  { id: "tech", label: "테크/전략" },
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number]["id"];
