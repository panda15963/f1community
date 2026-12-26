import { NextResponse, type NextRequest } from "next/server";
import { isOwnerAdminEmail } from "@/config/admin";
import { hasSupabaseEnv } from "@/config/env";
import { writeAuditLog } from "@/lib/audit/writeAuditLog";
import { enforceRateLimit, enforceSameOrigin } from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_REASONS = new Set([
  "spam",
  "abuse",
  "harassment",
  "spoiler",
  "misinfo",
  "other",
] as const);

type ReportReason =
  | "spam"
  | "abuse"
  | "harassment"
  | "spoiler"
  | "misinfo"
  | "other";

export async function GET() {
  if (!hasSupabaseEnv()) {
    return NextResponse.json({ reports: [] });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isOwnerAdminEmail(user.email)) {
    return NextResponse.json(
      { error: "Forbidden: owner admin required." },
      { status: 403 }
    );
  }

  const { data, error } = await supabase
    .from("content_reports")
    .select(
      "id, reporter_id, reporter_email, target_type, target_id, target_preview, reason, details, status, created_at, resolved_at"
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    if (error.message.includes("content_reports")) {
      return NextResponse.json({ reports: [], tableMissing: true });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reports: data ?? [], tableMissing: false });
}

export async function POST(request: NextRequest) {
  const originError = enforceSameOrigin(request);
  if (originError) return originError;

  const rateLimited = enforceRateLimit(request, "content-report", 10, 600_000);
  if (rateLimited) return rateLimited;

  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Sign in required to report content." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const record = body as Record<string, unknown>;
  const targetType = record.targetType;
  const targetId =
    typeof record.targetId === "string" ? record.targetId.trim() : "";
  const targetPreview =
    typeof record.targetPreview === "string"
      ? record.targetPreview.trim().slice(0, 140)
      : "";
  const reason = record.reason;
  const details =
    typeof record.details === "string" ? record.details.trim().slice(0, 300) : "";

  if (targetType !== "post" && targetType !== "comment") {
    return NextResponse.json(
      { error: "targetType must be 'post' or 'comment'." },
      { status: 400 }
    );
  }
  if (!targetId) {
    return NextResponse.json(
      { error: "targetId is required." },
      { status: 400 }
    );
  }
  if (
    typeof reason !== "string" ||
    !ALLOWED_REASONS.has(reason as ReportReason)
  ) {
    return NextResponse.json({ error: "Invalid report reason." }, { status: 400 });
  }

  const { error } = await supabase.from("content_reports").insert({
    reporter_id: user.id,
    reporter_email: user.email ?? "",
    target_type: targetType,
    target_id: targetId,
    target_preview: targetPreview,
    reason: reason as ReportReason,
    details,
  });

  if (error) {
    return NextResponse.json(
      {
        error: error.message.includes("content_reports")
          ? "Reports table is not initialized yet. Run migration 20261226000001_content_reports.sql."
          : error.message,
      },
      { status: 500 }
    );
  }

  await writeAuditLog(supabase, {
    category: "moderation",
    level: "warn",
    action: "moderation.report_created",
    actorId: user.id,
    actorEmail: user.email,
    targetId,
    summary: `콘텐츠 신고 접수 (${targetType} · ${reason}): ${targetPreview || targetId}`,
    metadata: { targetType, reason },
  });

  return NextResponse.json({ reported: true });
}

export async function PATCH(request: NextRequest) {
  const originError = enforceSameOrigin(request);
  if (originError) return originError;

  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isOwnerAdminEmail(user.email)) {
    return NextResponse.json(
      { error: "Forbidden: owner admin required." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { id, status } = body as Record<string, unknown>;
  if (
    typeof id !== "string" ||
    !id.trim() ||
    (status !== "resolved" && status !== "dismissed")
  ) {
    return NextResponse.json(
      { error: "id and status ('resolved' | 'dismissed') are required." },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();
  const { error } = await supabase
    .from("content_reports")
    .update({ status, resolved_at: nowIso })
    .eq("id", id.trim());

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await writeAuditLog(supabase, {
    category: "moderation",
    level: "info",
    action: "moderation.report_updated",
    actorId: user.id,
    actorEmail: user.email,
    targetId: id.trim(),
    summary: `신고 처리 완료 (${status})`,
    metadata: { status },
  });

  return NextResponse.json({ id: id.trim(), status, resolved_at: nowIso });
}
