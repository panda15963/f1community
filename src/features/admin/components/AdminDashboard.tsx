"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { F1Logo } from "@/components/common/F1Logo";
import { LanguageToggle } from "@/components/common/LanguageToggle";
import { PageHeader } from "@/components/common/PageHeader";
import { PlanBadge } from "@/components/common/PlanBadge";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { isOwnerAdminEmail } from "@/config/admin";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { MembershipPlanId } from "@/features/auth/types/auth";
import type { Post } from "@/features/community/types/post";
import type { Driver } from "@/features/driver/types/driver";
import {
  formatKrw,
  type PaymentOrderRow,
} from "@/features/payments/constants/plans";
import type { Race, RaceStatus } from "@/features/race/types/race";
import type { Team } from "@/features/team/types/team";
import type { LiveF1Snapshot } from "@/lib/api/f1ExternalApi";
import type { AuditLogRow } from "@/lib/audit/writeAuditLog";
import type { PostCategory } from "@/lib/constants/f1";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import {
  adminCreateNoticePost,
  adminDeleteChatMessage,
  adminDeleteComment,
  adminDeletePost,
  adminUpdateMemberPlan,
  togglePostPin,
  updateDriverPoints,
  updateRaceStatus,
  updateTeamPoints,
  type AdminChatRow,
  type AdminCommentRow,
  type AdminConsoleBundle,
  type AdminMemberRow,
  type AdminPredictionRow,
} from "../services/adminService";
import { AdminAnalyticsCharts } from "./AdminAnalyticsCharts";
import { AdminAuditLogsTab } from "./AdminAuditLogsTab";
import { AdminF1Controls } from "./AdminF1Controls";
import { AdminSidebar, type AdminTabId } from "./AdminSidebar";

interface AdminDashboardProps {
  bundle: AdminConsoleBundle;
  initialPosts: Post[];
  initialRaces: Race[];
  initialDrivers: Driver[];
  initialTeams: Team[];
  serverNowIso?: string;
  serverAuthorized?: boolean;
}

type PlanFilter = "all" | MembershipPlanId;
type PostCategoryFilter = "all" | PostCategory;

function formatShortDate(iso: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return date.toISOString().slice(0, 10);
}

export function AdminDashboard({
  bundle,
  initialPosts,
  initialRaces,
  initialDrivers,
  initialTeams,
  serverNowIso = "2026-12-20T00:00:00.000Z",
  serverAuthorized = false,
}: AdminDashboardProps) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const { user, isLoading } = useAuth();
  const { openAuthModal } = useUiStore();

  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [members, setMembers] = useState<AdminMemberRow[]>(bundle.members);
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [comments, setComments] = useState<AdminCommentRow[]>(bundle.comments);
  const [chatMessages, setChatMessages] = useState<AdminChatRow[]>(
    bundle.chatMessages
  );
  const [predictions, setPredictions] = useState<AdminPredictionRow[]>(
    bundle.predictions
  );
  const [payments, setPayments] = useState<PaymentOrderRow[]>(bundle.payments);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>(bundle.auditLogs);
  const [refreshingLogs, setRefreshingLogs] = useState(false);
  const [auditTableMissing, setAuditTableMissing] = useState(false);
  const [cancelingOrderId, setCancelingOrderId] = useState<string | null>(null);
  const [races, setRaces] = useState<Race[]>(initialRaces);
  const [drivers, setDrivers] = useState<Driver[]>(initialDrivers);
  const [teams, setTeams] = useState<Team[]>(initialTeams);

  // Filters & Quick Notice form
  const [memberQuery, setMemberQuery] = useState("");
  const [planFilter, setPlanFilter] = useState<PlanFilter>("all");
  const [postQuery, setPostQuery] = useState("");
  const [postCategoryFilter, setPostCategoryFilter] =
    useState<PostCategoryFilter>("all");
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [postingNotice, setPostingNotice] = useState(false);
  const [noticeFeedback, setNoticeFeedback] = useState<{
    type: "success" | "error";
    text: string;
    postId?: string;
  } | null>(null);

  // Sync & feedback banner
  const [apiSnapshot, setApiSnapshot] = useState<LiveF1Snapshot | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const refreshedForOwnerRef = useRef(false);

  const supabaseEnabled = hasSupabaseEnv();
  const isClientOwner = Boolean(user && isOwnerAdminEmail(user.email));
  const isAuthorized =
    !supabaseEnabled || (serverAuthorized && user?.role === "admin" && isClientOwner);

  // Auto-dismiss top admin notice after 5 seconds
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => {
      setNotice(null);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Auto-dismiss inline Quick Pinned Notice feedback after 5 seconds
  useEffect(() => {
    if (!noticeFeedback) return;
    const timer = window.setTimeout(() => {
      setNoticeFeedback(null);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [noticeFeedback]);

  // Always reset to Overview and clear stale notices if restored from browser back/forward cache
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setActiveTab("overview");
        setMobileMenuOpen(false);
        setNotice(null);
        setNoticeFeedback(null);
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  // If the owner signs back in while viewing the full-screen restricted screen,
  // refresh the server component so protected admin data loads immediately.
  useEffect(() => {
    if (!supabaseEnabled) return;
    if (!serverAuthorized && isClientOwner && !refreshedForOwnerRef.current) {
      refreshedForOwnerRef.current = true;
      router.refresh();
    }
    if (!isClientOwner) {
      refreshedForOwnerRef.current = false;
    }
  }, [supabaseEnabled, serverAuthorized, isClientOwner, router]);

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    return members.filter((member) => {
      if (planFilter !== "all" && member.plan !== planFilter) return false;
      if (!q) return true;
      return (
        member.nickname.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q)
      );
    });
  }, [members, memberQuery, planFilter]);

  const filteredPosts = useMemo(() => {
    const q = postQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (postCategoryFilter !== "all" && post.category !== postCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q)
      );
    });
  }, [posts, postQuery, postCategoryFilter]);

  const paidMembersCount = useMemo(
    () => members.filter((m) => m.plan !== "free").length,
    [members]
  );

  const completedPayments = useMemo(
    () => payments.filter((p) => p.status === "DONE"),
    [payments]
  );

  const totalRevenueKrw = useMemo(
    () => completedPayments.reduce((sum, p) => sum + p.amount, 0),
    [completedPayments]
  );

  // Full-screen loading check (prevents flicker during auth hydration or owner refresh)
  if (isLoading || (supabaseEnabled && !serverAuthorized && isClientOwner)) {
    return (
      <div className="fixed inset-0 z-[45] flex h-dvh flex-col items-center justify-center bg-f1-bg px-4 text-center text-f1-text">
        <F1Logo variant="adaptive" className="h-6 sm:h-7" />
        <p className="mt-4 font-mono text-xs tracking-[0.2em] text-f1-text-secondary uppercase">
          {isKo
            ? "레이스 컨트롤 권한 확인 중..."
            : "Checking Race Control authorization..."}
        </p>
      </div>
    );
  }

  // Full-screen unauthorized / auto-logout gate (clean solid canvas, responsive across all devices)
  if (!isAuthorized) {
    return (
      <div className="fixed inset-0 z-[45] flex h-dvh flex-col overflow-y-auto bg-f1-bg pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-f1-text">
        {/* Minimal top utility bar */}
        <div className="flex h-14 w-full shrink-0 items-center justify-between gap-2 border-b border-f1-border px-3 sm:h-16 sm:px-6 lg:px-10">
          <Link
            href={ROUTES.home}
            aria-label={t.admin.backToSite}
            className="group flex min-w-0 items-center gap-2.5 transition-opacity hover:opacity-90 sm:gap-3"
          >
            <F1Logo
              variant="adaptive"
              className="h-4 shrink-0 transition-transform group-hover:scale-[1.03] sm:h-5"
            />
            <div className="min-w-0 leading-none">
              <span className="block truncate font-display text-xs font-black tracking-wider text-f1-text uppercase sm:text-sm">
                RACE CONTROL
              </span>
              <span className="mt-0.5 hidden font-mono text-[10px] tracking-[0.2em] text-f1-text-muted uppercase sm:block">
                RESTRICTED ZONE
              </span>
            </div>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>

        {/* Full-viewport centered access notice directly on solid background */}
        <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center sm:px-6 sm:py-12">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-9 w-9 text-f1-red sm:h-10 sm:w-10"
            aria-hidden="true"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>

          <div className="mt-4 font-mono text-[11px] font-bold tracking-[0.22em] text-f1-red uppercase sm:mt-5 sm:text-xs">
            403 · RACE CONTROL
          </div>

          <h1 className="mt-2 font-display text-2xl font-black tracking-tight text-f1-text sm:text-3xl lg:text-4xl">
            {t.admin.restrictedTitle}
          </h1>

          <p className="mt-3 max-w-md text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
            {t.admin.restrictedDesc}
          </p>

          <hr className="my-5 w-full max-w-sm border-f1-border sm:my-6" />

          <p className="max-w-md text-xs leading-relaxed text-f1-text-muted">
            {t.admin.restrictedSessionNote}
          </p>

          {user ? (
            <p className="mt-3 max-w-full break-all font-mono text-xs text-f1-text-muted">
              {isKo ? "현재 로그인 계정: " : "Signed in as: "}
              <span className="font-semibold text-f1-text">{user.email}</span>
            </p>
          ) : null}

          <div className="mt-7 flex w-full max-w-xs flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row">
            <Button
              variant="primary"
              size="md"
              className="w-full uppercase sm:w-auto sm:min-w-[160px]"
              onClick={() => openAuthModal("login")}
            >
              {t.auth.loginTab}
            </Button>
            <Link
              href={ROUTES.home}
              className="inline-flex h-10 w-full items-center justify-center rounded-md border border-f1-border px-5 font-display text-xs font-bold tracking-wider text-f1-text uppercase transition-colors hover:border-f1-red hover:text-f1-red sm:w-auto sm:min-w-[160px]"
            >
              &larr; {t.admin.backToSite}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- Action Handlers ---
  const handleTogglePin = async (post: Post) => {
    const nextPinned = !post.isPinned;
    const res = await togglePostPin(post.id, nextPinned);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, isPinned: nextPinned } : p))
    );
    setNotice(
      nextPinned
        ? isKo
          ? "게시글을 공지로 고정했습니다."
          : "Post pinned."
        : isKo
          ? "공지 고정을 해제했습니다."
          : "Post unpinned."
    );
  };

  const handleDeletePost = async (postId: string) => {
    const res = await adminDeletePost(postId);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setNotice(isKo ? "게시글을 삭제했습니다." : "Post deleted.");
  };

  const handleCreateNotice = async (e: FormEvent) => {
    e.preventDefault();
    setNoticeFeedback(null);

    const trimmedTitle = noticeTitle.trim();
    const trimmedContent = noticeContent.trim();
    if (trimmedTitle.length < 2) {
      setNoticeFeedback({
        type: "error",
        text: isKo
          ? "공지 제목은 최소 2자 이상 입력해 주세요."
          : "Notice title must be at least 2 characters.",
      });
      return;
    }
    if (trimmedContent.length < 5) {
      setNoticeFeedback({
        type: "error",
        text: isKo
          ? "공지 내용은 최소 5자 이상 입력해 주세요."
          : "Notice content must be at least 5 characters.",
      });
      return;
    }

    setPostingNotice(true);
    try {
      const authorName = user?.nickname || "Race Control";
      const res = await adminCreateNoticePost(
        trimmedTitle,
        trimmedContent,
        authorName
      );
      if (res.error || !res.data) {
        const msg = res.error ?? "Failed to publish notice.";
        setNotice(msg);
        setNoticeFeedback({ type: "error", text: msg });
        return;
      }
      const nowIso = new Date().toISOString();
      const newPost: Post = {
        id: res.data.id,
        title: trimmedTitle,
        content: trimmedContent,
        category: "news",
        authorId: user?.id ?? "admin",
        authorName,
        likeCount: 0,
        commentCount: 0,
        viewCount: 0,
        isPinned: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setPosts((prev) => [newPost, ...prev]);
      setNoticeTitle("");
      setNoticeContent("");
      const okMsg = isKo
        ? "고정 공지 게시글을 등록했습니다."
        : "Pinned notice published to community.";
      setNotice(okMsg);
      setNoticeFeedback({ type: "success", text: okMsg, postId: res.data.id });
      void handleRefreshAuditLogs();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : isKo
            ? "공지 등록 중 오류가 발생했습니다."
            : "Error publishing notice.";
      setNotice(msg);
      setNoticeFeedback({ type: "error", text: msg });
    } finally {
      setPostingNotice(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    const res = await adminDeleteComment(commentId);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    setNotice(isKo ? "댓글을 삭제했습니다." : "Comment deleted.");
  };

  const handleDeleteChat = async (messageId: string) => {
    const res = await adminDeleteChatMessage(messageId);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setChatMessages((prev) => prev.filter((m) => m.id !== messageId));
    setNotice(isKo ? "채팅 메시지를 삭제했습니다." : "Chat message deleted.");
  };

  const handleUpdateMemberPlan = async (
    userId: string,
    nextPlan: MembershipPlanId
  ) => {
    const res = await adminUpdateMemberPlan(userId, nextPlan);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setMembers((prev) =>
      prev.map((m) => (m.id === userId ? { ...m, plan: nextPlan } : m))
    );
    setNotice(
      isKo
        ? `회원 멤버십 플랜을 ${nextPlan.toUpperCase()}로 변경했습니다.`
        : `Member plan updated to ${nextPlan.toUpperCase()}.`
    );
  };

  const handleRefreshAuditLogs = async () => {
    setRefreshingLogs(true);
    try {
      const res = await fetch("/api/admin/logs");
      if (!res.ok) return;
      const data = (await res.json()) as {
        logs?: AuditLogRow[];
        tableMissing?: boolean;
      };
      if (Array.isArray(data.logs)) {
        setAuditLogs(data.logs);
      }
      setAuditTableMissing(Boolean(data.tableMissing));
    } finally {
      setRefreshingLogs(false);
    }
  };

  const handleSelectAdminTab = (tab: AdminTabId) => {
    setActiveTab(tab);
    setNotice(null);
    setNoticeFeedback(null);
    if (tab === "logs") {
      void handleRefreshAuditLogs();
    }
  };

  const handleCancelPaymentOrder = async (order: PaymentOrderRow) => {
    setCancelingOrderId(order.orderId);
    try {
      const res = await fetch("/api/payments/toss/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.orderId,
          cancelReason: isKo ? "관리자 환불/취소 처리" : "Admin refund",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        canceledAt?: string;
      };
      if (!res.ok) {
        setNotice(data.error ?? "Failed to cancel payment.");
        return;
      }
      const canceledAt = data.canceledAt ?? new Date().toISOString();
      setPayments((prev) =>
        prev.map((p) =>
          p.orderId === order.orderId
            ? { ...p, status: "CANCELED", canceledAt }
            : p
        )
      );
      setMembers((prev) =>
        prev.map((m) => (m.id === order.userId ? { ...m, plan: "free" } : m))
      );
      setNotice(
        isKo
          ? `주문(${order.orderId}) 환불 취소 및 FREE 등급 전환을 완료했습니다.`
          : `Order ${order.orderId} refunded and member downgraded to FREE.`
      );
    } finally {
      setCancelingOrderId(null);
    }
  };

  const handleRaceStatus = async (raceId: string, status: RaceStatus) => {
    const res = await updateRaceStatus(raceId, status);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setRaces((prev) =>
      prev.map((r) => (r.id === raceId ? { ...r, status } : r))
    );
    setNotice(
      isKo
        ? `레이스 상태를 ${status}로 업데이트했습니다.`
        : `Race status updated to ${status}.`
    );
  };

  const handleUpdateDriverPoints = async (driverId: string, points: number) => {
    const res = await updateDriverPoints(driverId, points);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setDrivers((prev) =>
      prev
        .map((d) => (d.id === driverId ? { ...d, points } : d))
        .sort((a, b) => b.points - a.points)
    );
  };

  const handleUpdateTeamPoints = async (teamId: string, points: number) => {
    const res = await updateTeamPoints(teamId, points);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setTeams((prev) =>
      prev
        .map((team) => (team.id === teamId ? { ...team, points } : team))
        .sort((a, b) => b.points - a.points)
    );
  };

  const handlePredictionsScored = (updated: Record<string, number>) => {
    setPredictions((prev) =>
      prev.map((item) =>
        item.id in updated
          ? { ...item, pointsAwarded: updated[item.id] }
          : item
      )
    );
  };

  const handleSyncApi = async () => {
    setSyncing(true);
    try {
      const response = await fetch("/api/f1/live");
      if (response.ok) {
        const data = (await response.json()) as LiveF1Snapshot;
        setApiSnapshot(data);
        setNotice(
          isKo
            ? `실시간 F1 API 연동 확인 완료 (${data.source})`
            : `Live F1 API checked (${data.source}).`
        );
      }
    } finally {
      setSyncing(false);
    }
  };

  const kpiItems = [
    {
      label: isKo ? "전체 회원" : "Members",
      value: members.length,
      sub: isKo ? `유료 ${paidMembersCount}명` : `${paidMembersCount} Paid`,
    },
    {
      label: isKo ? "게시글" : "Posts",
      value: posts.length,
      sub: isKo
        ? `공지 ${posts.filter((p) => p.isPinned).length}건`
        : `${posts.filter((p) => p.isPinned).length} Pinned`,
    },
    {
      label: isKo ? "최근 댓글" : "Recent Comments",
      value: comments.length,
      sub: isKo ? "모더레이션 대상" : "Moderation Queue",
    },
    {
      label: isKo ? "라이브 채팅" : "Live Chat",
      value: chatMessages.length,
      sub: isKo ? "최근 메시지" : "Recent Messages",
    },
    {
      label: isKo ? "승부 예측" : "Predictions",
      value: predictions.length,
      sub: isKo ? "제출된 예측" : "Submitted Entries",
    },
    {
      label: isKo ? "누적 결제 매출" : "Total Revenue",
      value: formatKrw(totalRevenueKrw),
      sub: isKo
        ? `승인 ${completedPayments.length}건`
        : `${completedPayments.length} Paid Orders`,
    },
    {
      label: isKo ? "푸시 구독" : "Push Subscribers",
      value: bundle.stats.totalPushSubscribers,
      sub: "Web Push",
    },
    {
      label: isKo ? "그랑프리" : "Grand Prix",
      value: races.length,
      sub: isKo
        ? `완료 ${races.filter((r) => r.status === "completed").length}`
        : `${races.filter((r) => r.status === "completed").length} Completed`,
    },
    {
      label: isKo ? "드라이버 / 팀" : "Drivers / Teams",
      value: `${drivers.length} / ${teams.length}`,
      sub: "2026 Grid",
    },
  ];

  const activeTabLabelMap: Record<AdminTabId, string> = {
    overview: t.admin.tabOverview,
    members: t.admin.tabMembers,
    payments: t.admin.tabPayments,
    moderation: t.admin.tabModeration,
    predictions: t.admin.tabPredictions,
    standings: t.admin.tabStandings,
    logs: t.admin.tabLogs,
  };

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] w-full sm:min-h-[calc(100dvh-4rem)]">
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectAdminTab}
        counts={{
          members: members.length,
          payments: payments.length,
          moderation: posts.length + comments.length + chatMessages.length,
          predictions: predictions.length,
          logs: auditLogs.length,
        }}
        ownerEmail={user?.email}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="min-w-0 flex-1 px-3 py-5 sm:px-6 sm:py-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-7xl space-y-5 sm:space-y-6">
          {/* Mobile / Tablet Admin Menu & Quick Tab Strip */}
          <div className="space-y-2.5 lg:hidden">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-f1-border bg-f1-surface px-3 py-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-display text-xs font-bold tracking-wider text-f1-text uppercase hover:border-f1-red"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
                <span>{isKo ? "메뉴" : "Menu"}</span>
              </button>
              <span className="truncate font-display text-xs font-black tracking-wide text-f1-red uppercase">
                {activeTabLabelMap[activeTab]}
              </span>
            </div>

            <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 sm:-mx-6 sm:px-6">
              {(
                [
                  "overview",
                  "logs",
                  "members",
                  "payments",
                  "moderation",
                  "predictions",
                  "standings",
                ] as const
              ).map((tabId) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => handleSelectAdminTab(tabId)}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-md px-3 py-1.5 font-display text-[11px] font-bold tracking-wide uppercase transition-colors",
                    activeTab === tabId
                      ? "bg-f1-red text-white"
                      : "border border-f1-border bg-f1-surface text-f1-text-secondary"
                  )}
                >
                  {activeTabLabelMap[tabId]}
                </button>
              ))}
            </div>
          </div>

          <PageHeader
            eyebrow={t.admin.eyebrow}
            title={t.admin.title}
            description={t.admin.description}
            actions={
              <Button
                variant="primary"
                size="sm"
                disabled={syncing}
                onClick={() => void handleSyncApi()}
                className="w-full uppercase sm:w-auto"
              >
                {syncing ? t.detail.liveApiSyncing : t.admin.syncExternalApi}
              </Button>
            }
          />

          {!supabaseEnabled ? (
            <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              {t.admin.devPreviewNote}
            </div>
          ) : null}

          {notice ? (
            <div className="flex items-center justify-between gap-3 rounded-md border border-f1-red/40 bg-f1-red/10 px-4 py-2.5 text-xs font-semibold text-f1-red">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="cursor-pointer font-mono text-[11px] opacity-80 hover:opacity-100"
                aria-label="Dismiss notice"
              >
                ✕
              </button>
            </div>
          ) : null}

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" ? (
            <div className="space-y-5 sm:space-y-6">
              <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 md:grid-cols-4">
                {kpiItems.map((item) => (
                  <Card key={item.label} variant="bracket" className="p-4 sm:p-5">
                    <p className="truncate font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                      {item.label}
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-black text-f1-text tabular-nums sm:mt-2 sm:text-3xl">
                      {typeof item.value === "number"
                        ? item.value.toLocaleString()
                        : item.value}
                    </p>
                    <p className="mt-1 truncate font-mono text-[11px] text-f1-text-secondary">
                      {item.sub}
                    </p>
                  </Card>
                ))}
              </div>

              <AdminAnalyticsCharts
                serverNowIso={serverNowIso}
                members={members}
                posts={posts}
                comments={comments}
                chatMessages={chatMessages}
                payments={payments}
                auditLogs={auditLogs}
                drivers={drivers}
                teams={teams}
              />

              <div className="grid grid-cols-1 gap-5 sm:gap-6 xl:grid-cols-2">
                {/* Quick Pinned Notice Composer */}
                <Card variant="default" className="p-4 sm:p-5">
                  <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                    {isKo ? "빠른 고정 공지 등록" : "Quick Pinned Notice"}
                  </h2>
                  <p className="mt-1 text-xs text-f1-text-secondary">
                    {isKo
                      ? "커뮤니티 상단에 즉시 고정되는 뉴스/공지 게시글을 작성합니다."
                      : "Publish a pinned announcement directly to the top of the community feed."}
                  </p>
                  <form
                    onSubmit={(e) => void handleCreateNotice(e)}
                    className="mt-4 space-y-3"
                  >
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={noticeTitle}
                      onChange={(e) => {
                        setNoticeTitle(e.target.value);
                        if (noticeFeedback) setNoticeFeedback(null);
                      }}
                      placeholder={
                        isKo
                          ? "공지 제목 (최소 2자 · 예: [공지] 모나코 GP 승부 예측 마감 안내)"
                          : "Notice title (min 2 chars · e.g. [Notice] Monaco GP Prediction Lock)"
                      }
                      className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
                    />
                    <div className="space-y-1">
                      <textarea
                        required
                        minLength={5}
                        rows={3}
                        value={noticeContent}
                        onChange={(e) => {
                          setNoticeContent(e.target.value);
                          if (noticeFeedback) setNoticeFeedback(null);
                        }}
                        placeholder={
                          isKo
                            ? "공지 내용을 입력하세요 (최소 5자 이상)..."
                            : "Write announcement details (min 5 characters)..."
                        }
                        className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
                      />
                      <div className="flex items-center justify-between font-mono text-[10px] text-f1-text-muted">
                        <span>
                          {isKo ? "내용 최소 5자 필수" : "Minimum 5 characters"}
                        </span>
                        <span
                          className={cn(
                            noticeContent.trim().length > 0 &&
                              noticeContent.trim().length < 5
                              ? "text-f1-red"
                              : ""
                          )}
                        >
                          {noticeContent.trim().length} / 5+
                        </span>
                      </div>
                    </div>
                    {noticeFeedback ? (
                      <div
                        className={cn(
                          "flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs font-semibold",
                          noticeFeedback.type === "error"
                            ? "border-f1-red/40 bg-f1-red/10 text-f1-red"
                            : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        )}
                      >
                        <span>{noticeFeedback.text}</span>
                        {noticeFeedback.type === "success" &&
                        noticeFeedback.postId ? (
                          <Link
                            href={`${ROUTES.community}/${noticeFeedback.postId}`}
                            className="shrink-0 font-mono text-[11px] underline"
                          >
                            {isKo ? "게시글 보기 ↗" : "View Post ↗"}
                          </Link>
                        ) : null}
                      </div>
                    ) : null}
                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        disabled={postingNotice}
                        className="w-full uppercase sm:w-auto"
                      >
                        {postingNotice
                          ? isKo
                            ? "등록 중..."
                            : "Publishing..."
                          : isKo
                            ? "고정 공지 게시"
                            : "Publish Pinned Notice"}
                      </Button>
                    </div>
                  </form>
                </Card>

                {/* System & Live F1 Status */}
                <Card variant="default" className="flex flex-col justify-between p-4 sm:p-5">
                  <div>
                    <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                      {isKo ? "시스템 & API 상태" : "System & Live F1 Telemetry"}
                    </h2>
                    <dl className="mt-4 space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-f1-border pb-2">
                        <dt className="text-f1-text-muted">
                          {isKo ? "소유자 관리자 계정" : "Owner Admin"}
                        </dt>
                        <dd className="break-all font-mono font-bold text-f1-text">
                          {user?.email ?? "Local Preview"}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-f1-border pb-2">
                        <dt className="text-f1-text-muted">Supabase DB</dt>
                        <dd className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {supabaseEnabled ? "CONNECTED" : "PREVIEW MODE"}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-f1-border pb-2">
                        <dt className="text-f1-text-muted">
                          {isKo ? "외부 F1 API 소스" : "External F1 API"}
                        </dt>
                        <dd className="font-mono font-bold text-f1-text">
                          {apiSnapshot ? apiSnapshot.source : "OpenF1 / Jolpica"}
                        </dd>
                      </div>
                    </dl>

                    {apiSnapshot?.latestSession ? (
                      <div className="mt-4 rounded-md border border-f1-red/30 bg-f1-red/5 p-3 text-xs">
                        <p className="font-display font-bold text-f1-text">
                          {apiSnapshot.latestSession.meetingName} —{" "}
                          {apiSnapshot.latestSession.sessionName}
                        </p>
                        <p className="mt-1 break-all font-mono text-[11px] text-f1-text-muted">
                          {apiSnapshot.latestSession.countryName} ·{" "}
                          {apiSnapshot.fetchedAt}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-4 flex justify-end">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={syncing}
                      onClick={() => void handleSyncApi()}
                      className="w-full uppercase sm:w-auto"
                    >
                      {syncing ? t.detail.liveApiSyncing : t.admin.syncExternalApi}
                    </Button>
                  </div>
                </Card>
              </div>

              {/* Recent Audit Logs Preview directly on Overview */}
              <Card variant="default" className="overflow-hidden p-0">
                <div className="flex items-center justify-between gap-2 border-b border-f1-border px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                      {isKo ? "최근 활동 · 감사 로그" : "Recent Audit Logs"}
                    </h2>
                    <span className="font-mono text-xs text-f1-text-muted">
                      ({auditLogs.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectAdminTab("logs")}
                    className="cursor-pointer font-display text-xs font-bold text-f1-red uppercase hover:underline"
                  >
                    {isKo ? "전체 로그 보기 →" : "View All Logs →"}
                  </button>
                </div>
                {auditLogs.length === 0 ? (
                  <div className="p-5 text-center text-xs text-f1-text-muted">
                    {isKo
                      ? "아직 기록된 로그가 없습니다. 결제·회원 등급 변경·관리 작업 시 자동으로 표시됩니다."
                      : "No audit logs recorded yet."}
                  </div>
                ) : (
                  <div className="divide-y divide-f1-border">
                    {auditLogs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-col justify-between gap-1.5 px-4 py-3 text-xs sm:flex-row sm:items-center sm:px-5"
                      >
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-red uppercase">
                            {log.category}
                          </span>
                          <span className="truncate font-display font-bold text-f1-text">
                            {log.summary}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-f1-text-muted">
                          {formatShortDate(log.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          ) : null}

          {/* TAB 2: MEMBERS & PLANS */}
          {activeTab === "members" ? (
            <Card variant="default" className="overflow-hidden p-0">
              <div className="flex flex-col justify-between gap-3 border-b border-f1-border p-4 sm:flex-row sm:items-center">
                <input
                  type="search"
                  value={memberQuery}
                  onChange={(e) => setMemberQuery(e.target.value)}
                  placeholder={
                    isKo
                      ? "닉네임 또는 이메일 검색..."
                      : "Search by nickname or email..."
                  }
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:max-w-xs"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  {(["all", "free", "pro", "vip"] as const).map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setPlanFilter(plan)}
                      className={cn(
                        "cursor-pointer rounded px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors",
                        planFilter === plan
                          ? "bg-f1-red text-white"
                          : "border border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
              </div>

              {filteredMembers.length === 0 ? (
                <div className="p-8 text-center text-xs text-f1-text-muted">
                  {isKo
                    ? "조건에 맞는 회원이 없습니다."
                    : "No members match your current filter."}
                </div>
              ) : (
                <>
                  {/* Mobile stacked member cards */}
                  <div className="divide-y divide-f1-border md:hidden">
                    {filteredMembers.map((member) => {
                      const isOwner = isOwnerAdminEmail(member.email);
                      return (
                        <div key={member.id} className="space-y-3 p-4 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="truncate font-display text-sm font-bold text-f1-text">
                                  {member.nickname}
                                </span>
                                {isOwner ? (
                                  <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white uppercase">
                                    OWNER
                                  </span>
                                ) : null}
                              </div>
                              <p className="mt-0.5 break-all font-mono text-[11px] text-f1-text-muted">
                                {member.email}
                              </p>
                            </div>
                            <PlanBadge plan={member.plan} showFree compact />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              {member.favoriteTeamId ? (
                                <TeamFlairBadge
                                  teamId={member.favoriteTeamId}
                                  compact
                                />
                              ) : null}
                              <span className="font-mono text-[11px] text-f1-text-muted">
                                {formatShortDate(member.createdAt)}
                              </span>
                            </div>
                            <select
                              aria-label={`${member.nickname} plan`}
                              value={member.plan}
                              onChange={(e) =>
                                void handleUpdateMemberPlan(
                                  member.id,
                                  e.target.value as MembershipPlanId
                                )
                              }
                              className="rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-xs font-semibold text-f1-text uppercase"
                            >
                              <option value="free">FREE</option>
                              <option value="pro">PRO</option>
                              <option value="vip">VIP</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Tablet & Desktop full table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[680px] text-left text-xs">
                      <thead className="border-b border-f1-border bg-f1-bg-alt font-mono text-[10px] tracking-wider text-f1-text-muted uppercase">
                        <tr>
                          <th className="px-4 py-2.5">{isKo ? "회원" : "Member"}</th>
                          <th className="px-4 py-2.5">{isKo ? "응원 팀" : "Team"}</th>
                          <th className="px-4 py-2.5">{isKo ? "멤버십" : "Plan"}</th>
                          <th className="px-4 py-2.5">{isKo ? "가입일" : "Joined"}</th>
                          <th className="px-4 py-2.5 text-right">
                            {isKo ? "등급 변경" : "Manage Plan"}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-f1-border">
                        {filteredMembers.map((member) => {
                          const isOwner = isOwnerAdminEmail(member.email);
                          return (
                            <tr key={member.id} className="hover:bg-f1-bg-alt/60">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <span className="font-display font-bold text-f1-text">
                                    {member.nickname}
                                  </span>
                                  {isOwner ? (
                                    <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white uppercase">
                                      OWNER
                                    </span>
                                  ) : null}
                                </div>
                                <div className="mt-0.5 font-mono text-[11px] text-f1-text-muted">
                                  {member.email}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                {member.favoriteTeamId ? (
                                  <TeamFlairBadge
                                    teamId={member.favoriteTeamId}
                                    compact
                                  />
                                ) : (
                                  <span className="text-f1-text-muted">-</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1.5">
                                  <PlanBadge plan={member.plan} showFree compact />
                                  {member.plan !== "free" ? (
                                    <span className="font-mono text-[10px] text-f1-text-muted uppercase">
                                      {member.billingCycle}
                                    </span>
                                  ) : null}
                                </div>
                              </td>
                              <td className="px-4 py-3 font-mono text-f1-text-secondary">
                                {formatShortDate(member.createdAt)}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <select
                                  aria-label={`${member.nickname} plan`}
                                  value={member.plan}
                                  onChange={(e) =>
                                    void handleUpdateMemberPlan(
                                      member.id,
                                      e.target.value as MembershipPlanId
                                    )
                                  }
                                  className="rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1 font-mono text-xs font-semibold text-f1-text uppercase"
                                >
                                  <option value="free">FREE</option>
                                  <option value="pro">PRO</option>
                                  <option value="vip">VIP</option>
                                </select>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </Card>
          ) : null}

          {/* TAB: PAYMENTS & REVENUE */}
          {activeTab === "payments" ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Card variant="bracket" className="p-4">
                  <p className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                    {isKo ? "총 승인 매출 (KRW)" : "Total Revenue (KRW)"}
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-black text-f1-text tabular-nums">
                    {formatKrw(totalRevenueKrw)}
                  </p>
                </Card>
                <Card variant="bracket" className="p-4">
                  <p className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                    {isKo ? "승인 완료 건수" : "Completed Orders"}
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-black text-emerald-600 tabular-nums dark:text-emerald-400">
                    {completedPayments.length}
                  </p>
                </Card>
                <Card variant="bracket" className="p-4">
                  <p className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                    {isKo ? "취소 / 환불 건수" : "Canceled / Refunded"}
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-black text-f1-red tabular-nums">
                    {payments.filter((p) => p.status === "CANCELED").length}
                  </p>
                </Card>
              </div>

              <Card variant="default" className="overflow-hidden p-0">
                <div className="flex items-center justify-between border-b border-f1-border px-4 py-3 sm:px-5">
                  <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                    {isKo
                      ? "토스페이먼츠 결제 내역"
                      : "Toss Payments Order History"}
                  </h2>
                  <span className="font-mono text-xs text-f1-text-muted">
                    {payments.length}
                  </span>
                </div>

                {payments.length === 0 ? (
                  <div className="p-8 text-center text-xs text-f1-text-muted">
                    {isKo
                      ? "아직 기록된 결제 주문이 없습니다."
                      : "No payment orders recorded yet."}
                  </div>
                ) : (
                  <>
                    {/* Mobile payment cards */}
                    <div className="divide-y divide-f1-border md:hidden">
                      {payments.map((order) => (
                        <div key={order.id} className="space-y-2.5 p-4 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-display font-bold text-f1-text">
                                  {order.userNickname}
                                </span>
                                <PlanBadge plan={order.plan} compact />
                                <span className="rounded border border-f1-border bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">
                                  {order.status}
                                </span>
                              </div>
                              <p className="mt-0.5 break-all font-mono text-[10px] text-f1-text-muted">
                                {order.orderName} · {order.orderId}
                              </p>
                            </div>
                            <span className="shrink-0 font-mono text-sm font-black text-f1-text tabular-nums">
                              {formatKrw(order.amount)}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[10px] text-f1-text-muted">
                              {formatShortDate(order.approvedAt ?? order.createdAt)}
                              {order.method ? ` · ${order.method}` : ""}
                            </span>
                            <div className="flex items-center gap-2">
                              {order.receiptUrl ? (
                                <a
                                  href={order.receiptUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-red"
                                >
                                  {isKo ? "영수증 ↗" : "Receipt ↗"}
                                </a>
                              ) : null}
                              {order.status === "DONE" ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={cancelingOrderId === order.orderId}
                                  className="text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                                  onClick={() =>
                                    void handleCancelPaymentOrder(order)
                                  }
                                >
                                  {cancelingOrderId === order.orderId
                                    ? isKo
                                      ? "취소 중..."
                                      : "Refunding..."
                                    : isKo
                                      ? "환불 취소"
                                      : "Refund"}
                                </Button>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop payment table */}
                    <div className="hidden overflow-x-auto md:block">
                      <table className="w-full min-w-[780px] text-left text-xs">
                        <thead className="border-b border-f1-border bg-f1-bg-alt font-mono text-[10px] tracking-wider text-f1-text-muted uppercase">
                          <tr>
                            <th className="px-4 py-2.5">{isKo ? "회원" : "Member"}</th>
                            <th className="px-4 py-2.5">{isKo ? "상품 / 주문번호" : "Order"}</th>
                            <th className="px-4 py-2.5">{isKo ? "수단" : "Method"}</th>
                            <th className="px-4 py-2.5">{isKo ? "상태" : "Status"}</th>
                            <th className="px-4 py-2.5 text-right">{isKo ? "금액" : "Amount"}</th>
                            <th className="px-4 py-2.5 text-right">{isKo ? "관리" : "Actions"}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-f1-border">
                          {payments.map((order) => (
                            <tr key={order.id} className="hover:bg-f1-bg-alt/60">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-display font-bold text-f1-text">
                                    {order.userNickname}
                                  </span>
                                  <PlanBadge plan={order.plan} compact />
                                </div>
                                <div className="mt-0.5 font-mono text-[10px] text-f1-text-muted">
                                  {order.userEmail}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-display font-semibold text-f1-text">
                                  {order.orderName}
                                </div>
                                <div className="mt-0.5 font-mono text-[10px] text-f1-text-muted">
                                  {order.orderId} ·{" "}
                                  {formatShortDate(order.approvedAt ?? order.createdAt)}
                                </div>
                              </td>
                              <td className="px-4 py-3 font-mono text-f1-text-secondary">
                                {order.method ?? "-"}
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={cn(
                                    "rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                                    order.status === "DONE"
                                      ? "border-emerald-500/50 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                                      : order.status === "CANCELED"
                                        ? "border-amber-500/50 bg-amber-500/12 text-amber-700 dark:text-amber-300"
                                        : "border-f1-border bg-f1-bg-alt text-f1-text-muted"
                                  )}
                                >
                                  {order.status}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right font-mono font-black text-f1-text tabular-nums">
                                {formatKrw(order.amount)}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex items-center gap-2">
                                  {order.receiptUrl ? (
                                    <a
                                      href={order.receiptUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-red"
                                    >
                                      {isKo ? "영수증 ↗" : "Receipt ↗"}
                                    </a>
                                  ) : null}
                                  {order.status === "DONE" ? (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      disabled={cancelingOrderId === order.orderId}
                                      className="text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                                      onClick={() =>
                                        void handleCancelPaymentOrder(order)
                                      }
                                    >
                                      {cancelingOrderId === order.orderId
                                        ? isKo
                                          ? "취소 중..."
                                          : "Refunding..."
                                        : isKo
                                          ? "환불 취소"
                                          : "Refund"}
                                    </Button>
                                  ) : null}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </Card>
            </div>
          ) : null}

          {/* TAB 3: COMMUNITY & LIVE CHAT MODERATION */}
          {activeTab === "moderation" ? (
            <div className="space-y-6">
              {/* Posts Moderation */}
              <Card variant="default" className="overflow-hidden p-0">
                <div className="flex flex-col justify-between gap-3 border-b border-f1-border p-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                      {isKo ? "게시글 관리" : "Posts Moderation"}
                    </h2>
                    <span className="font-mono text-xs text-f1-text-muted">
                      ({filteredPosts.length})
                    </span>
                  </div>
                  <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                    <input
                      type="search"
                      value={postQuery}
                      onChange={(e) => setPostQuery(e.target.value)}
                      placeholder={
                        isKo ? "제목·작성자 검색..." : "Search title or author..."
                      }
                      className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-52"
                    />
                    <select
                      aria-label={isKo ? "카테고리 필터" : "Category filter"}
                      value={postCategoryFilter}
                      onChange={(e) =>
                        setPostCategoryFilter(e.target.value as PostCategoryFilter)
                      }
                      className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-xs text-f1-text uppercase sm:w-auto"
                    >
                      <option value="all">ALL</option>
                      <option value="general">GENERAL</option>
                      <option value="race">RACE</option>
                      <option value="news">NEWS</option>
                      <option value="tech">TECH</option>
                    </select>
                  </div>
                </div>

                {filteredPosts.length === 0 ? (
                  <div className="p-8 text-center text-xs text-f1-text-muted">
                    {isKo ? "표시할 게시글이 없습니다." : "No posts found."}
                  </div>
                ) : (
                  <div className="max-h-[380px] divide-y divide-f1-border overflow-y-auto">
                    {filteredPosts.map((post) => (
                      <div
                        key={post.id}
                        className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            {post.isPinned ? (
                              <span className="rounded bg-f1-red px-1.5 py-0.5 font-display text-[10px] font-black text-white uppercase">
                                PINNED
                              </span>
                            ) : null}
                            <span className="font-mono uppercase text-f1-text-muted">
                              {post.category}
                            </span>
                            <span className="text-f1-text-secondary">
                              · {post.authorName}
                            </span>
                            <span className="font-mono text-[11px] text-f1-text-muted">
                              · {formatShortDate(post.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 truncate font-display text-sm font-bold text-f1-text">
                            {post.title}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => void handleTogglePin(post)}
                          >
                            {post.isPinned ? t.admin.unpinPost : t.admin.pinPost}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                            onClick={() => void handleDeletePost(post.id)}
                          >
                            {t.admin.deletePost}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Comments & Live Chat Grid */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Recent Comments */}
                <Card variant="default" className="overflow-hidden p-0">
                  <div className="flex items-center justify-between border-b border-f1-border px-4 py-3">
                    <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
                      {isKo ? "최근 댓글 관리" : "Recent Comments"}
                    </h3>
                    <span className="font-mono text-[11px] text-f1-text-muted">
                      {comments.length}
                    </span>
                  </div>
                  {comments.length === 0 ? (
                    <div className="p-6 text-center text-xs text-f1-text-muted">
                      {isKo ? "최근 댓글이 없습니다." : "No recent comments."}
                    </div>
                  ) : (
                    <div className="max-h-[340px] divide-y divide-f1-border overflow-y-auto">
                      {comments.map((comment) => (
                        <div
                          key={comment.id}
                          className="flex items-start justify-between gap-3 p-3.5 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-display font-bold text-f1-text">
                                {comment.authorName}
                              </span>
                              <span className="font-mono text-[10px] text-f1-text-muted">
                                {formatShortDate(comment.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 break-words text-f1-text-secondary">
                              {comment.content}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="shrink-0 text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                            onClick={() => void handleDeleteComment(comment.id)}
                          >
                            {t.admin.deletePost}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                {/* Live Race Chat */}
                <Card variant="default" className="overflow-hidden p-0">
                  <div className="flex items-center justify-between border-b border-f1-border px-4 py-3">
                    <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
                      {isKo ? "실시간 채팅 관리" : "Live Race Chat"}
                    </h3>
                    <span className="font-mono text-[11px] text-f1-text-muted">
                      {chatMessages.length}
                    </span>
                  </div>
                  {chatMessages.length === 0 ? (
                    <div className="p-6 text-center text-xs text-f1-text-muted">
                      {isKo
                        ? "최근 라이브 채팅 메시지가 없습니다."
                        : "No recent live chat messages."}
                    </div>
                  ) : (
                    <div className="max-h-[340px] divide-y divide-f1-border overflow-y-auto">
                      {chatMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className="flex items-start justify-between gap-3 p-3.5 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] font-semibold text-f1-red">
                                #{msg.roomId}
                              </span>
                              <span className="font-display font-bold text-f1-text">
                                {msg.authorName}
                              </span>
                              <span className="font-mono text-[10px] text-f1-text-muted">
                                {formatShortDate(msg.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 break-words text-f1-text-secondary">
                              {msg.content}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="shrink-0 text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                            onClick={() => void handleDeleteChat(msg.id)}
                          >
                            {t.admin.deletePost}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            </div>
          ) : null}

          {/* TAB: AUDIT LOGS */}
          {activeTab === "logs" ? (
            <AdminAuditLogsTab
              logs={auditLogs}
              onRefresh={handleRefreshAuditLogs}
              refreshing={refreshingLogs}
              tableMissing={auditTableMissing}
            />
          ) : null}

          {/* TABS 4 & 5: PREDICTIONS SCORING & F1 DATA STANDINGS */}
          {activeTab === "predictions" || activeTab === "standings" ? (
            <AdminF1Controls
              activeTab={activeTab}
              races={races}
              drivers={drivers}
              teams={teams}
              members={members}
              predictions={predictions}
              onUpdateRaceStatus={handleRaceStatus}
              onUpdateDriverPoints={handleUpdateDriverPoints}
              onUpdateTeamPoints={handleUpdateTeamPoints}
              onUpdateMemberPlan={handleUpdateMemberPlan}
              onPredictionsScored={handlePredictionsScored}
              onNotice={setNotice}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
