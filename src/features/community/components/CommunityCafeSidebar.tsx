"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PlanBadge } from "@/components/common/PlanBadge";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import type { AuthUser } from "@/features/auth/types/auth";
import { DEFAULT_AVATAR_URL, POST_CATEGORIES, type PostCategory } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

export type CommunitySection =
  | "all"
  | "pinned"
  | PostCategory
  | "news-wire"
  | "mine"
  | "saved";

export interface CommunityCounts {
  all: number;
  pinned: number;
  mine: number;
  saved: number;
  race: number;
  news: number;
  tech: number;
  general: number;
}

const CATEGORY_DOT_COLORS: Record<PostCategory, string> = {
  race: "#FF8000",
  news: "#3671C6",
  tech: "#E10600",
  general: "#76768A",
};

interface CommunityCafeSidebarProps {
  user: AuthUser | null;
  isAuthenticated: boolean;
  favoriteTeamId: string | null;
  counts: CommunityCounts;
  activeSection: CommunitySection;
  onSelectSection: (section: CommunitySection) => void;
  onWriteClick: () => void;
  onOpenAuth: () => void;
}

export function CommunityCafeSidebar({
  user,
  isAuthenticated,
  favoriteTeamId,
  counts,
  activeSection,
  onSelectSection,
  onWriteClick,
  onOpenAuth,
}: CommunityCafeSidebarProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const [infoTab, setInfoTab] = useState<"cafe" | "me">("cafe");

  const activeFlair = user?.favoriteTeamId ?? favoriteTeamId;

  const boardItems: Array<{
    key: CommunitySection;
    label: string;
    count: number;
    dotColor: string;
  }> = [
    {
      key: "all",
      label: isKo ? "전체글보기" : t.community.allCategories,
      count: counts.all,
      dotColor: "#E10600",
    },
    {
      key: "pinned",
      label: isKo ? "공지사항 · 필독" : "Notices & Pinned",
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
    <aside className="hidden lg:sticky lg:top-28 lg:block lg:w-64 lg:shrink-0">
      <div className="space-y-3">
        {/* Naver Cafe Signature Top Card: Cafe Info / My Activity Tabs + Write Button */}
        <Card variant="default" className="overflow-hidden p-0">
          <div className="grid grid-cols-2 border-b border-f1-border bg-f1-bg-alt text-center font-display text-xs font-black">
            <button
              type="button"
              onClick={() => setInfoTab("cafe")}
              className={cn(
                "cursor-pointer border-b-2 py-2.5 transition-colors",
                infoTab === "cafe"
                  ? "border-f1-red bg-f1-surface text-f1-text"
                  : "border-transparent text-f1-text-muted hover:text-f1-text"
              )}
            >
              {isKo ? "카페정보" : "Cafe Info"}
            </button>
            <button
              type="button"
              onClick={() => setInfoTab("me")}
              className={cn(
                "cursor-pointer border-b-2 py-2.5 transition-colors",
                infoTab === "me"
                  ? "border-f1-red bg-f1-surface text-f1-text"
                  : "border-transparent text-f1-text-muted hover:text-f1-text"
              )}
            >
              {isKo ? "나의활동" : "My Activity"}
            </button>
          </div>

          <div className="p-4">
            {infoTab === "cafe" ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-f1-red font-display text-sm font-black text-white shadow-xs">
                    F1
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-black text-f1-text">
                      {isKo ? "F1 패독 카페" : "F1 Paddock Cafe"}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] font-bold text-f1-text-muted">
                      {isKo ? "2026 시즌 공식 팬 커뮤니티" : "2026 Season Fan Hub"}
                    </div>
                  </div>
                </div>

                <dl className="space-y-1.5 border-t border-f1-border pt-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="text-f1-text-muted">
                      {isKo ? "전체 게시글" : "Total Posts"}
                    </dt>
                    <dd className="font-mono font-bold text-f1-text tabular-nums">
                      {counts.all.toLocaleString()}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-f1-text-muted">
                      {isKo ? "공지 · 필독" : "Notices"}
                    </dt>
                    <dd className="font-mono font-bold text-f1-red tabular-nums">
                      {counts.pinned}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-f1-text-muted">
                      {isKo ? "실시간 채팅방" : "Live Chat Rooms"}
                    </dt>
                    <dd className="font-mono font-bold text-f1-text tabular-nums">
                      14
                    </dd>
                  </div>
                </dl>
              </div>
            ) : isAuthenticated && user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <Image
                    src={user.avatarUrl || DEFAULT_AVATAR_URL}
                    alt={user.nickname ?? "User"}
                    width={40}
                    height={40}
                    unoptimized
                    className="h-10 w-10 shrink-0 rounded-xl border border-f1-border object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-display text-sm font-black text-f1-text">
                        {user.nickname}
                      </span>
                      <PlanBadge plan={user.plan} compact />
                    </div>
                    <div className="mt-0.5">
                      <TeamFlairBadge teamId={activeFlair} compact />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 border-t border-f1-border pt-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => onSelectSection("mine")}
                    className={cn(
                      "cursor-pointer rounded-lg border px-2 py-2 text-center transition-colors",
                      activeSection === "mine"
                        ? "border-f1-red bg-f1-red/10 text-f1-red"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red"
                    )}
                  >
                    <div className="font-mono text-sm font-black tabular-nums">
                      {counts.mine}
                    </div>
                    <div className="text-[10px] font-bold">
                      {isKo ? "내가 쓴 글" : "My Posts"}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSection("saved")}
                    className={cn(
                      "cursor-pointer rounded-lg border px-2 py-2 text-center transition-colors",
                      activeSection === "saved"
                        ? "border-f1-red bg-f1-red/10 text-f1-red"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red"
                    )}
                  >
                    <div className="font-mono text-sm font-black tabular-nums">
                      {counts.saved}
                    </div>
                    <div className="text-[10px] font-bold">
                      {isKo ? "북마크" : "Saved"}
                    </div>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] font-bold">
                  <Link
                    href={`${ROUTES.users}/${user.id}`}
                    className="text-f1-text-secondary hover:text-f1-red"
                  >
                    {isKo ? "내 공개 프로필 →" : "Public Profile →"}
                  </Link>
                  <Link
                    href={`${ROUTES.lounge}?tab=dm`}
                    className="text-f1-red hover:underline"
                  >
                    {isKo ? "1:1 DM함" : "DM Inbox"}
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 py-1 text-center">
                <p className="text-xs leading-relaxed text-f1-text-secondary">
                  {isKo
                    ? "로그인하고 게시글 작성, 대댓글, 1:1 DM, 북마크를 이용해 보세요."
                    : "Sign in to write posts, reply to threads, send DMs, and bookmark."}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onOpenAuth}
                  className="w-full justify-center uppercase"
                >
                  {isKo ? "카페 로그인 · 가입" : "Sign In / Join"}
                </Button>
              </div>
            )}

            <div className="mt-3.5 border-t border-f1-border pt-3">
              <Button
                variant="primary"
                size="sm"
                onClick={onWriteClick}
                className="w-full justify-center py-2.5 font-display text-xs font-black tracking-wider uppercase"
              >
                ✎ {isKo ? "카페 글쓰기" : t.community.newPost}
              </Button>
            </div>
          </div>
        </Card>

        {/* Naver Cafe Board Tree Navigation */}
        <Card variant="default" className="divide-y divide-f1-border overflow-hidden p-0">
          {/* Group 1: Main Boards */}
          <div className="p-3">
            <p className="mb-1.5 flex items-center justify-between px-2 font-mono text-[10px] font-bold tracking-[0.14em] text-f1-text-muted uppercase">
              <span>{isKo ? "게시판" : "CAFE BOARDS"}</span>
              <span>{counts.all}</span>
            </p>
            <nav aria-label="Cafe boards" className="space-y-0.5">
              {boardItems.map((item) => {
                const isActive = activeSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onSelectSection(item.key)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors",
                      isActive
                        ? "bg-f1-red/12 font-black text-f1-red"
                        : "font-semibold text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.dotColor }}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      className={cn(
                        "font-mono text-[10px] tabular-nums",
                        isActive ? "font-black text-f1-red" : "text-f1-text-muted"
                      )}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Group 2: Live F1 News Wire */}
          <div className="p-3">
            <p className="mb-1.5 px-2 font-mono text-[10px] font-bold tracking-[0.14em] text-f1-text-muted uppercase">
              {isKo ? "실시간 뉴스" : "LIVE WIRE"}
            </p>
            <button
              type="button"
              onClick={() => onSelectSection("news-wire")}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors",
                activeSection === "news-wire"
                  ? "bg-f1-red/12 font-black text-f1-red"
                  : "font-semibold text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text"
              )}
            >
              <span className="flex items-center gap-2">
                <span className="f1-live-dot h-2 w-2 shrink-0 rounded-full bg-f1-red" />
                <span>{isKo ? "실시간 F1 뉴스 속보" : "Live F1 News"}</span>
              </span>
              <span className="rounded bg-f1-red/15 px-1.5 py-0.5 font-mono text-[9px] font-black text-f1-red">
                LIVE
              </span>
            </button>
          </div>

          {/* Group 3: Paddock Lounge & Social */}
          <div className="p-3">
            <p className="mb-1.5 px-2 font-mono text-[10px] font-bold tracking-[0.14em] text-f1-text-muted uppercase">
              {isKo ? "패독 라운지 · 소통" : "SOCIAL LOUNGE"}
            </p>
            <div className="space-y-0.5 text-xs font-semibold">
              <Link
                href={`${ROUTES.lounge}?tab=rooms`}
                className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-f1-text-secondary transition-colors hover:bg-f1-bg-alt hover:text-f1-text"
              >
                <span>{isKo ? "멀티 채팅방 (14)" : "Chat Rooms (14)"}</span>
                <span className="font-mono text-[10px] text-f1-text-muted">
                  &rsaquo;
                </span>
              </Link>
              <Link
                href={`${ROUTES.lounge}?tab=dm`}
                className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-f1-text-secondary transition-colors hover:bg-f1-bg-alt hover:text-f1-text"
              >
                <span>{isKo ? "1:1 메시지 (DM)" : "Direct Messages"}</span>
                <span className="font-mono text-[10px] text-f1-text-muted">
                  &rsaquo;
                </span>
              </Link>
              <Link
                href={`${ROUTES.lounge}?tab=polls`}
                className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-f1-text-secondary transition-colors hover:bg-f1-bg-alt hover:text-f1-text"
              >
                <span>{isKo ? "실시간 팬 투표" : "Live Fan Polls"}</span>
                <span className="font-mono text-[10px] text-f1-text-muted">
                  &rsaquo;
                </span>
              </Link>
            </div>
          </div>

          {/* Group 4: My Activity quick links */}
          {isAuthenticated ? (
            <div className="p-3">
              <p className="mb-1.5 px-2 font-mono text-[10px] font-bold tracking-[0.14em] text-f1-text-muted uppercase">
                {isKo ? "내 글 관리" : "MY SAVED"}
              </p>
              <div className="space-y-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => onSelectSection("mine")}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 transition-colors",
                    activeSection === "mine"
                      ? "bg-f1-red/12 font-black text-f1-red"
                      : "font-semibold text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text"
                  )}
                >
                  <span>{isKo ? "내가 쓴 글" : "My Posts"}</span>
                  <span className="font-mono text-[10px] tabular-nums">
                    {counts.mine}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection("saved")}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 transition-colors",
                    activeSection === "saved"
                      ? "bg-f1-red/12 font-black text-f1-red"
                      : "font-semibold text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text"
                  )}
                >
                  <span>{isKo ? "북마크한 글" : "Bookmarks"}</span>
                  <span className="font-mono text-[10px] tabular-nums">
                    {counts.saved}
                  </span>
                </button>
              </div>
            </div>
          ) : null}
        </Card>
      </div>
    </aside>
  );
}
