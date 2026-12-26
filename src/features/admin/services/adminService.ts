import type { SupabaseClient } from "@supabase/supabase-js";
import { isOwnerAdminEmail } from "@/config/admin";
import { hasSupabaseEnv } from "@/config/env";
import type { MembershipPlanId } from "@/features/auth/types/auth";
import type { PaymentOrderRow } from "@/features/payments/constants/plans";
import type { RaceStatus } from "@/features/race/types/race";
import { writeAuditLog, type AuditLogRow } from "@/lib/audit/writeAuditLog";
import {
  SEED_DRIVERS,
  SEED_POSTS,
  SEED_RACES,
  SEED_TEAMS,
} from "@/lib/data/f1SeedData";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { ActionResult } from "@/types/common";
import type { Database } from "@/types/database";

export interface AdminDashboardStats {
  totalUsers: number;
  paidUsers: number;
  totalRevenueKrw: number;
  completedPayments: number;
  totalPosts: number;
  totalComments: number;
  totalChatMessages: number;
  totalPredictions: number;
  totalPushSubscribers: number;
  totalRaces: number;
  totalDrivers: number;
  totalTeams: number;
}

export interface AdminMemberRow {
  id: string;
  email: string;
  nickname: string;
  favoriteTeamId: string | null;
  role: "user" | "admin";
  plan: MembershipPlanId;
  billingCycle: "monthly" | "yearly";
  createdAt: string;
}

export interface AdminCommentRow {
  id: string;
  postId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface AdminChatRow {
  id: string;
  roomId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface AdminPredictionRow {
  id: string;
  raceId: string;
  userId: string;
  userNickname: string;
  poleDriverId: string;
  p1DriverId: string;
  p2DriverId: string;
  p3DriverId: string;
  fastestLapDriverId: string;
  pointsAwarded: number;
}

export interface OfficialRaceResult {
  poleDriverId: string;
  p1DriverId: string;
  p2DriverId: string;
  p3DriverId: string;
  fastestLapDriverId: string;
}

export interface AdminConsoleBundle {
  stats: AdminDashboardStats;
  members: AdminMemberRow[];
  comments: AdminCommentRow[];
  chatMessages: AdminChatRow[];
  predictions: AdminPredictionRow[];
  payments: PaymentOrderRow[];
  auditLogs: AuditLogRow[];
}

export const EMPTY_ADMIN_BUNDLE: AdminConsoleBundle = {
  stats: {
    totalUsers: 0,
    paidUsers: 0,
    totalRevenueKrw: 0,
    completedPayments: 0,
    totalPosts: 0,
    totalComments: 0,
    totalChatMessages: 0,
    totalPredictions: 0,
    totalPushSubscribers: 0,
    totalRaces: 0,
    totalDrivers: 0,
    totalTeams: 0,
  },
  members: [],
  comments: [],
  chatMessages: [],
  predictions: [],
  payments: [],
  auditLogs: [],
};

export function calculatePredictionPoints(
  prediction: Pick<
    AdminPredictionRow,
    | "poleDriverId"
    | "p1DriverId"
    | "p2DriverId"
    | "p3DriverId"
    | "fastestLapDriverId"
  >,
  result: OfficialRaceResult
): number {
  let pts = 0;
  if (prediction.poleDriverId === result.poleDriverId) pts += 10;
  if (prediction.p1DriverId === result.p1DriverId) pts += 25;
  if (prediction.p2DriverId === result.p2DriverId) pts += 18;
  if (prediction.p3DriverId === result.p3DriverId) pts += 15;
  if (prediction.fastestLapDriverId === result.fastestLapDriverId) pts += 10;
  return pts;
}

export async function getAdminConsoleBundle(
  client?: SupabaseClient<Database> | null
): Promise<AdminConsoleBundle> {
  const supabase = client ?? createSupabasePublicClient();
  if (!supabase) {
    return {
      stats: {
        totalUsers: 0,
        paidUsers: 0,
        totalRevenueKrw: 0,
        completedPayments: 0,
        totalPosts: SEED_POSTS.length,
        totalComments: 0,
        totalChatMessages: 0,
        totalPredictions: 0,
        totalPushSubscribers: 0,
        totalRaces: SEED_RACES.length,
        totalDrivers: SEED_DRIVERS.length,
        totalTeams: SEED_TEAMS.length,
      },
      members: [],
      comments: [],
      chatMessages: [],
      predictions: [],
      payments: [],
      auditLogs: [],
    };
  }

  const [
    profilesRes,
    postsCount,
    commentsRes,
    chatRes,
    predictionsRes,
    paymentsRes,
    auditLogsRes,
    pushCount,
    racesCount,
    driversCount,
    teamsCount,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, email, nickname, favorite_team_id, role, plan, plan_billing_cycle, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("posts").select("id", { count: "exact", head: true }),
    supabase
      .from("comments")
      .select("id, post_id, author_name, content, created_at")
      .order("created_at", { ascending: false })
      .limit(40),
    supabase
      .from("live_chat_messages")
      .select("id, room_id, author_name, content, created_at")
      .order("created_at", { ascending: false })
      .limit(40),
    supabase
      .from("race_predictions")
      .select(
        "id, race_id, user_id, user_nickname, pole_driver_id, p1_driver_id, p2_driver_id, p3_driver_id, fastest_lap_driver_id, points_awarded"
      )
      .order("points_awarded", { ascending: false })
      .limit(200),
    supabase
      .from("payment_orders")
      .select(
        "id, order_id, user_id, user_email, user_nickname, plan, billing_cycle, order_name, amount, currency, status, payment_key, method, receipt_url, cancel_reason, approved_at, canceled_at, expires_at, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("audit_logs")
      .select(
        "id, category, level, action, actor_id, actor_email, target_id, summary, metadata, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true }),
    supabase.from("races").select("id", { count: "exact", head: true }),
    supabase.from("drivers").select("id", { count: "exact", head: true }),
    supabase.from("teams").select("id", { count: "exact", head: true }),
  ]);

  const members: AdminMemberRow[] = (profilesRes.data ?? []).map((row) => ({
    id: row.id,
    email: row.email,
    nickname: row.nickname,
    favoriteTeamId: row.favorite_team_id,
    role: row.role,
    plan: row.plan ?? "free",
    billingCycle: row.plan_billing_cycle ?? "monthly",
    createdAt: row.created_at,
  }));

  const comments: AdminCommentRow[] = (commentsRes.data ?? []).map((row) => ({
    id: row.id,
    postId: row.post_id,
    authorName: row.author_name,
    content: row.content,
    createdAt: row.created_at,
  }));

  const chatMessages: AdminChatRow[] = (chatRes.data ?? []).map((row) => ({
    id: row.id,
    roomId: row.room_id,
    authorName: row.author_name,
    content: row.content,
    createdAt: row.created_at,
  }));

  const predictions: AdminPredictionRow[] = (predictionsRes.data ?? []).map(
    (row) => ({
      id: row.id,
      raceId: row.race_id,
      userId: row.user_id,
      userNickname: row.user_nickname,
      poleDriverId: row.pole_driver_id,
      p1DriverId: row.p1_driver_id,
      p2DriverId: row.p2_driver_id,
      p3DriverId: row.p3_driver_id,
      fastestLapDriverId: row.fastest_lap_driver_id,
      pointsAwarded: row.points_awarded,
    })
  );

  const payments: PaymentOrderRow[] = (paymentsRes.data ?? []).map((row) => ({
    id: row.id,
    orderId: row.order_id,
    userId: row.user_id,
    userEmail: row.user_email,
    userNickname: row.user_nickname,
    plan: row.plan,
    billingCycle: row.billing_cycle,
    orderName: row.order_name,
    amount: row.amount,
    currency: row.currency,
    status: row.status,
    paymentKey: row.payment_key,
    method: row.method,
    receiptUrl: row.receipt_url,
    cancelReason: row.cancel_reason,
    approvedAt: row.approved_at,
    canceledAt: row.canceled_at,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  }));

  const auditLogs: AuditLogRow[] = (auditLogsRes.data ?? []).map((row) => ({
    id: row.id,
    category: row.category,
    level: row.level,
    action: row.action,
    actorId: row.actor_id,
    actorEmail: row.actor_email,
    targetId: row.target_id,
    summary: row.summary,
    metadata: row.metadata,
    createdAt: row.created_at,
  }));

  const donePayments = payments.filter((p) => p.status === "DONE");
  const totalRevenueKrw = donePayments
    .filter((p) => (p.currency ?? "KRW").toUpperCase() === "KRW")
    .reduce((acc, p) => acc + p.amount, 0);

  return {
    stats: {
      totalUsers: members.length,
      paidUsers: members.filter((m) => m.plan !== "free").length,
      totalRevenueKrw,
      completedPayments: donePayments.length,
      totalPosts: postsCount.count ?? SEED_POSTS.length,
      totalComments: comments.length,
      totalChatMessages: chatMessages.length,
      totalPredictions: predictions.length,
      totalPushSubscribers: pushCount.count ?? 0,
      totalRaces: racesCount.count ?? SEED_RACES.length,
      totalDrivers: driversCount.count ?? SEED_DRIVERS.length,
      totalTeams: teamsCount.count ?? SEED_TEAMS.length,
    },
    members,
    comments,
    chatMessages,
    predictions,
    payments,
    auditLogs,
  };
}

async function getAuthorizedAdminClient() {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isOwnerAdminEmail(user.email)) {
    return {
      supabase: null,
      user: null,
      error: "Forbidden: owner admin account required.",
    };
  }
  return { supabase, user, error: null };
}

export async function togglePostPin(
  postId: string,
  nextPinned: boolean
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, user, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || !user || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("posts")
    .update({ is_pinned: nextPinned })
    .eq("id", postId);
  if (error) return { error: error.message };

  await writeAuditLog(supabase, {
    category: "moderation",
    action: nextPinned ? "post.pinned" : "post.unpinned",
    actorId: user.id,
    actorEmail: user.email,
    targetId: postId,
    summary: nextPinned ? `게시글 공지 고정 (${postId})` : `게시글 고정 해제 (${postId})`,
  });
  return {};
}

export async function adminDeletePost(postId: string): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, user, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || !user || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase.from("posts").delete().eq("id", postId);
  if (error) return { error: error.message };

  await writeAuditLog(supabase, {
    category: "moderation",
    level: "warn",
    action: "post.deleted",
    actorId: user.id,
    actorEmail: user.email,
    targetId: postId,
    summary: `관리자 게시글 삭제 (${postId})`,
  });
  return {};
}

export async function adminCreateNoticePost(
  title: string,
  content: string,
  authorName: string,
  options?: {
    isPinned?: boolean;
    imageUrl?: string | null;
  }
): Promise<ActionResult<{ id: string }>> {
  const cleanTitle = title.trim();
  const cleanContent = content.trim();
  const isPinned = options?.isPinned ?? true;
  const cleanImageUrl = options?.imageUrl?.trim() || null;
  if (cleanTitle.length < 2) {
    return { error: "공지 제목은 최소 2자 이상 입력해 주세요. (Title must be at least 2 characters.)" };
  }
  if (cleanContent.length < 5) {
    return { error: "공지 내용은 최소 5자 이상 입력해 주세요. (Content must be at least 5 characters.)" };
  }
  if (!hasSupabaseEnv()) return { data: { id: `notice-${Date.now()}` } };

  try {
    const { supabase, user, error: authError } = await getAuthorizedAdminClient();
    if (!supabase || !user || authError) {
      return { error: authError ?? "Forbidden" };
    }

    const { data, error } = await supabase
      .from("posts")
      .insert({
        title: cleanTitle,
        content: cleanContent,
        category: "news",
        author_id: user.id,
        author_name: authorName || "Race Control",
        is_pinned: isPinned,
        ...(cleanImageUrl ? { image_url: cleanImageUrl } : {}),
      })
      .select("id")
      .single();

    if (error || !data) {
      if (error?.message.includes("posts_content_check")) {
        return {
          error: "공지 내용은 최소 5자 이상 입력해 주세요.",
        };
      }
      if (error?.message.includes("posts_title_check")) {
        return {
          error: "공지 제목은 최소 2자 이상 입력해 주세요.",
        };
      }
      if (error?.message.includes("is_pinned")) {
        return {
          error:
            "posts 테이블에 is_pinned 컬럼이 없습니다. Supabase SQL Editor에서 20261214000002_extended_features.sql을 실행해 주세요.",
        };
      }
      return { error: error?.message ?? "공지 등록에 실패했습니다." };
    }

    await writeAuditLog(supabase, {
      category: "moderation",
      action: "post.notice_created",
      actorId: user.id,
      actorEmail: user.email,
      targetId: data.id,
      summary: `${isPinned ? "고정 공지 등록" : "뉴스 공지 발행"}: ${cleanTitle}`,
    });
    return { data: { id: data.id } };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "공지 등록 중 오류가 발생했습니다.",
    };
  }
}

export async function adminDeleteComment(
  commentId: string
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, user, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || !user || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase.from("comments").delete().eq("id", commentId);
  if (error) return { error: error.message };

  await writeAuditLog(supabase, {
    category: "moderation",
    level: "warn",
    action: "comment.deleted",
    actorId: user.id,
    actorEmail: user.email,
    targetId: commentId,
    summary: `관리자 댓글 삭제 (${commentId})`,
  });
  return {};
}

export async function adminDeleteChatMessage(
  messageId: string
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, user, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || !user || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("live_chat_messages")
    .delete()
    .eq("id", messageId);
  if (error) return { error: error.message };

  await writeAuditLog(supabase, {
    category: "moderation",
    level: "warn",
    action: "chat.deleted",
    actorId: user.id,
    actorEmail: user.email,
    targetId: messageId,
    summary: `관리자 라이브 채팅 메시지 삭제 (${messageId})`,
  });
  return {};
}

export async function adminUpdateMemberPlan(
  userId: string,
  plan: MembershipPlanId
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, user, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || !user || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("profiles")
    .update({ plan, plan_updated_at: new Date().toISOString() })
    .eq("id", userId);
  if (error) return { error: error.message };

  await writeAuditLog(supabase, {
    category: "member",
    action: "member.plan_updated",
    actorId: user.id,
    actorEmail: user.email,
    targetId: userId,
    summary: `회원 등급 변경 → ${plan.toUpperCase()} (${userId.slice(0, 8)})`,
    metadata: { plan },
  });
  return {};
}

export async function adminScoreRacePredictions(
  raceId: string,
  predictions: AdminPredictionRow[],
  result: OfficialRaceResult
): Promise<ActionResult<{ scoredCount: number; updated: Record<string, number> }>> {
  const targets = predictions.filter((p) => p.raceId === raceId);
  const updated: Record<string, number> = {};
  for (const item of targets) {
    updated[item.id] = calculatePredictionPoints(item, result);
  }
  if (!hasSupabaseEnv()) {
    return { data: { scoredCount: targets.length, updated } };
  }

  const { supabase, user, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || !user || authError) return { error: authError ?? "Forbidden" };

  const results = await Promise.all(
    targets.map((item) =>
      supabase
        .from("race_predictions")
        .update({ points_awarded: updated[item.id] })
        .eq("id", item.id)
    )
  );

  const firstErr = results.find((r) => r.error)?.error;
  if (firstErr) return { error: firstErr.message };

  await writeAuditLog(supabase, {
    category: "f1_data",
    action: "prediction.scored",
    actorId: user.id,
    actorEmail: user.email,
    targetId: raceId,
    summary: `승부 예측 일괄 채점 완료 (${raceId}, ${targets.length}건)`,
    metadata: { scoredCount: targets.length, result },
  });
  return { data: { scoredCount: targets.length, updated } };
}

export async function updateRaceStatus(
  raceId: string,
  status: RaceStatus
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, user, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || !user || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("races")
    .update({ status })
    .eq("id", raceId);
  if (error) return { error: error.message };

  await writeAuditLog(supabase, {
    category: "f1_data",
    action: "race.status_updated",
    actorId: user.id,
    actorEmail: user.email,
    targetId: raceId,
    summary: `그랑프리 상태 변경: ${raceId} → ${status}`,
    metadata: { status },
  });
  return {};
}

export async function updateDriverPoints(
  driverId: string,
  points: number
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, user, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || !user || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("drivers")
    .update({ points })
    .eq("id", driverId);
  if (error) return { error: error.message };

  await writeAuditLog(supabase, {
    category: "f1_data",
    action: "driver.points_updated",
    actorId: user.id,
    actorEmail: user.email,
    targetId: driverId,
    summary: `드라이버 포인트 수정: ${driverId} → ${points} PTS`,
    metadata: { points },
  });
  return {};
}

export async function updateTeamPoints(
  teamId: string,
  points: number
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, user, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || !user || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("teams")
    .update({ points })
    .eq("id", teamId);
  if (error) return { error: error.message };

  await writeAuditLog(supabase, {
    category: "f1_data",
    action: "team.points_updated",
    actorId: user.id,
    actorEmail: user.email,
    targetId: teamId,
    summary: `컨스트럭터 팀 포인트 수정: ${teamId} → ${points} PTS`,
    metadata: { points },
  });
  return {};
}
