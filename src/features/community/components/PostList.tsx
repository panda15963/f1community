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
import { useAuth } from "@/features/auth/hooks/useAuth";
import { LiveRaceChat } from "@/features/live/components/LiveRaceChat";
import { CommunityPollWidget } from "@/features/social/components/CommunityPollWidget";
import { POST_CATEGORIES, type PostCategory } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { localizeCommunityPost } from "../constants/officialNotices";
import { validatePostInput } from "../schemas/postSchema";
import {
  getMyBookmarkedPostIds,
  uploadPostImage,
} from "../services/engagementService";
import { createPost } from "../services/postService";
import type { Post } from "../types/post";
import {
  CommunityCafeBoardList,
  type CafeViewMode,
} from "./CommunityCafeBoardList";
import {
  CommunityCafeSidebar,
  type CommunityCounts,
  type CommunitySection,
} from "./CommunityCafeSidebar";
import { LiveF1NewsFeed } from "./LiveF1NewsFeed";

interface PostListProps {
  posts: Post[];
}

type SearchScope = "all" | "title" | "author";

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
  const [viewMode, setViewMode] = useState<CafeViewMode>("list");
  const [hideNotices, setHideNotices] = useState(false);
  const [sortBy, setSortBy] = useState<"latest" | "popular">("latest");
  const [pageSize, setPageSize] = useState<15 | 30>(15);
  const [page, setPage] = useState(1);

  const [searchScope, setSearchScope] = useState<SearchScope>("all");
  const [searchQuery, setSearchQuery] = useState("");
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

  // Pre-fill composer when navigated via 1-click Share from /compare, /simulator, or /fantasy
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("compose") !== "1") return;
    const sharedTitle = params.get("title");
    const sharedContent = params.get("content");
    const sharedCategory = params.get("category") as PostCategory | null;
    const timer = window.setTimeout(() => {
      if (sharedTitle) setDraftTitle(sharedTitle.slice(0, 120));
      if (sharedContent) setDraftContent(sharedContent.slice(0, 3000));
      if (
        sharedCategory &&
        POST_CATEGORIES.some((cat) => cat.id === sharedCategory)
      ) {
        setDraftCategory(sharedCategory);
      }
      setIsComposerOpen(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const currentUserId = user?.id ?? null;
  const effectiveSection: CommunitySection =
    !isAuthenticated && (activeSection === "mine" || activeSection === "saved")
      ? "all"
      : activeSection;

  const counts: CommunityCounts = useMemo(() => {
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

  const localizedPosts = useMemo(
    () => posts.map((post) => localizeCommunityPost(post, locale)),
    [posts, locale]
  );

  const filteredPosts = useMemo(() => {
    if (effectiveSection === "news-wire") return [];
    const query = searchQuery.trim().toLowerCase();
    const savedSet = new Set(bookmarkedIds);

    const list = localizedPosts.filter((post) => {
      let matchesSection = true;
      if (effectiveSection === "pinned") {
        matchesSection = Boolean(post.isPinned);
      } else if (effectiveSection === "mine") {
        matchesSection = Boolean(
          currentUserId && post.authorId === currentUserId
        );
      } else if (effectiveSection === "saved") {
        matchesSection = savedSet.has(post.id);
      } else if (effectiveSection !== "all") {
        matchesSection = post.category === effectiveSection;
      }

      if (!matchesSection) return false;
      if (!query) return true;

      if (searchScope === "title") {
        return post.title.toLowerCase().includes(query);
      }
      if (searchScope === "author") {
        return post.authorName.toLowerCase().includes(query);
      }
      return (
        post.title.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        post.authorName.toLowerCase().includes(query)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "popular") {
        return b.likeCount - a.likeCount;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    localizedPosts,
    effectiveSection,
    searchQuery,
    searchScope,
    sortBy,
    currentUserId,
    bookmarkedIds,
  ]);

  const { pinnedPosts, regularPosts } = useMemo(() => {
    if (effectiveSection === "pinned") {
      return { pinnedPosts: filteredPosts, regularPosts: [] };
    }
    return {
      pinnedPosts: filteredPosts.filter((p) => p.isPinned),
      regularPosts: filteredPosts.filter((p) => !p.isPinned),
    };
  }, [effectiveSection, filteredPosts]);

  const sectionMeta = useMemo(() => {
    switch (effectiveSection) {
      case "all":
        return {
          title: isKo ? "전체글보기" : t.community.allCategories,
          desc: isKo
            ? "F1 패독 카페의 공지사항과 모든 게시판 글을 한눈에 확인하세요."
            : "Browse all notices and discussions across the F1 Paddock Cafe.",
        };
      case "pinned":
        return {
          title: isKo ? "공지사항 · 필독" : "Notices & Pinned",
          desc: isKo
            ? "운영 공지와 상단 고정된 핵심 F1 소식입니다."
            : "Official cafe notices and highlighted Formula 1 updates.",
        };
      case "news-wire":
        return {
          title: isKo ? "실시간 F1 뉴스 속보" : "Live F1 News Wire",
          desc: isKo
            ? "FIA·F1·팀·드라이버·스폰서 해외 매체 뉴스를 실시간으로 수집합니다."
            : "Real-time FIA, F1, constructor, driver & sponsor headlines.",
        };
      case "mine":
        return {
          title: isKo ? "내가 쓴 글" : "My Posts",
          desc: isKo
            ? "카페에 직접 작성한 게시글 목록입니다."
            : "Posts you have authored in the cafe.",
        };
      case "saved":
        return {
          title: isKo ? "북마크한 글" : "Bookmarked Posts",
          desc: isKo
            ? "다시 보기 위해 저장해 둔 게시글입니다."
            : "Posts you bookmarked for later reading.",
        };
      default:
        return {
          title: t.community.categories[effectiveSection],
          desc: isKo
            ? `${t.community.categories[effectiveSection]} 게시판의 최신 토론입니다.`
            : `Latest posts in ${t.community.categories[effectiveSection]}.`,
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
    setPage(1);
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
    if (effectiveSection === "news-wire") {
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
      setPage(1);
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

  const mobileTabs: Array<{
    key: CommunitySection;
    label: string;
    count?: number;
    live?: boolean;
  }> = [
    { key: "all", label: isKo ? "전체글" : "All", count: counts.all },
    { key: "pinned", label: isKo ? "공지" : "Notices", count: counts.pinned },
    ...POST_CATEGORIES.map((cat) => ({
      key: cat.id as CommunitySection,
      label: t.community.categories[cat.id],
      count: counts[cat.id],
    })),
    {
      key: "news-wire",
      label: isKo ? "실시간 뉴스" : "Live News",
      live: true,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Naver Cafe Representative Gate Banner */}
      <div className="relative overflow-hidden rounded-tr-3xl rounded-b-xl rounded-tl-md border border-f1-border border-t-4 border-t-f1-red bg-f1-carbon px-5 py-5 text-white shadow-md sm:px-7 sm:py-6">
        <div className="f1-telemetry-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold tracking-[0.2em] text-f1-red uppercase">
              <span className="f1-live-dot h-2 w-2 rounded-full bg-f1-red" />
              <span>F1 PADDOCK CAFE · 2026 GRID</span>
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-black tracking-tight text-white sm:text-3xl">
              {isKo ? "F1 패독 커뮤니티 카페" : t.community.title}
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-zinc-300 sm:text-sm">
              {t.community.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href={ROUTES.lounge}>
              <Button
                variant="secondary"
                size="sm"
                className="border-zinc-700 bg-white/10 text-white uppercase hover:border-f1-red hover:bg-white/15"
              >
                {isKo ? "패독 라운지 · 1:1 DM" : "Paddock Lounge & DM"}
              </Button>
            </Link>
            <span className="lg:hidden">
              <Button
                variant="primary"
                size="sm"
                className="uppercase"
                onClick={handleNewPostClick}
              >
                ✎ {isKo ? "글쓰기" : t.community.newPost}
              </Button>
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Naver Cafe Horizontal Board Tabs (< lg) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {mobileTabs.map((tab) => {
          const isActive = effectiveSection === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleSelectSection(tab.key)}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-display text-xs font-bold transition-colors",
                isActive
                  ? "border-f1-red bg-f1-red text-white"
                  : "border-f1-border bg-f1-surface text-f1-text-secondary"
              )}
            >
              {tab.live ? (
                <span className="f1-live-dot h-1.5 w-1.5 rounded-full bg-current" />
              ) : null}
              <span>{tab.label}</span>
              {typeof tab.count === "number" ? (
                <span className="font-mono text-[10px] opacity-80">
                  {tab.count}
                </span>
              ) : null}
            </button>
          );
        })}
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
              {isKo ? "내 글" : "My Posts"}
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

      {/* Main Naver Cafe Workspace: Left Cafe Sidebar + Wide Center Board + Right Pit Wall */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <CommunityCafeSidebar
          user={user}
          isAuthenticated={isAuthenticated}
          favoriteTeamId={favoriteTeamId}
          counts={counts}
          activeSection={effectiveSection}
          onSelectSection={handleSelectSection}
          onWriteClick={handleNewPostClick}
          onOpenAuth={() => openAuthModal("login")}
        />

        {/* CENTER CAFE BOARD AREA */}
        <section className="min-w-0 flex-1 space-y-4">
          {/* Naver Cafe Board Header & View Controls */}
          <Card variant="default" className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg font-black text-f1-text sm:text-xl">
                    {sectionMeta.title}
                  </h2>
                  {effectiveSection !== "news-wire" ? (
                    <span className="font-mono text-xs font-bold text-f1-red tabular-nums">
                      {filteredPosts.length}
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-xs text-f1-text-muted">
                  {sectionMeta.desc}
                </p>
              </div>

              {effectiveSection !== "news-wire" ? (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {effectiveSection !== "pinned" && pinnedPosts.length > 0 ? (
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-semibold text-f1-text-secondary select-none hover:border-f1-red">
                      <input
                        type="checkbox"
                        checked={hideNotices}
                        onChange={(e) => setHideNotices(e.target.checked)}
                        className="accent-f1-red"
                      />
                      <span>{isKo ? "공지 숨기기" : "Hide notices"}</span>
                    </label>
                  ) : null}

                  {/* View Mode Switcher: List / Card / Album */}
                  <div
                    role="group"
                    aria-label={isKo ? "보기 방식" : "View mode"}
                    className="inline-flex rounded-md border border-f1-border bg-f1-bg-alt p-0.5 font-bold"
                  >
                    {(
                      [
                        { id: "list", labelKo: "목록", labelEn: "List" },
                        { id: "card", labelKo: "카드", labelEn: "Card" },
                        { id: "album", labelKo: "앨범", labelEn: "Album" },
                      ] as const
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setViewMode(mode.id)}
                        className={cn(
                          "cursor-pointer rounded px-2 py-1 text-[11px] transition-colors",
                          viewMode === mode.id
                            ? "bg-f1-red text-white"
                            : "text-f1-text-secondary hover:text-f1-text"
                        )}
                      >
                        {isKo ? mode.labelKo : mode.labelEn}
                      </button>
                    ))}
                  </div>

                  {/* Sort Toggle */}
                  <div className="inline-flex rounded-md border border-f1-border bg-f1-bg-alt p-0.5 font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setSortBy("latest");
                        setPage(1);
                      }}
                      className={cn(
                        "cursor-pointer rounded px-2 py-1 text-[11px] transition-colors",
                        sortBy === "latest"
                          ? "bg-f1-red text-white"
                          : "text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      {t.community.sortLatest}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSortBy("popular");
                        setPage(1);
                      }}
                      className={cn(
                        "cursor-pointer rounded px-2 py-1 text-[11px] transition-colors",
                        sortBy === "popular"
                          ? "bg-f1-red text-white"
                          : "text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      {t.community.sortPopular}
                    </button>
                  </div>

                  {/* Page Size Selector */}
                  <select
                    aria-label={isKo ? "페이지당 글 수" : "Posts per page"}
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value) === 30 ? 30 : 15);
                      setPage(1);
                    }}
                    className="hidden cursor-pointer rounded-md border border-f1-border bg-f1-bg-alt px-2 py-1.5 font-mono text-[11px] font-bold text-f1-text-secondary focus:border-f1-red focus:outline-none sm:inline-block"
                  >
                    <option value={15}>
                      {isKo ? "15개씩" : "15 / page"}
                    </option>
                    <option value={30}>
                      {isKo ? "30개씩" : "30 / page"}
                    </option>
                  </select>
                </div>
              ) : null}
            </div>

            {searchQuery.trim() && effectiveSection !== "news-wire" ? (
              <div className="mt-3 flex items-center justify-between border-t border-f1-border pt-2.5 text-xs">
                <span className="text-f1-text-secondary">
                  {isKo ? "검색 필터:" : "Search filter:"}{" "}
                  <strong className="font-mono text-f1-red">
                    {searchQuery}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setPage(1);
                  }}
                  className="cursor-pointer font-mono text-[11px] font-bold text-f1-text-muted hover:text-f1-red"
                >
                  ✕ {isKo ? "초기화" : "Clear"}
                </button>
              </div>
            ) : null}
          </Card>

          {/* Inline Cafe Post Composer */}
          {isComposerOpen && effectiveSection !== "news-wire" ? (
            <Card variant="red" className="p-5">
              <form onSubmit={handleCreatePost} className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border pb-2.5">
                  <span className="font-display text-sm font-black text-f1-text">
                    ✎ {isKo ? "새 카페 글쓰기" : "Write a New Post"}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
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
                </div>

                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder={isKo ? "제목을 입력해 주세요" : "Title"}
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-base text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:text-sm"
                />
                <textarea
                  rows={5}
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  placeholder={
                    isKo
                      ? "내용을 입력하세요. Spotify 트랙 링크를 붙여넣으면 자동으로 플레이어가 임베드됩니다."
                      : t.community.description
                  }
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-base text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:text-sm"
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
                        ? "📷 사진 첨부 (최대 5MB)"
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
                    {isKo ? "등록" : t.community.newPost}
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          {/* Main Content: Live News Wire OR Naver Cafe Board List/Card/Album */}
          {effectiveSection === "news-wire" ? (
            <LiveF1NewsFeed
              existingPosts={posts}
              initialLimit={12}
              onPostPublished={(newPost) =>
                setPosts((prev) => [newPost, ...prev])
              }
            />
          ) : (
            <>
              <CommunityCafeBoardList
                pinnedPosts={pinnedPosts}
                regularPosts={regularPosts}
                viewMode={viewMode}
                hideNotices={effectiveSection === "pinned" ? false : hideNotices}
                page={page}
                pageSize={pageSize}
                onPageChange={setPage}
              />

              {/* Naver Cafe Classic Bottom Search Bar */}
              <Card variant="default" className="p-3.5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-center">
                  <select
                    aria-label={isKo ? "검색 범위" : "Search scope"}
                    value={searchScope}
                    onChange={(e) => {
                      setSearchScope(e.target.value as SearchScope);
                      setPage(1);
                    }}
                    className="cursor-pointer rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-base font-semibold text-f1-text focus:border-f1-red focus:outline-none sm:text-xs"
                  >
                    <option value="all">
                      {isKo ? "제목+내용" : "Title + Body"}
                    </option>
                    <option value="title">{isKo ? "제목만" : "Title"}</option>
                    <option value="author">
                      {isKo ? "작성자" : "Author"}
                    </option>
                  </select>

                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder={
                      isKo
                        ? "카페 게시글 검색어를 입력하세요..."
                        : t.community.searchPlaceholder
                    }
                    className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-base text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-64 sm:text-xs"
                  />

                  {searchQuery.trim() ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("");
                        setPage(1);
                      }}
                    >
                      {isKo ? "초기화" : "Reset"}
                    </Button>
                  ) : null}
                </div>
              </Card>
            </>
          )}
        </section>

        {/* RIGHT PIT-WALL WIDGET COLUMN */}
        <aside className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:sticky xl:top-28 xl:w-72 xl:shrink-0 xl:grid-cols-1">
          <LiveRaceChat roomId="global-race-weekend" showLoungeLink />

          <CommunityPollWidget mode="compact" />

          <Card variant="default" className="p-4 md:col-span-2 xl:col-span-1">
            <h3 className="mb-2.5 font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {t.community.trendingTags}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {TRENDING_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    if (effectiveSection === "news-wire") {
                      setActiveSection("all");
                    }
                    setSearchScope("all");
                    setSearchQuery(tag.replace("#", ""));
                    setPage(1);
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
