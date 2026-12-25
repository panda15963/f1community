"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { LiveRaceChat } from "@/features/live/components/LiveRaceChat";
import { POST_CATEGORIES, type PostCategory } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import { validatePostInput } from "../schemas/postSchema";
import { uploadPostImage } from "../services/engagementService";
import { createPost } from "../services/postService";
import type { Post } from "../types/post";
import { PostCard } from "./PostCard";

interface PostListProps {
  posts: Post[];
}

const POLL_OPTIONS = [
  { name: "L. Norris (McLaren)", pct: 42, color: "#FF8000" },
  { name: "C. Leclerc (Ferrari)", pct: 33, color: "#E8002D" },
  { name: "M. Verstappen (Red Bull)", pct: 25, color: "#3671C6" },
];

const TRENDING_TAGS = [
  "#AbuDhabiGP",
  "#2026Regulations",
  "#ActiveAero",
  "#TyreStrategy",
  "#Qualifying",
];

export function PostList({ posts: initialPosts }: PostListProps) {
  const { t } = useI18n();
  const { user, isAuthenticated } = useAuth();
  const { favoriteTeamId } = useTeamFlair();
  const { openAuthModal } = useUiStore();

  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [selectedCategory, setSelectedCategory] = useState<"all" | PostCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"popular" | "latest">("popular");
  const [votedIndex, setVotedIndex] = useState<number | null>(null);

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

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = posts.filter((post) => {
      const matchesCat =
        selectedCategory === "all" || post.category === selectedCategory;
      const matchesQuery =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        post.authorName.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });

    return [...list].sort((a, b) =>
      sortBy === "popular"
        ? b.likeCount - a.likeCount
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [posts, selectedCategory, searchQuery, sortBy]);

  const handleNewPostClick = () => {
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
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
      setPosts((prev) => [result.data!, ...prev]);
      setDraftTitle("");
      setDraftContent("");
      setDraftImageUrl(null);
      setIsComposerOpen(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={t.community.eyebrow}
        title={t.community.title}
        description={t.community.description}
        actions={
          <Button
            variant="primary"
            size="sm"
            className="uppercase"
            onClick={handleNewPostClick}
          >
            + {t.community.newPost}
          </Button>
        }
      />

      {/* Live Supabase Post Composer (for authenticated users) */}
      {isComposerOpen ? (
        <Card variant="red" className="mb-6 p-5">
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
              placeholder="Title"
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
            />
            <textarea
              rows={4}
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              placeholder={t.community.description}
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3.5 py-2 text-sm text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
            />

            {/* Optional Image Attachment */}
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
                {uploadingImage ? "업로드 중..." : "📷 이미지 첨부 (최대 5MB)"}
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
                    ✕ 제거
                  </button>
                </div>
              ) : null}
            </div>

            {composerError ? (
              <p className="text-xs font-medium text-f1-red">{composerError}</p>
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

      {/* Filter & Search Toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "cursor-pointer rounded-full px-3.5 py-1.5 font-display text-xs font-bold transition-colors",
              selectedCategory === "all"
                ? "bg-f1-red text-white"
                : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
            )}
          >
            {t.community.allCategories}
          </button>
          {POST_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "cursor-pointer rounded-full px-3.5 py-1.5 font-display text-xs font-bold transition-colors",
                selectedCategory === cat.id
                  ? "bg-f1-red text-white"
                  : "bg-f1-chip text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {t.community.categories[cat.id]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.community.searchPlaceholder}
            className="w-full rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-56"
          />
          <div className="inline-flex shrink-0 rounded-md border border-f1-border bg-f1-surface p-0.5 text-xs font-semibold">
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
      </div>

      {/* Main Content + Pit Wall Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3.5 lg:col-span-8 xl:col-span-9">
          {filteredPosts.length === 0 ? (
            <EmptyState
              title={t.community.emptyTitle}
              description={t.community.emptyDesc}
            />
          ) : (
            filteredPosts.map((post, idx) => (
              <PostCard
                key={post.id}
                post={post}
                isHot={idx === 0 && post.likeCount >= 100}
              />
            ))
          )}
        </div>

        <aside className="space-y-4 lg:col-span-4 xl:col-span-3">
          <LiveRaceChat roomId="global-race-weekend" />

          <Card variant="red" className="p-5">
            <div className="flex items-center justify-between">
              <div className="font-display text-xs font-bold tracking-wider text-f1-red uppercase">
                {t.community.pollEyebrow}
              </div>
              <Link
                href={ROUTES.predictions}
                className="font-display text-[11px] font-bold text-f1-red hover:underline"
              >
                {t.nav.predictions} &rsaquo;
              </Link>
            </div>
            <h3 className="mt-1 font-display text-base font-black text-f1-text">
              {t.community.pollTitle}
            </h3>

            <div className="mt-4 space-y-2.5 text-xs">
              {POLL_OPTIONS.map((opt, idx) => {
                const isSelected = votedIndex === idx;
                return (
                  <button
                    key={opt.name}
                    type="button"
                    onClick={() => setVotedIndex(idx)}
                    className={cn(
                      "w-full cursor-pointer rounded-lg border bg-f1-bg-alt p-2.5 text-left transition-colors",
                      isSelected
                        ? "border-f1-red"
                        : "border-f1-border hover:border-f1-border-strong"
                    )}
                  >
                    <div className="flex justify-between font-bold text-f1-text">
                      <span>{opt.name}</span>
                      <span className="font-mono tabular-nums">{opt.pct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-f1-border">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${opt.pct}%`,
                          backgroundColor: opt.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <p
              className={cn(
                "mt-3 font-mono text-xs",
                votedIndex !== null ? "text-f1-red" : "text-f1-text-muted"
              )}
            >
              {votedIndex !== null
                ? t.community.pollVoted
                : t.community.pollPrompt}
            </p>
          </Card>

          <Card variant="default" className="p-5">
            <h3 className="mb-3 font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {t.community.trendingTags}
            </h3>
            <div className="flex flex-wrap gap-2">
              {TRENDING_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(tag.replace("#", ""))}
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
