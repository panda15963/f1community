"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { LiveRaceChat } from "@/features/live/components/LiveRaceChat";
import { CommunityPollWidget } from "@/features/social/components/CommunityPollWidget";
import { POST_CATEGORIES, type PostCategory } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { validatePostInput } from "../schemas/postSchema";
import {
  getMyBookmarkedPostIds,
  uploadPostImage,
} from "../services/engagementService";
import { createPost } from "../services/postService";
import type { Post } from "../types/post";
import { LiveF1NewsFeed } from "./LiveF1NewsFeed";
import { PostCard } from "./PostCard";

interface PostListProps {
  posts: Post[];
}

type CommunitySection =
  | "all"
  | "pinned"
  | PostCategory
  | "news-wire"
  | "mine"
  | "saved";

const CATEGORY_DOT_COLORS: Record<PostCategory, string> = {
  race: "#FF8000",
  news: "#3671C6",
  tech: "#E10600",
  general: "#76768A",
};

const TRENDING_TAGS = [
  "#AbuDhabiGP",
  "#2026Regulations",
  "#ActiveAero",
  "#TyreStrategy",
  "#Qualifying",
];

export function PostList({ posts: initialPosts }: PostListProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const { user, isAuthenticated } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const { openAuthModal } = useUiStore();

  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [activeSection, setActiveSection] = useState<CommunitySection>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"popular" | "latest">("popular");
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  // Composer state
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState<PostCategory>("race");
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [draftImageUrl, setDraftImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    let active = true;
    void getMyBookmarkedPostIds().then((ids) => {
      if (active) setBookmarkedIds(ids);
    });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const currentUserId = user?.id ?? null;
  const effectiveSection: CommunitySection =
    !isAuthenticated && (activeSection === "mine" || activeSection === "saved")
      ? "all"
      : activeSection;

  const counts = useMemo(() => {
    const byCat: Record<PostCategory, number> = {
      race: 0,
      news: 0,
      tech: 0,
      general: 0,
    };
    let pinned = 0;
    let mine = 0;
    const savedSet = new Set(bookmarkedIds);
    let saved = 0;

    for (const post of posts) {
      byCat[post.category] = (byCat[post.category] ?? 0) + 1;
      if (post.isPinned) pinned += 1;
      if (currentUserId && post.authorId === currentUserId) mine += 1;
      if (savedSet.has(post.id)) saved += 1;
    }

    return {
      all: posts.length,
      pinned,
      mine,
      saved,
      ...byCat,
    };
  }, [posts, currentUserId, bookmarkedIds]);

  const filteredPosts = useMemo(() => {
    if (effectiveSection === "news-wire") return [];
    const query = searchQuery.trim().toLowerCase();
    const savedSet = new Set(bookmarkedIds);

    const list = posts.filter((post) => {
      let matchesSection = true;
      if (effectiveSection === "pinned") {
        matchesSection = Boolean(post.isPinned);
      } else if (effectiveSection === "mine") {
        matchesSection = Boolean(currentUserId && post.authorId === currentUserId);
      } else if (effectiveSection === "saved") {
        matchesSection = savedSet.has(post.id);
      } else if (effectiveSection !== "all") {
        matchesSection = post.category === effectiveSection;
      }

      const matchesQuery =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        post.authorName.toLowerCase().includes(query);
      return matchesSection && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (Boolean(b.isPinned) !== Boolean(a.isPinned)) {
        return b.isPinned ? 1 : -1;
      }
      return sortBy === "popular"
        ? b.likeCount - a.likeCount
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [posts, effectiveSection, searchQuery, sortBy, currentUserId, bookmarkedIds]);

  const pinnedInFeed = useMemo(
    () =>
      effectiveSection === "all" && !searchQuery.trim()
        ? filteredPosts.filter((p) => p.isPinned)
        : [],
    [effectiveSection, searchQuery, filteredPosts]
  );

  const regularInFeed = useMemo(
    () =>
      effectiveSection === "all" && !searchQuery.trim()
        ? filteredPosts.filter((p) => !p.isPinned)
        : filteredPosts,
    [effectiveSection, searchQuery, filteredPosts]
  );

  const sectionMeta = useMemo(() => {
    switch (effectiveSection) {
      case "all":
        return {
          title: isKo ? "전체 게시글" : t.community.allCategories,
          desc: isKo
            ? "공지사항과 팬들의 레이스·테크·자유 토론을 한눈에 확인하세요."
            : "All paddock notices, race debriefs, tech analysis, and fan talk.",
        };
      case "pinned":
        return {
          title: isKo ? "공지 · 고정글" : "Notices & Pinned",
          desc: isKo
            ? "커뮤니티 주요 공지와 상단 고정된 핵심 소식입니다."
            : "Official paddock notices and highlighted community posts.",
        };
      case "news-wire":
        return {
          title: isKo ? "실시간 F1 뉴스 속보" : "Live F1 News Wire",
          desc: isKo
            ? "FIA·F1·팀·드라이버·스폰서 관련 최신 해외 매체 소식을 실시간으로 확인합니다."
            : "Real-time FIA, F1, constructor, driver & sponsor headlines.",
        };
      case "mine":
        return {
          title: isKo ? "내가 쓴 글" : "My Posts",
          desc: isKo
            ? "내가 커뮤니티에 작성한 게시글 목록입니다."
            : "Posts you have published in the F1 Community.",
        };
      case "saved":
        return {
          title: isKo ? "북마크한 글" : "Bookmarked Posts",
          desc: isKo
            ? "다시 보기 위해 저장해 둔 게시글 목록입니다."
            : "Posts you saved for quick reference.",
        };
      default:
        return {
          title: t.community.categories[effectiveSection],
          desc: isKo
            ? `${t.community.categories[effectiveSection]} 카테고리의 최신 토론입니다.`
            : `Latest discussions in ${t.community.categories[effectiveSection]}.`,
        };
    }
  }, [effectiveSection, isKo, t]);

  const handleImagePick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setComposerError(null);
    setUploadingImage(true);
    const res = await uploadPostImage(file);
    setUploadingImage(false);
    if (res.error) {
      setComposerError(res.error);
      return;
    }
    if (res.data?.url) {
      setDraftImageUrl(res.data.url);
    }
  };

  const handleSelectSection = (section: CommunitySection) => {
    setActiveSection(section);
    if (
      section === "race" ||
      section === "news" ||
      section === "tech" ||
      section === "general"
    ) {
      setDraftCategory(section);
    }
  };

  const handleNewPostClick = () => {
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    if (activeSection === "news-wire") {
      setActiveSection("all");
    }
    setComposerError(null);
    setIsComposerOpen((prev) => !prev);
  };

  const handleCreatePost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validatePostInput({
      title: draftTitle,
      content: draftContent,
      category: draftCategory,
    });

    if (!validation.valid) {
      setComposerError(Object.values(validation.errors)[0] ?? null);
      return;
    }

    setComposerError(null);
    setIsPosting(true);
    const result = await createPost(
      {
        title: draftTitle,
        content: draftContent,
        category: draftCategory,
        imageUrl: draftImageUrl,
      },
      user?.favoriteTeamId ?? favoriteTeamId
    );
    setIsPosting(false);

    if (result.error) {
      setComposerError(result.error);
      return;
    }

    if (result.data) {
      const created = result.data;
      setPosts((prev) => [created, ...prev]);
      setDraftTitle("");
      setDraftContent("");
      setDraftImageUrl(null);
      setIsComposerOpen(false);
      if (
        effectiveSection !== "all" &&
        effectiveSection !== "mine" &&
        effectiveSection !== created.category
      ) {
        setActiveSection(created.category);
      }
      if (searchQuery.trim()) {
        setSearchQuery("");
      }
    }
  };

  const boardMenuItems: Array<{
    key: CommunitySection;
    label: string;
    count: number;
    dotColor?: string;
  }> = [
    {
      key: "all",
      label: isKo ? "전체 글" : t.community.allCategories,
      count: counts.all,
      dotColor: "#E10600",
    },
    {
      key: "pinned",
      label: isKo ? "공지 · 고정글" : "Notices",
      count: counts.pinned,
      dotColor: "#F59E0B",
    },
    ...POST_CATEGORIES.map((cat) => ({
      key: cat.id as CommunitySection,
      label: t.community.categories[cat.id],
      count: counts[cat.id],
      dotColor: CATEGORY_DOT_COLORS[cat.id],
    })),
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={t.community.eyebrow}
        title={t.community.title}
        description={t.community.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href={ROUTES.lounge}>
              <Button variant="secondary" size="sm" className="uppercase">
                {isKo ? "패독 라운지 · DM" : "Paddock Lounge & DM"}
              </Button>
            </Link>
            <span className="lg:hidden">
              <Button
                variant="primary"
                size="sm"
                className="uppercase"
                onClick={handleNewPostClick}
              >
                + {t.community.newPost}
              </Button>
            </span>
          </div>
        }
      />

      {/* Mobile Compact Horizontal Menu (< lg) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {boardMenuItems.map((item) => {
          const isActive = effectiveSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleSelectSection(item.key)}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-display text-xs font-bold transition-colors",
                isActive
                  ? "border-f1-red bg-f1-red text-white"
                  : "border-f1-border bg-f1-surface text-f1-text-secondary"
              )}
            >
              <span>{item.label}</span>
              <span className="font-mono text-[10px] opacity-80">
                {item.count}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => handleSelectSection("news-wire")}
          className={cn(
            "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-display text-xs font-bold transition-colors",
            effectiveSection === "news-wire"
              ? "border-f1-red bg-f1-red text-white"
              : "border-f1-border bg-f1-surface text-f1-text-secondary"
          )}
        >
          <span className="f1-live-dot h-1.5 w-1.5 rounded-full bg-current" />
          <span>{isKo ? "실시간 뉴스" : "Live News"}</span>
        </button>
        {isAuthenticated ? (
          <>
            <button
              type="button"
              onClick={() => handleSelectSection("mine")}
              className={cn(
                "shrink-0 cursor-pointer rounded-full border px-3 py-1.5 font-display text-xs font-bold transition-colors",
                effectiveSection === "mine"
                  ? "border-f1-red bg-f1-red text-white"
                  : "border-f1-border bg-f1-surface text-f1-text-secondary"
              )}
            >
              {isKo ? "내가 쓴 글" : "My Posts"}
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection("saved")}
              className={cn(
                "shrink-0 cursor-pointer rounded-full border px-3 py-1.5 font-display text-xs font-bold transition-colors",
                effectiveSection === "saved"
                  ? "border-f1-red bg-f1-red text-white"
                  : "border-f1-border bg-f1-surface text-f1-text-secondary"
              )}
            >
              {isKo ? "북마크" : "Saved"}
            </button>
          </>
        ) : null}
      </div>

      {/* 3-Zone Community Layout: Left Navigation Sidebar + Center Reading Area + Right Pit Wall */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* LEFT SIDEBAR MENU (Desktop) */}
        <aside className="hidden lg:sticky lg:top-20 lg:block lg:w-60 lg:shrink-0">
          <Card variant="default" className="divide-y divide-f1-border overflow-hidden p-0">
            {/* Quick Action */}
            <div className="p-3.5">
              <Button
                variant="primary"
                size="sm"
                onClick={handleNewPostClick}
                className="w-full justify-center uppercase"
              >
                + {t.community.newPost}
              </Button>
            </div>

            {/* Section 1: Community Boards */}
            <div className="p-3">
              <p className="mb-2 px-2.5 font-mono text-[10px] font-bold tracking-[0.16em] text-f1-text-muted uppercase">
                {isKo ? "게시판 메뉴" : "BOARDS"}
              </p>
              <nav aria-label="Community boards" className="space-y-0.5">
                {boardMenuItems.map((item) => {
                  const isActive = effectiveSection === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleSelectSection(item.key)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold transition-colors",
                        isActive
                          ? "bg-f1-red/12 text-f1-red"
                          : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: item.dotColor }}
                        />
                        <span className="truncate font-display">
                          {item.label}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
                          isActive
                            ? "bg-f1-red text-white"
                            : "bg-f1-chip text-f1-text-muted"
                        )}
                      >
                        {item.count}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Section 2: Live F1 News Wire */}
            <div className="p-3">
              <p className="mb-2 px-2.5 font-mono text-[10px] font-bold tracking-[0.16em] text-f1-text-muted uppercase">
                {isKo ? "실시간 뉴스 피드" : "LIVE WIRE"}
              </p>
              <button
                type="button"
                onClick={() => handleSelectSection("news-wire")}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold transition-colors",
                  effectiveSection === "news-wire"
                    ? "bg-f1-red/12 text-f1-red"
                    : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text"
                )}
              >
                <span className="flex items-center gap-2">
                  <span className="f1-live-dot h-2 w-2 shrink-0 rounded-full bg-f1-red" />
                  <span className="font-display">
                    {isKo ? "실시간 F1 뉴스 속보" : "Live F1 News"}
                  </span>
                </span>
                <span className="rounded bg-f1-red/15 px-1.5 py-0.5 font-mono text-[9px] font-black text-f1-red">
                  RSS
                </span>
              </button>
            </div>

            {/* Section 3: Paddock Social & Lounge */}
            <div className="p-3">
              <p className="mb-2 px-2.5 font-mono text-[10px] font-bold tracking-[0.16em] text-f1-text-muted uppercase">
                {isKo ? "패독 소통" : "PADDOCK SOCIAL"}
              </p>
              <div className="space-y-0.5">
                <Link
                  href={`${ROUTES.lounge}?tab=rooms`}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 font-display text-xs font-bold text-f1-text-secondary transition-colors hover:bg-f1-bg-alt hover:text-f1-text"
                >
                  <span>{isKo ? "멀티 채팅방 (14)" : "Chat Rooms (14)"}</span>
                  <span className="font-mono text-[10px] text-f1-text-muted">
                    &rsaquo;
                  </span>
                </Link>
                <Link
                  href={`${ROUTES.lounge}?tab=dm`}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 font-display text-xs font-bold text-f1-text-secondary transition-colors hover:bg-f1-bg-alt hover:text-f1-text"
                >
                  <span>{isKo ? "1:1 메시지 (DM)" : "Direct Messages"}</span>
                  <span className="font-mono text-[10px] text-f1-text-muted">
                    &rsaquo;
                  </span>
                </Link>
                <Link
                  href={`${ROUTES.lounge}?tab=polls`}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 font-display text-xs font-bold text-f1-text-secondary transition-colors hover:bg-f1-bg-alt hover:text-f1-text"
                >
                  <span>{isKo ? "실시간 팬 투표" : "Live Fan Polls"}</span>
                  <span className="font-mono text-[10px] text-f1-text-muted">
                    &rsaquo;
                  </span>
                </Link>
              </div>
            </div>

            {/* Section 4: My Activity */}
            <div className="p-3">
              <p className="mb-2 px-2.5 font-mono text-[10px] font-bold tracking-[0.16em] text-f1-text-muted uppercase">
                {isKo ? "내 활동" : "MY ACTIVITY"}
              </p>
              {isAuthenticated ? (
                <div className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => handleSelectSection("mine")}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-display text-xs font-bold transition-colors",
                        effectiveSection === "mine"
                          ? "bg-f1-red/12 text-f1-red"
                          : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text"
                      )}
                    >
                      <span>{isKo ? "내가 쓴 글" : "My Posts"}</span>
                      <span className="font-mono text-[10px] tabular-nums opacity-75">
                        {counts.mine}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("saved")}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-display text-xs font-bold transition-colors",
                        effectiveSection === "saved"
                          ? "bg-f1-red/12 text-f1-red"
                          : "text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text"
                      )}
                  >
                    <span>{isKo ? "북마크한 글" : "Bookmarks"}</span>
                    <span className="font-mono text-[10px] tabular-nums opacity-75">
                      {counts.saved}
                    </span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="w-full cursor-pointer rounded-lg border border-dashed border-f1-border px-2.5 py-2 text-left text-[11px] font-medium text-f1-text-muted transition-colors hover:border-f1-red hover:text-f1-red"
                >
                  {isKo
                    ? "로그인해 내 글·북마크 관리하기 →"
                    : "Sign in to view your posts & saves →"}
                </button>
              )}
            </div>
          </Card>
        </aside>

        {/* CENTER MAIN FEED AREA */}
        <section className="min-w-0 flex-1 space-y-5">
          {/* Active Section Header + Search / Sort Bar */}
          <Card variant="default" className="p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg font-black text-f1-text">
                    {sectionMeta.title}
                  </h2>
                  {effectiveSection !== "news-wire" ? (
                    <span className="rounded-full bg-f1-chip px-2 py-0.5 font-mono text-[11px] font-bold text-f1-text-secondary tabular-nums">
                      {filteredPosts.length}
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-xs text-f1-text-muted">
                  {sectionMeta.desc}
                </p>
              </div>

              {effectiveSection !== "news-wire" ? (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.community.searchPlaceholder}
                    className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-48"
                  />
                  <div className="inline-flex shrink-0 rounded-md border border-f1-border bg-f1-bg-alt p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setSortBy("popular")}
                      className={cn(
                        "cursor-pointer rounded px-2.5 py-1 transition-colors",
                        sortBy === "popular"
                          ? "bg-f1-red text-white"
                          : "text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      {t.community.sortPopular}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSortBy("latest")}
                      className={cn(
                        "cursor-pointer rounded px-2.5 py-1 transition-colors",
                        sortBy === "latest"
                          ? "bg-f1-red text-white"
                          : "text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      {t.community.sortLatest}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            {searchQuery.trim() && effectiveSection !== "news-wire" ? (
              <div className="mt-3 flex items-center justify-between border-t border-f1-border pt-2.5 text-xs">
                <span className="text-f1-text-secondary">
                  {isKo ? "검색어:" : "Filtering by:"}{" "}
                  <strong className="font-mono text-f1-red">
                    {searchQuery}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="cursor-pointer font-mono text-[11px] font-bold text-f1-text-muted hover:text-f1-red"
                >
                  ✕ {isKo ? "초기화" : "Clear"}
                </button>
              </div>
            ) : null}
          </Card>

          {/* Inline Post Composer */}
          {isComposerOpen && effectiveSection !== "news-wire" ? (
            <Card variant="red" className="p-5">
              <form onSubmit={handleCreatePost} className="space-y-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  {POST_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setDraftCategory(cat.id)}
                      className={cn(
                        "cursor-pointer rounded-full px-3 py-1 font-display text-xs font-bold transition-colors",
                        draftCategory === cat.id
                          ? "bg-f1-red text-white"
                          : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      {t.community.categories[cat.id]}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder={isKo ? "제목을 입력하세요" : "Title"}
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
                />
                <textarea
                  rows={4}
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  placeholder={t.community.description}
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => void handleImagePick(e)}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={uploadingImage}
                    onClick={() => imageInputRef.current?.click()}
                  >
                    {uploadingImage
                      ? isKo
                        ? "업로드 중..."
                        : "Uploading..."
                      : isKo
                        ? "📷 이미지 첨부 (최대 5MB)"
                        : "📷 Attach Image (max 5MB)"}
                  </Button>
                  {draftImageUrl ? (
                    <div className="flex items-center gap-2">
                      <Image
                        src={draftImageUrl}
                        alt="Attachment preview"
                        width={48}
                        height={36}
                        unoptimized
                        className="h-9 w-12 rounded border border-f1-border object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setDraftImageUrl(null)}
                        className="cursor-pointer font-mono text-xs font-bold text-f1-red hover:underline"
                      >
                        ✕ {isKo ? "제거" : "Remove"}
                      </button>
                    </div>
                  ) : null}
                </div>

                {composerError ? (
                  <p className="text-xs font-medium text-f1-red">
                    {composerError}
                  </p>
                ) : null}

                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsComposerOpen(false)}
                  >
                    {t.pwa.dismiss}
                  </Button>
                  <Button type="submit" size="sm" disabled={isPosting}>
                    {t.community.newPost}
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          {/* Main View: Dedicated Live News Wire OR Separated Pinned / Community Feed */}
          {effectiveSection === "news-wire" ? (
            <LiveF1NewsFeed
              existingPosts={posts}
              initialLimit={12}
              onPostPublished={(newPost) =>
                setPosts((prev) => [newPost, ...prev])
              }
            />
          ) : filteredPosts.length === 0 ? (
            <EmptyState
              title={t.community.emptyTitle}
              description={t.community.emptyDesc}
            />
          ) : (
            <div className="space-y-6">
              {pinnedInFeed.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-f1-border pb-2">
                    <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-f1-red uppercase">
                      {isKo ? "공지 · 고정 게시글" : "PINNED NOTICES"}
                    </span>
                    <span className="font-mono text-[11px] text-f1-text-muted tabular-nums">
                      {pinnedInFeed.length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {pinnedInFeed.map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                </div>
              ) : null}

              {regularInFeed.length > 0 ? (
                <div className="space-y-3">
                  {pinnedInFeed.length > 0 ? (
                    <div className="flex items-center justify-between border-b border-f1-border pb-2">
                      <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-f1-text-muted uppercase">
                        {isKo ? "커뮤니티 토론" : "COMMUNITY DISCUSSIONS"}
                      </span>
                      <span className="font-mono text-[11px] text-f1-text-muted tabular-nums">
                        {regularInFeed.length}
                      </span>
                    </div>
                  ) : null}
                  <div className="space-y-3.5">
                    {regularInFeed.map((post, idx) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        isHot={idx === 0 && post.likeCount >= 100}
                      />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </section>

        {/* RIGHT PIT-WALL SIDEBAR */}
        <aside className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:sticky xl:top-20 xl:w-80 xl:shrink-0 xl:grid-cols-1">
          <LiveRaceChat roomId="global-race-weekend" showLoungeLink />

          <CommunityPollWidget mode="compact" />

          <Card variant="default" className="p-5 md:col-span-2 xl:col-span-1">
            <h3 className="mb-3 font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {t.community.trendingTags}
            </h3>
            <div className="flex flex-wrap gap-2">
              {TRENDING_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    if (effectiveSection === "news-wire") {
                      setActiveSection("all");
                    }
                    setSearchQuery(tag.replace("#", ""));
                  }}
                  className="cursor-pointer rounded bg-f1-chip px-2.5 py-1 font-mono text-xs font-semibold text-f1-text-secondary transition-colors hover:bg-f1-red hover:text-white"
                >
                  {tag}
                </button>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
