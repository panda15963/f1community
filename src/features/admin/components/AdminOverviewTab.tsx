"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { LiveF1NewsFeed } from "@/features/community/components/LiveF1NewsFeed";
import type { Post } from "@/features/community/types/post";
import type { Driver } from "@/features/driver/types/driver";
import {
  formatKrw,
  formatUsdCents,
  type PaymentOrderRow,
} from "@/features/payments/constants/plans";
import type { Race } from "@/features/race/types/race";
import type { Team } from "@/features/team/types/team";
import type { LiveF1Snapshot } from "@/lib/api/f1ExternalApi";
import type { AuditLogRow } from "@/lib/audit/writeAuditLog";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import {
  adminCreateNoticePost,
  type AdminChatRow,
  type AdminCommentRow,
  type AdminMemberRow,
  type AdminPredictionRow,
} from "../services/adminService";
import { AdminAnalyticsCharts } from "./AdminAnalyticsCharts";
import type { AdminTabId } from "./AdminSidebar";

interface AdminOverviewTabProps {
  serverNowIso: string;
  members: AdminMemberRow[];
  posts: Post[];
  comments: AdminCommentRow[];
  chatMessages: AdminChatRow[];
  predictions: AdminPredictionRow[];
  payments: PaymentOrderRow[];
  auditLogs: AuditLogRow[];
  races: Race[];
  drivers: Driver[];
  teams: Team[];
  totalPushSubscribers: number;
  supabaseEnabled: boolean;
  ownerEmail?: string;
  authorId: string;
  authorName: string;
  apiSnapshot: LiveF1Snapshot | null;
  syncing: boolean;
  onSyncApi: () => Promise<void>;
  onSelectTab: (tab: AdminTabId) => void;
  onNoticeCreated: (post: Post) => void;
  onNotice: (message: string) => void;
}

function formatShortDate(iso: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return date.toISOString().slice(0, 10);
}

export function AdminOverviewTab({
  serverNowIso,
  members,
  posts,
  comments,
  chatMessages,
  predictions,
  payments,
  auditLogs,
  races,
  drivers,
  teams,
  totalPushSubscribers,
  supabaseEnabled,
  ownerEmail,
  authorId,
  authorName,
  apiSnapshot,
  syncing,
  onSyncApi,
  onSelectTab,
  onNoticeCreated,
  onNotice,
}: AdminOverviewTabProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [sendPushWithNotice, setSendPushWithNotice] = useState(false);
  const [postingNotice, setPostingNotice] = useState(false);
  const [noticeFeedback, setNoticeFeedback] = useState<{
    type: "success" | "error";
    text: string;
    postId?: string;
  } | null>(null);

  // Dedicated Web Push Broadcast composer
  const [pushTitle, setPushTitle] = useState("");
  const [pushBody, setPushBody] = useState("");
  const [pushUrl, setPushUrl] = useState("/races");
  const [sendingPush, setSendingPush] = useState(false);
  const [pushFeedback, setPushFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!pushFeedback) return;
    const timer = window.setTimeout(() => setPushFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [pushFeedback]);

  const broadcastWebPush = async (payload: {
    title: string;
    body: string;
    url: string;
  }) => {
    const res = await fetch("/api/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      sent?: number;
      failed?: number;
      pruned?: number;
      total?: number;
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  };

  const handleSendPush = async (e: FormEvent) => {
    e.preventDefault();
    setPushFeedback(null);
    if (pushTitle.trim().length < 2 || pushBody.trim().length < 2) {
      setPushFeedback({
        type: "error",
        text: isKo
          ? "푸시 제목과 내용은 최소 2자 이상 입력해 주세요."
          : "Title and message must be at least 2 characters.",
      });
      return;
    }
    setSendingPush(true);
    try {
      const res = await broadcastWebPush({
        title: pushTitle.trim(),
        body: pushBody.trim(),
        url: pushUrl.trim() || "/races",
      });
      const msg = isKo
        ? `웹 푸시 발송 완료 (성공 ${res.sent ?? 0}/${res.total ?? 0}명)`
        : `Web Push sent (${res.sent ?? 0}/${res.total ?? 0} delivered).`;
      setPushFeedback({ type: "success", text: msg });
      onNotice(msg);
      setPushTitle("");
      setPushBody("");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : isKo
            ? "웹 푸시 발송에 실패했습니다."
            : "Failed to send web push.";
      setPushFeedback({ type: "error", text: msg });
    } finally {
      setSendingPush(false);
    }
  };

  useEffect(() => {
    if (!noticeFeedback) return;
    const timer = window.setTimeout(() => setNoticeFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [noticeFeedback]);

  const paidMembersCount = members.filter((m) => m.plan !== "free").length;
  const completedPayments = payments.filter((p) => p.status === "DONE");
  const totalRevenueKrw = completedPayments
    .filter((p) => (p.currency ?? "KRW").toUpperCase() === "KRW")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalRevenueUsdCents = completedPayments
    .filter((p) => (p.currency ?? "KRW").toUpperCase() === "USD")
    .reduce((sum, p) => sum + p.amount, 0);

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
      value:
        totalRevenueKrw === 0 && totalRevenueUsdCents > 0
          ? formatUsdCents(totalRevenueUsdCents)
          : formatKrw(totalRevenueKrw),
      sub:
        totalRevenueKrw > 0 && totalRevenueUsdCents > 0
          ? isKo
            ? `승인 ${completedPayments.length}건 · +${formatUsdCents(totalRevenueUsdCents)} USD`
            : `${completedPayments.length} Paid · +${formatUsdCents(totalRevenueUsdCents)} USD`
          : isKo
            ? `승인 ${completedPayments.length}건`
            : `${completedPayments.length} Paid Orders`,
    },
    {
      label: isKo ? "푸시 구독" : "Push Subscribers",
      value: totalPushSubscribers,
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
      const res = await adminCreateNoticePost(
        trimmedTitle,
        trimmedContent,
        authorName
      );
      if (res.error || !res.data) {
        const msg = res.error ?? "Failed to publish notice.";
        onNotice(msg);
        setNoticeFeedback({ type: "error", text: msg });
        return;
      }
      const nowIso = new Date().toISOString();
      const newPost: Post = {
        id: res.data.id,
        title: trimmedTitle,
        content: trimmedContent,
        category: "news",
        authorId,
        authorName,
        likeCount: 0,
        commentCount: 0,
        viewCount: 0,
        isPinned: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      onNoticeCreated(newPost);
      setNoticeTitle("");
      setNoticeContent("");
      let okMsg = isKo
        ? "고정 공지 게시글을 등록했습니다."
        : "Pinned notice published to community.";

      if (sendPushWithNotice) {
        try {
          const pushRes = await broadcastWebPush({
            title: trimmedTitle,
            body: trimmedContent.slice(0, 140),
            url: `${ROUTES.community}/${res.data.id}`,
          });
          okMsg += isKo
            ? ` (푸시 ${pushRes.sent ?? 0}/${pushRes.total ?? 0}명 발송)`
            : ` (Push: ${pushRes.sent ?? 0}/${pushRes.total ?? 0})`;
        } catch (pushErr) {
          okMsg += isKo
            ? ` (푸시 실패: ${pushErr instanceof Error ? pushErr.message : "오류"})`
            : ` (Push failed)`;
        }
        setSendPushWithNotice(false);
      }

      onNotice(okMsg);
      setNoticeFeedback({ type: "success", text: okMsg, postId: res.data.id });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : isKo
            ? "공지 등록 중 오류가 발생했습니다."
            : "Error publishing notice.";
      onNotice(msg);
      setNoticeFeedback({ type: "error", text: msg });
    } finally {
      setPostingNotice(false);
    }
  };

  return (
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
                {noticeFeedback.type === "success" && noticeFeedback.postId ? (
                  <Link
                    href={`${ROUTES.community}/${noticeFeedback.postId}`}
                    className="shrink-0 font-mono text-[11px] underline"
                  >
                    {isKo ? "게시글 보기 ↗" : "View Post ↗"}
                  </Link>
                ) : null}
              </div>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-f1-text-secondary">
                <input
                  type="checkbox"
                  checked={sendPushWithNotice}
                  onChange={(e) => setSendPushWithNotice(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#E10600]"
                />
                <span>
                  {isKo
                    ? `구독자(${totalPushSubscribers}명)에게 웹 푸시도 함께 발송`
                    : `Also send Web Push (${totalPushSubscribers} subscribers)`}
                </span>
              </label>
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

        {/* Web Push Broadcast Composer */}
        <Card variant="default" className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo ? "웹 푸시 알림 즉시 발송" : "Web Push Broadcast"}
            </h2>
            <span className="rounded bg-f1-bg-alt px-2 py-0.5 font-mono text-[10px] font-bold text-f1-red">
              {totalPushSubscribers} SUBS
            </span>
          </div>
          <p className="mt-1 text-xs text-f1-text-secondary">
            {isKo
              ? "레이스 30분 전 알림이나 긴급 소식을 웹 푸시 구독자에게 즉시 전송합니다."
              : "Send race-start reminders or paddock alerts directly to Web Push subscribers."}
          </p>
          <form onSubmit={(e) => void handleSendPush(e)} className="mt-4 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPushTitle(
                    isKo
                      ? "🏁 레이스 시작 30분 전!"
                      : "🏁 Lights Out in 30 Minutes!"
                  );
                  setPushBody(
                    isKo
                      ? "곧 그랑프리 결승이 시작됩니다. 승부 예측 마감과 라이브 채팅에 합류하세요!"
                      : "Grand Prix start is 30 minutes away. Join live chat and lock in your predictions!"
                  );
                  setPushUrl("/races");
                }}
                className="cursor-pointer rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
              >
                {isKo ? "프리셋: 레이스 30분 전" : "Preset: 30m to Lights Out"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPushTitle(
                    isKo
                      ? "🏆 승부 예측 채점 완료!"
                      : "🏆 Race Predictions Scored!"
                  );
                  setPushBody(
                    isKo
                      ? "방금 종료된 그랑프리 승부 예측 포인트가 반영되었습니다. 내 순위를 확인해 보세요."
                      : "Prediction points have been awarded. Check your new leaderboard rank!"
                  );
                  setPushUrl("/predictions");
                }}
                className="cursor-pointer rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-[10px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
              >
                {isKo ? "프리셋: 예측 채점 완료" : "Preset: Predictions Scored"}
              </button>
            </div>
            <input
              type="text"
              value={pushTitle}
              onChange={(e) => setPushTitle(e.target.value)}
              placeholder={isKo ? "푸시 제목..." : "Notification title..."}
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
            />
            <textarea
              rows={2}
              value={pushBody}
              onChange={(e) => setPushBody(e.target.value)}
              placeholder={isKo ? "알림 본문 내용..." : "Notification message..."}
              className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
            />
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                value={pushUrl}
                onChange={(e) => setPushUrl(e.target.value)}
                placeholder="/races"
                className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-mono text-xs text-f1-text focus:border-f1-red focus:outline-none"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={sendingPush}
                className="w-full uppercase sm:w-auto"
              >
                {sendingPush
                  ? isKo
                    ? "발송 중..."
                    : "Sending..."
                  : isKo
                    ? "🔔 푸시 발송"
                    : "🔔 Send Push"}
              </Button>
            </div>
            {pushFeedback ? (
              <p
                className={cn(
                  "rounded-md border px-3 py-2 text-xs font-semibold",
                  pushFeedback.type === "error"
                    ? "border-f1-red/40 bg-f1-red/10 text-f1-red"
                    : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                )}
              >
                {pushFeedback.text}
              </p>
            ) : null}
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
                  {ownerEmail ?? "Local Preview"}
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
              onClick={() => void onSyncApi()}
              className="w-full uppercase sm:w-auto"
            >
              {syncing ? t.detail.liveApiSyncing : t.admin.syncExternalApi}
            </Button>
          </div>
        </Card>
      </div>

      {/* Live FIA / F1 / Team / Driver / Sponsor News Wire with One-Click Notice Publishing */}
      <LiveF1NewsFeed
        existingPosts={posts}
        onPostPublished={onNoticeCreated}
        onNotice={onNotice}
        initialLimit={4}
      />

      {/* Recent Audit Logs Preview */}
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
            onClick={() => onSelectTab("logs")}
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
  );
}
