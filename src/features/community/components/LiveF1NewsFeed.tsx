"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  F1NewsFeedResponse,
  F1NewsItem,
  F1NewsTopic,
} from "@/app/api/f1/news/route";
import { Card } from "@/components/common/Card";
import { isOwnerAdminEmail } from "@/config/admin";
import { adminCreateNoticePost } from "@/features/admin/services/adminService";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type { Post } from "../types/post";

type NewsFilter = "all" | F1NewsTopic;

interface LiveF1NewsFeedProps {
  existingPosts: Post[];
  onPostPublished?: (post: Post) => void;
  onNotice?: (message: string) => void;
  defaultCollapsed?: boolean;
  initialLimit?: number;
  className?: string;
}

const TOPIC_META: Record<NewsFilter, { labelKo: string; labelEn: string }> = {
  all: { labelKo: "전체", labelEn: "All" },
  fia: { labelKo: "FIA 공식", labelEn: "FIA" },
  f1: { labelKo: "F1 일반", labelEn: "F1" },
  team: { labelKo: "팀", labelEn: "Teams" },
  driver: { labelKo: "드라이버", labelEn: "Drivers" },
  sponsor: { labelKo: "스폰서", labelEn: "Sponsors" },
};

function formatRelativeTime(iso: string, isKo: boolean): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "";
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60_000));
  if (diffMin < 1) return isKo ? "방금 전" : "Just now";
  if (diffMin < 60) return isKo ? `${diffMin}분 전` : `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return isKo ? `${diffHr}시간 전` : `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 14) return isKo ? `${diffDay}일 전` : `${diffDay}d ago`;
  return iso.slice(0, 10);
}

function buildNoticePayload(item: F1NewsItem, isKo: boolean) {
  const primaryTag = item.tags[0] || "F1";
  const prefix = `[${primaryTag}] `;
  const title = `${prefix}${item.title}`.slice(0, 140);
  const summaryBody =
    item.summary && item.summary.length >= 10
      ? item.summary
      : item.title;

  const content = isKo
    ? `${summaryBody}\n\n• 출처: ${item.sourceName}\n• 주제 태그: ${item.tags.join(", ")}\n• 발행 시각: ${item.publishedAt.slice(0, 16).replace("T", " ")} UTC\n• 원문 보기: ${item.link}`
    : `${summaryBody}\n\n• Source: ${item.sourceName}\n• Topics: ${item.tags.join(", ")}\n• Published: ${item.publishedAt.slice(0, 16).replace("T", " ")} UTC\n• Read original: ${item.link}`;

  return { title, content };
}

export function LiveF1NewsFeed({
  existingPosts,
  onPostPublished,
  onNotice,
  defaultCollapsed = false,
  initialLimit = 6,
  className,
}: LiveF1NewsFeedProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const { user } = useAuth();
  const isAdmin = Boolean(
    user && user.role === "admin" && isOwnerAdminEmail(user.email)
  );

  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [topic, setTopic] = useState<NewsFilter>("all");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(initialLimit);
  const [items, setItems] = useState<F1NewsItem[]>([]);
  const [activeSources, setActiveSources] = useState<string[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorCode, setErrorCode] = useState<"degraded" | "failed" | null>(
    null
  );
  const [publishingKey, setPublishingKey] = useState<string | null>(null);
  const [publishedLinks, setPublishedLinks] = useState<Set<string>>(
    () => new Set()
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchNewsData = useCallback(
    async (forceRefresh: boolean) => {
      const params = new URLSearchParams({ lang: locale });
      if (forceRefresh) params.set("refresh", "1");
      const res = await fetch(`/api/f1/news?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return (await res.json()) as F1NewsFeedResponse;
    },
    [locale]
  );

  const applyNewsPayload = useCallback((data: F1NewsFeedResponse) => {
    setItems(Array.isArray(data.items) ? data.items : []);
    setActiveSources(
      Array.isArray(data.activeSources) ? data.activeSources : []
    );
    setFetchedAt(data.fetchedAt ?? null);
    setErrorCode(
      data.degraded && (!data.items || data.items.length === 0)
        ? "degraded"
        : null
    );
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setErrorCode(null);
    try {
      const data = await fetchNewsData(true);
      applyNewsPayload(data);
    } catch {
      setErrorCode("failed");
    } finally {
      setRefreshing(false);
    }
  };

  const [loadedLocale, setLoadedLocale] = useState<string | null>(null);
  const isTranslatingLocale =
    !loading && loadedLocale !== null && loadedLocale !== locale;

  useEffect(() => {
    let active = true;
    void fetchNewsData(false)
      .then((data) => {
        if (active) {
          applyNewsPayload(data);
          setLoadedLocale(locale);
        }
      })
      .catch(() => {
        if (active) setErrorCode("failed");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchNewsData, applyNewsPayload, locale]);

  const errorText =
    errorCode === "degraded"
      ? isKo
        ? "외부 FIA/F1 뉴스 피드에 일시적으로 연결하지 못했습니다. 잠시 후 새로고침해 주세요."
        : "Temporarily unable to reach external FIA/F1 RSS feeds. Please refresh shortly."
      : errorCode === "failed"
        ? isKo
          ? "실시간 뉴스를 불러오지 못했습니다."
          : "Failed to load live F1 news."
        : null;

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  // Detect articles whose original link is already posted on the board
  const alreadyPostedLinks = useMemo(() => {
    const set = new Set<string>(publishedLinks);
    for (const post of existingPosts) {
      for (const item of items) {
        if (post.content.includes(item.link)) {
          set.add(item.link);
        }
      }
    }
    return set;
  }, [existingPosts, items, publishedLinks]);

  const counts = useMemo(() => {
    const map: Record<NewsFilter, number> = {
      all: items.length,
      fia: 0,
      f1: 0,
      team: 0,
      driver: 0,
      sponsor: 0,
    };
    for (const item of items) {
      for (const tp of item.topics) {
        map[tp] += 1;
      }
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (topic !== "all" && !item.topics.includes(topic)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.originalTitle?.toLowerCase().includes(q) ?? false) ||
        (item.originalSummary?.toLowerCase().includes(q) ?? false) ||
        item.sourceName.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, topic, query]);

  const displayed = filtered.slice(0, visibleCount);

  const handlePublish = async (item: F1NewsItem, isPinned: boolean) => {
    if (!isAdmin || publishingKey) return;
    if (alreadyPostedLinks.has(item.link)) return;

    const key = `${item.id}:${isPinned ? "pin" : "news"}`;
    setPublishingKey(key);
    setFeedback(null);

    const { title, content } = buildNoticePayload(item, isKo);
    const authorName = user?.nickname || "Race Control";
    const res = await adminCreateNoticePost(title, content, authorName, {
      isPinned,
      imageUrl: item.imageUrl ?? null,
    });
    setPublishingKey(null);

    if (res.error || !res.data) {
      const msg =
        res.error ??
        (isKo ? "게시판 공지 발행에 실패했습니다." : "Failed to publish news.");
      setFeedback({ type: "error", text: msg });
      onNotice?.(msg);
      return;
    }

    setPublishedLinks((prev) => new Set(prev).add(item.link));

    const newPost: Post = {
      id: res.data.id,
      title,
      content,
      category: "news",
      authorId: user?.id ?? "admin",
      authorName,
      authorTeamId: user?.favoriteTeamId,
      imageUrl: item.imageUrl,
      isPinned,
      viewCount: 0,
      likeCount: 0,
      commentCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onPostPublished?.(newPost);

    const okMsg = isPinned
      ? isKo
        ? `고정 공지로 발행했습니다: ${item.title}`
        : `Published as pinned notice: ${item.title}`
      : isKo
        ? `뉴스 게시판에 발행했습니다: ${item.title}`
        : `Published to News board: ${item.title}`;
    setFeedback({ type: "success", text: okMsg });
    onNotice?.(okMsg);
  };

  return (
    <Card
      variant="red"
      className={cn("overflow-hidden p-4 sm:p-5", className)}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded bg-f1-red px-2 py-0.5 font-mono text-[10px] font-black text-white uppercase">
              <span className="f1-live-dot h-1.5 w-1.5 rounded-full bg-white" />
              LIVE WIRE
            </span>
            <span className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              FIA · F1 · TEAMS · DRIVERS · SPONSORS
            </span>
            {fetchedAt ? (
              <span className="hidden font-mono text-[10px] text-f1-text-muted sm:inline">
                · {formatRelativeTime(fetchedAt, isKo)}
              </span>
            ) : null}
          </div>
          <h2 className="mt-1 font-display text-lg font-black text-f1-text sm:text-xl">
            {isKo
              ? "실시간 FIA · F1 공식 & 패독 뉴스 속보"
              : "Live FIA, F1, Team, Driver & Sponsor News Wire"}
          </h2>
          {isAdmin ? (
            <p className="mt-0.5 text-[11px] font-semibold text-f1-red">
              {isKo
                ? "관리자 모드: 원하는 기사를 클릭 한 번으로 커뮤니티 뉴스·고정 공지로 발행할 수 있습니다."
                : "Admin mode: Click once on any story to publish it to the News board or pin as a notice."}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {isTranslatingLocale ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-f1-red/40 bg-f1-red/10 px-2 py-1 font-mono text-[10px] font-bold text-f1-red">
              <span className="animate-spin">↻</span>
              <span>{isKo ? "한국어 번역 중..." : "Loading EN..."}</span>
            </span>
          ) : null}
          <button
            type="button"
            disabled={refreshing || loading || isTranslatingLocale}
            onClick={() => void handleRefresh()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-[11px] font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red disabled:opacity-50"
          >
            <span
              className={cn(
                (refreshing || isTranslatingLocale) && "animate-spin"
              )}
            >
              ↻
            </span>
            <span>{isKo ? "새로고침" : "Refresh"}</span>
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="cursor-pointer rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-display text-[11px] font-bold text-f1-text-secondary transition-colors hover:border-f1-red hover:text-f1-text"
          >
            {collapsed
              ? isKo
                ? `펼치기 (${items.length})`
                : `Expand (${items.length})`
              : isKo
                ? "접기"
                : "Collapse"}
          </button>
        </div>
      </div>

      {!collapsed ? (
        <div className="mt-4 space-y-3.5 border-t border-f1-border pt-3.5">
          {/* Topic Filter Tabs + Search */}
          <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                ["all", "fia", "f1", "team", "driver", "sponsor"] as const
              ).map((tab) => {
                const active = topic === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setTopic(tab);
                      setVisibleCount(initialLimit);
                    }}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 font-display text-[11px] font-bold transition-colors",
                      active
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
                    )}
                  >
                    <span>
                      {isKo
                        ? TOPIC_META[tab].labelKo
                        : TOPIC_META[tab].labelEn}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 font-mono text-[9px] tabular-nums",
                        active
                          ? "bg-white/20 text-white"
                          : "bg-f1-surface text-f1-text-muted"
                      )}
                    >
                      {counts[tab]}
                    </span>
                  </button>
                );
              })}
            </div>

            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(initialLimit);
              }}
              placeholder={
                isKo
                  ? "뉴스 검색 (FIA, Ferrari, Hamilton, LVMH...)"
                  : "Filter wire (FIA, Ferrari, Hamilton...)"
              }
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 text-base text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-64 sm:text-xs"
            />
          </div>

          {feedback ? (
            <div
              className={cn(
                "rounded-md border px-3 py-2 text-xs font-semibold",
                feedback.type === "error"
                  ? "border-f1-red/40 bg-f1-red/10 text-f1-red"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              )}
            >
              {feedback.text}
            </div>
          ) : null}

          {loading ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-lg border border-f1-border bg-f1-bg-alt"
                />
              ))}
            </div>
          ) : errorText ? (
            <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
              {errorText}
            </div>
          ) : displayed.length === 0 ? (
            <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-4 py-6 text-center text-xs text-f1-text-muted">
              {isKo
                ? "선택한 필터 조건에 맞는 최신 뉴스가 없습니다."
                : "No live stories match this filter right now."}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {displayed.map((item) => {
                  const isPublished = alreadyPostedLinks.has(item.link);
                  const isPinBusy = publishingKey === `${item.id}:pin`;
                  const isNewsBusy = publishingKey === `${item.id}:news`;

                  return (
                    <article
                      key={`${item.id}-${item.link}`}
                      className="flex flex-col justify-between gap-2.5 rounded-lg border border-f1-border bg-f1-bg-alt p-3.5 transition-colors hover:border-f1-red/60"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="rounded px-1.5 py-0.5 font-mono text-[9px] font-black text-white uppercase"
                              style={{ backgroundColor: item.sourceAccent }}
                            >
                              {item.sourceName}
                            </span>
                            {item.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded border border-f1-border bg-f1-surface px-1.5 py-0.5 font-mono text-[9px] font-bold text-f1-text-secondary"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <time
                            dateTime={item.publishedAt}
                            className="shrink-0 font-mono text-[10px] text-f1-text-muted tabular-nums"
                          >
                            {formatRelativeTime(item.publishedAt, isKo)}
                          </time>
                        </div>

                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 block font-display text-sm leading-snug font-black text-f1-text transition-colors hover:text-f1-red"
                        >
                          {item.title}
                        </a>

                        {item.summary ? (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-f1-text-secondary">
                            {item.summary}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-f1-border pt-2">
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-[10px] font-bold text-f1-text-muted hover:text-f1-red hover:underline"
                        >
                          {isKo ? "원문 보기 ↗" : "Read source ↗"}
                        </a>

                        {isAdmin ? (
                          isPublished ? (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                              ✓ {isKo ? "게시판 발행됨" : "Published"}
                            </span>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={publishingKey !== null}
                                onClick={() => void handlePublish(item, false)}
                                className="cursor-pointer rounded border border-f1-border bg-f1-surface px-2 py-1 font-display text-[10px] font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red disabled:opacity-50"
                              >
                                {isNewsBusy
                                  ? "..."
                                  : isKo
                                    ? "📰 뉴스 발행"
                                    : "Post News"}
                              </button>
                              <button
                                type="button"
                                disabled={publishingKey !== null}
                                onClick={() => void handlePublish(item, true)}
                                className="cursor-pointer rounded bg-f1-red px-2 py-1 font-display text-[10px] font-bold text-white transition-colors hover:bg-f1-red-hover disabled:opacity-50"
                              >
                                {isPinBusy
                                  ? "..."
                                  : isKo
                                    ? "📌 공지 발행"
                                    : "Pin Notice"}
                              </button>
                            </div>
                          )
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-f1-text-muted">
                <span className="font-mono">
                  {activeSources.length > 0
                    ? `${isKo ? "연동 소스" : "Sources"}: ${activeSources.join(" · ")}`
                    : null}
                </span>
                {filtered.length > visibleCount ? (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((n) => n + 6)}
                    className="cursor-pointer rounded-md border border-f1-border bg-f1-surface px-3 py-1 font-display text-xs font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red"
                  >
                    {isKo
                      ? `뉴스 더 보기 (${filtered.length - visibleCount}건 남음)`
                      : `Load more (${filtered.length - visibleCount} left)`}
                  </button>
                ) : null}
              </div>
            </>
          )}
        </div>
      ) : null}
    </Card>
  );
}
