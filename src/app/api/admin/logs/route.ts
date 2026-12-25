import { NextResponse, type NextRequest } from "next/server";
import { isOwnerAdminEmail } from "@/config/admin";
import { hasSupabaseEnv } from "@/config/env";
import type { AuditLogRow } from "@/lib/audit/writeAuditLog";
import { enforceRateLimit } from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "admin-logs", 60, 60_000);
  if (rateLimited) return rateLimited;
  if (!hasSupabaseEnv()) {
    return NextResponse.json({ logs: [], tableMissing: false });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isOwnerAdminEmail(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("audit_logs")
    .select(
      "id, category, level, action, actor_id, actor_email, target_id, summary, metadata, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(150);

  if (error) {
    const missing =
      error.code === "42P01" || error.message.toLowerCase().includes("audit_logs");
    return NextResponse.json({
      logs: [],
      tableMissing: missing,
      error: error.message,
    });
  }

  const logs: AuditLogRow[] = (data ?? []).map((row) => ({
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

  return NextResponse.json(
    { logs, tableMissing: false },
    { headers: { "Cache-Control": "no-store, private" } }
  );
}
