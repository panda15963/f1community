"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { F1Logo } from "@/components/common/F1Logo";
import { LanguageToggle } from "@/components/common/LanguageToggle";
import { PageHeader } from "@/components/common/PageHeader";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { isOwnerAdminEmail } from "@/config/admin";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { MembershipPlanId } from "@/features/auth/types/auth";
import type { Post } from "@/features/community/types/post";
import type { Driver } from "@/features/driver/types/driver";
import type { PaymentOrderRow } from "@/features/payments/constants/plans";
import type { Race, RaceStatus } from "@/features/race/types/race";
import type { Team } from "@/features/team/types/team";
import type { LiveF1Snapshot } from "@/lib/api/f1ExternalApi";
import type { AuditLogRow } from "@/lib/audit/writeAuditLog";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import {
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
import { AdminAuditLogsTab } from "./AdminAuditLogsTab";
import { AdminF1Controls } from "./AdminF1Controls";
import { AdminMembersTab } from "./AdminMembersTab";
import { AdminModerationTab } from "./AdminModerationTab";
import { AdminOverviewTab } from "./AdminOverviewTab";
import { AdminPaymentsTab } from "./AdminPaymentsTab";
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

  const [apiSnapshot, setApiSnapshot] = useState<LiveF1Snapshot | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const refreshedForOwnerRef = useRef(false);

  const supabaseEnabled = hasSupabaseEnv();
  const isClientOwner = Boolean(user && isOwnerAdminEmail(user.email));
  const isAuthorized =
    !supabaseEnabled ||
    (serverAuthorized && user?.role === "admin" && isClientOwner);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setActiveTab("overview");
        setMobileMenuOpen(false);
        setNotice(null);
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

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

  if (!isAuthorized) {
    return (
      <div className="fixed inset-0 z-[45] flex h-dvh flex-col overflow-y-auto bg-f1-bg pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-f1-text">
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

          {activeTab === "overview" ? (
            <AdminOverviewTab
              serverNowIso={serverNowIso}
              members={members}
              posts={posts}
              comments={comments}
              chatMessages={chatMessages}
              predictions={predictions}
              payments={payments}
              auditLogs={auditLogs}
              races={races}
              drivers={drivers}
              teams={teams}
              totalPushSubscribers={bundle.stats.totalPushSubscribers}
              supabaseEnabled={supabaseEnabled}
              ownerEmail={user?.email}
              authorId={user?.id ?? "admin"}
              authorName={user?.nickname || "Race Control"}
              apiSnapshot={apiSnapshot}
              syncing={syncing}
              onSyncApi={handleSyncApi}
              onSelectTab={handleSelectAdminTab}
              onNoticeCreated={(newPost) => {
                setPosts((prev) => [newPost, ...prev]);
                void handleRefreshAuditLogs();
              }}
              onNotice={setNotice}
            />
          ) : null}

          {activeTab === "members" ? (
            <AdminMembersTab
              members={members}
              onUpdateMemberPlan={handleUpdateMemberPlan}
            />
          ) : null}

          {activeTab === "payments" ? (
            <AdminPaymentsTab
              payments={payments}
              cancelingOrderId={cancelingOrderId}
              onCancelPaymentOrder={handleCancelPaymentOrder}
            />
          ) : null}

          {activeTab === "moderation" ? (
            <AdminModerationTab
              posts={posts}
              comments={comments}
              chatMessages={chatMessages}
              onTogglePin={handleTogglePin}
              onDeletePost={handleDeletePost}
              onDeleteComment={handleDeleteComment}
              onDeleteChat={handleDeleteChat}
            />
          ) : null}

          {activeTab === "logs" ? (
            <AdminAuditLogsTab
              logs={auditLogs}
              onRefresh={handleRefreshAuditLogs}
              refreshing={refreshingLogs}
              tableMissing={auditTableMissing}
            />
          ) : null}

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
