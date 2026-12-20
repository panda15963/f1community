import type { SupabaseClient } from "@supabase/supabase-js";
import { isOwnerAdminEmail } from "@/config/admin";
import { hasSupabaseEnv } from "@/config/env";
import type { MembershipPlanId } from "@/features/auth/types/auth";
import type { RaceStatus } from "@/features/race/types/race";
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
}

export const EMPTY_ADMIN_BUNDLE: AdminConsoleBundle = {
  stats: {
    totalUsers: 0,
    paidUsers: 0,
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
    };
  }

  const [
    profilesRes,
    postsCount,
    commentsRes,
    chatRes,
    predictionsRes,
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
    supabase.from("posts").select("*", { count: "exact", head: true }),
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
      .from("push_subscriptions")
      .select("*", { count: "exact", head: true }),
    supabase.from("races").select("*", { count: "exact", head: true }),
    supabase.from("drivers").select("*", { count: "exact", head: true }),
    supabase.from("teams").select("*", { count: "exact", head: true }),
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

  return {
    stats: {
      totalUsers: members.length,
      paidUsers: members.filter((m) => m.plan !== "free").length,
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
  const { supabase, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("posts")
    .update({ is_pinned: nextPinned })
    .eq("id", postId);
  return error ? { error: error.message } : {};
}

export async function adminDeletePost(postId: string): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase.from("posts").delete().eq("id", postId);
  return error ? { error: error.message } : {};
}

export async function adminCreateNoticePost(
  title: string,
  content: string,
  authorName: string
): Promise<ActionResult<{ id: string }>> {
  const cleanTitle = title.trim();
  const cleanContent = content.trim();
  if (cleanTitle.length < 2 || cleanContent.length < 2) {
    return { error: "Title and content are required." };
  }
  if (!hasSupabaseEnv()) return { data: { id: `notice-${Date.now()}` } };

  const { supabase, user, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || !user || authError) return { error: authError ?? "Forbidden" };

  const { data, error } = await supabase
    .from("posts")
    .insert({
      title: cleanTitle,
      content: cleanContent,
      category: "news",
      author_id: user.id,
      author_name: authorName || "Race Control",
      is_pinned: true,
    })
    .select("id")
    .single();

  if (error || !data) return { error: error?.message ?? "Failed to post notice." };
  return { data: { id: data.id } };
}

export async function adminDeleteComment(
  commentId: string
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase.from("comments").delete().eq("id", commentId);
  return error ? { error: error.message } : {};
}

export async function adminDeleteChatMessage(
  messageId: string
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("live_chat_messages")
    .delete()
    .eq("id", messageId);
  return error ? { error: error.message } : {};
}

export async function adminUpdateMemberPlan(
  userId: string,
  plan: MembershipPlanId
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("profiles")
    .update({ plan, plan_updated_at: new Date().toISOString() })
    .eq("id", userId);
  return error ? { error: error.message } : {};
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

  const { supabase, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || authError) return { error: authError ?? "Forbidden" };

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
  return { data: { scoredCount: targets.length, updated } };
}

export async function updateRaceStatus(
  raceId: string,
  status: RaceStatus
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("races")
    .update({ status })
    .eq("id", raceId);
  return error ? { error: error.message } : {};
}

export async function updateDriverPoints(
  driverId: string,
  points: number
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("drivers")
    .update({ points })
    .eq("id", driverId);
  return error ? { error: error.message } : {};
}

export async function updateTeamPoints(
  teamId: string,
  points: number
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) return {};
  const { supabase, error: authError } = await getAuthorizedAdminClient();
  if (!supabase || authError) return { error: authError ?? "Forbidden" };

  const { error } = await supabase
    .from("teams")
    .update({ points })
    .eq("id", teamId);
  return error ? { error: error.message } : {};
}
