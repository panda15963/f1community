import type { SupabaseClient } from "@supabase/supabase-js";
import { logger, type LogLevel } from "@/lib/logger";
import type { Database, Json } from "@/types/database";

export type AuditCategory =
  | "payment"
  | "member"
  | "moderation"
  | "f1_data"
  | "security";

export interface AuditLogRow {
  id: string;
  category: AuditCategory;
  level: LogLevel;
  action: string;
  actorId: string | null;
  actorEmail: string | null;
  targetId: string | null;
  summary: string;
  metadata: Json;
  createdAt: string;
}

export interface WriteAuditLogInput {
  category: AuditCategory;
  level?: LogLevel;
  action: string;
  actorId?: string | null;
  actorEmail?: string | null;
  targetId?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
}

/**
 * Emits a structured server/console log AND safely appends to public.audit_logs.
 * Never throws so auditing never breaks checkout or admin mutations.
 */
export async function writeAuditLog(
  supabase: SupabaseClient<Database> | null | undefined,
  entry: WriteAuditLogInput
): Promise<void> {
  const level: LogLevel = entry.level ?? "info";

  logger[level](`audit:${entry.category}`, entry.action, {
    actorEmail: entry.actorEmail ?? null,
    targetId: entry.targetId ?? null,
    summary: entry.summary,
    ...(entry.metadata ?? {}),
  });

  if (!supabase) return;

  try {
    await supabase.from("audit_logs").insert({
      category: entry.category,
      level,
      action: entry.action,
      actor_id: entry.actorId ?? null,
      actor_email: entry.actorEmail ?? null,
      target_id: entry.targetId ?? null,
      summary: entry.summary,
      metadata: (entry.metadata ?? {}) as Json,
    });
  } catch {
    // Ignore audit write errors (e.g. before migration is applied)
  }
}
