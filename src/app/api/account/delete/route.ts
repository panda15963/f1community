import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { isOwnerAdminEmail } from "@/config/admin";
import { env, hasSupabaseEnv } from "@/config/env";
import { writeAuditLog } from "@/lib/audit/writeAuditLog";
import { enforceRateLimit, enforceSameOrigin } from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export async function POST(request: NextRequest) {
  const originError = enforceSameOrigin(request);
  if (originError) return originError;

  const rateLimited = enforceRateLimit(request, "account-delete", 5, 3_600_000);
  if (rateLimited) return rateLimited;

  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceRoleKey) {
    return NextResponse.json(
      {
        error:
          "Server account deletion key (SUPABASE_SERVICE_ROLE_KEY) is not configured.",
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isOwnerAdminEmail(user.email)) {
    return NextResponse.json(
      {
        error:
          "Owner administrator account cannot be self-deleted from the profile screen.",
      },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const confirmText =
    typeof (body as Record<string, unknown>)?.confirmText === "string"
      ? String((body as Record<string, unknown>).confirmText)
          .trim()
          .toUpperCase()
      : "";

  if (confirmText !== "DELETE" && confirmText !== "탈퇴") {
    return NextResponse.json(
      { error: 'Please type "DELETE" or "탈퇴" to confirm account deletion.' },
      { status: 400 }
    );
  }

  const adminClient = createClient<Database>(env.supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Record audit trail before deleting the auth user
  await writeAuditLog(adminClient, {
    category: "member",
    level: "warn",
    action: "account.deleted",
    actorId: user.id,
    actorEmail: user.email,
    targetId: user.id,
    summary: `회원 직접 탈퇴 완료 (${user.email ?? user.id})`,
    metadata: { selfService: true },
  });

  // Clean up user-owned records that may not have ON DELETE CASCADE
  await Promise.allSettled([
    adminClient.from("push_subscriptions").delete().eq("user_id", user.id),
    adminClient.from("post_bookmarks").delete().eq("user_id", user.id),
    adminClient.from("notifications").delete().eq("user_id", user.id),
    adminClient.from("dotd_votes").delete().eq("user_id", user.id),
    adminClient.from("race_predictions").delete().eq("user_id", user.id),
    adminClient.from("live_chat_messages").delete().eq("author_id", user.id),
    adminClient.from("comments").delete().eq("author_id", user.id),
    adminClient.from("posts").delete().eq("author_id", user.id),
    adminClient.from("profiles").delete().eq("id", user.id),
  ]);

  const { error: deleteAuthError } = await adminClient.auth.admin.deleteUser(
    user.id
  );

  if (deleteAuthError) {
    return NextResponse.json(
      { error: deleteAuthError.message || "Failed to delete user account." },
      { status: 500 }
    );
  }

  // Clear local session cookies
  await supabase.auth.signOut().catch(() => {});

  return NextResponse.json({ deleted: true });
}
