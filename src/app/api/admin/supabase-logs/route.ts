import { NextResponse, type NextRequest } from "next/server";
import { isOwnerAdminEmail } from "@/config/admin";
import { env, hasSupabaseEnv } from "@/config/env";
import { enforceRateLimit } from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SupabaseLogLevel = "error" | "warn" | "info";

export interface SupabaseInfraLog {
  id: string;
  timestamp: string;
  source: string;
  level: SupabaseLogLevel;
  message: string;
  statusCode?: number;
  metadata?: Record<string, unknown>;
}

export interface SupabaseAdvisorLint {
  id: string;
  advisorType: "security" | "performance";
  level: "ERROR" | "WARN" | "INFO";
  name: string;
  title: string;
  detail: string;
  remediation?: string;
  categories: string[];
}

function resolveProjectRef(): string {
  const explicit = process.env.SUPABASE_PROJECT_REF?.trim();
  if (explicit) return explicit;
  try {
    if (env.supabaseUrl) {
      const host = new URL(env.supabaseUrl).hostname;
      if (host.endsWith(".supabase.co")) {
        return host.replace(".supabase.co", "");
      }
    }
  } catch {
    // ignore invalid URL
  }
  return "";
}

function inferLogLevel(
  rawSeverity: unknown,
  message: string,
  statusCode?: number
): SupabaseLogLevel {
  const sev = String(rawSeverity ?? "").toLowerCase();
  if (
    sev.includes("err") ||
    sev.includes("fatal") ||
    sev.includes("panic") ||
    sev.includes("crit")
  ) {
    return "error";
  }
  if (sev.includes("warn")) {
    return "warn";
  }
  if (typeof statusCode === "number") {
    if (statusCode >= 500) return "error";
    if (statusCode >= 400) return "warn";
  }
  const lower = message.toLowerCase();
  if (
    /\b(fatal|panic|error|exception|failed|crash|oom)\b/.test(lower) ||
    lower.includes("500") ||
    lower.includes("502") ||
    lower.includes("503")
  ) {
    return "error";
  }
  if (
    /\b(warn|warning|denied|unauthorized|forbidden|timeout|slow|rate.?limit)\b/.test(
      lower
    )
  ) {
    return "warn";
  }
  return "info";
}

function normalizeSource(raw: unknown): string {
  const value = String(raw ?? "").toLowerCase();
  if (!value) return "api";
  if (value.includes("postgres") || value.includes("db")) return "postgres";
  if (value.includes("auth") || value.includes("gotrue")) return "auth";
  if (value.includes("realtime")) return "realtime";
  if (value.includes("storage")) return "storage";
  if (value.includes("function")) return "functions";
  if (value.includes("postgrest")) return "postgrest";
  if (value.includes("edge")) return "api";
  return value.replace(/_logs$/, "");
}

function normalizeTimestamp(raw: unknown): string {
  if (typeof raw === "number") {
    // ClickHouse / Logflare timestamps may be microseconds, milliseconds, or seconds
    const ms =
      raw > 1e14 ? Math.floor(raw / 1000) : raw > 1e11 ? raw : raw * 1000;
    return new Date(ms).toISOString();
  }
  if (typeof raw === "string" && raw.trim()) {
    const num = Number(raw);
    if (Number.isFinite(num) && raw.trim().length >= 10) {
      return normalizeTimestamp(num);
    }
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date().toISOString();
}

function extractStatusCode(row: Record<string, unknown>): number | undefined {
  const direct = row.status_code ?? row.status;
  if (typeof direct === "number") return direct;
  const attrs = row.log_attributes as Record<string, unknown> | undefined;
  const attrStatus =
    attrs?.status_code ?? attrs?.response_status_code ?? attrs?.status;
  if (typeof attrStatus === "number") return attrStatus;

  const meta = Array.isArray(row.metadata) ? row.metadata[0] : row.metadata;
  if (meta && typeof meta === "object") {
    const m = meta as Record<string, unknown>;
    const resp = Array.isArray(m.response) ? m.response[0] : m.response;
    if (resp && typeof resp === "object") {
      const code = (resp as Record<string, unknown>).status_code;
      if (typeof code === "number") return code;
    }
  }
  return undefined;
}

function normalizeLogRows(payload: unknown): SupabaseInfraLog[] {
  const rows = Array.isArray(payload)
    ? payload
    : payload &&
        typeof payload === "object" &&
        Array.isArray((payload as { result?: unknown[] }).result)
      ? (payload as { result: unknown[] }).result
      : [];

  return rows
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object"
    )
    .map((row, index) => {
      const message = String(
        row.event_message ??
          row.body ??
          row.message ??
          row.error_message ??
          "(no message)"
      ).trim();
      const statusCode = extractStatusCode(row);
      const source = normalizeSource(
        row.source_name ?? row.source ?? row.service_name ?? "api"
      );
      const level = inferLogLevel(
        row.severity_text ?? row.error_severity ?? row.level,
        message,
        statusCode
      );
      const timestamp = normalizeTimestamp(row.timestamp ?? row.created_at);
      const id = String(row.id ?? `${source}-${timestamp}-${index}`);

      return {
        id,
        timestamp,
        source,
        level,
        message,
        statusCode,
        metadata: row,
      };
    });
}

function normalizeAdvisorLints(
  payload: unknown,
  advisorType: "security" | "performance"
): SupabaseAdvisorLint[] {
  const rawList = Array.isArray(payload)
    ? payload
    : payload &&
        typeof payload === "object" &&
        Array.isArray((payload as { lints?: unknown[] }).lints)
      ? (payload as { lints: unknown[] }).lints
      : [];

  return rawList
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object"
    )
    .map((lint, index) => {
      const rawLevel = String(lint.level ?? "INFO").toUpperCase();
      const level: "ERROR" | "WARN" | "INFO" =
        rawLevel === "ERROR"
          ? "ERROR"
          : rawLevel === "WARN" || rawLevel === "WARNING"
            ? "WARN"
            : "INFO";
      const name = String(lint.name ?? `lint_${index}`);
      const title = String(lint.title ?? name);
      const detail = String(lint.detail ?? lint.description ?? "");
      const remediation =
        typeof lint.remediation === "string" && lint.remediation.trim()
          ? lint.remediation.trim()
          : undefined;
      const categories = Array.isArray(lint.categories)
        ? lint.categories.map((c) => String(c))
        : [advisorType.toUpperCase()];

      return {
        id: `${advisorType}-${name}-${String(lint.cache_key ?? index)}`,
        advisorType,
        level,
        name,
        title,
        detail,
        remediation,
        categories,
      };
    });
}

async function fetchManagementJson(
  url: string,
  token: string
): Promise<{ ok: boolean; status: number; data: unknown; error?: string }> {
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    const text = await res.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }

    if (!res.ok) {
      const errMsg =
        parsed &&
        typeof parsed === "object" &&
        "message" in parsed &&
        typeof (parsed as { message: unknown }).message === "string"
          ? (parsed as { message: string }).message
          : `HTTP ${res.status}`;
      return { ok: false, status: res.status, data: parsed, error: errMsg };
    }

    return { ok: true, status: res.status, data: parsed };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "admin-supabase-logs", 30, 60_000);
  if (rateLimited) return rateLimited;

  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      {
        configured: false,
        projectRef: "",
        logs: [],
        advisors: [],
        fetchedAt: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store, private" } }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isOwnerAdminEmail(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const accessToken = process.env.SUPABASE_ACCESS_TOKEN?.trim() ?? "";
  const projectRef = resolveProjectRef();

  if (!accessToken || !projectRef) {
    return NextResponse.json(
      {
        configured: false,
        projectRef,
        logs: [],
        advisors: [],
        fetchedAt: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store, private" } }
    );
  }

  const hoursParam = Number(request.nextUrl.searchParams.get("hours") ?? "6");
  const hours = Number.isFinite(hoursParam)
    ? Math.min(24, Math.max(1, Math.round(hoursParam)))
    : 6;

  const endIso = new Date().toISOString();
  const startIso = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

  const baseUrl = `https://api.supabase.com/v1/projects/${encodeURIComponent(projectRef)}`;

  const unifiedSql =
    "SELECT id, timestamp, event_message, source_name, severity_text, log_attributes FROM logs ORDER BY timestamp DESC LIMIT 120";
  const logsQueryParams = new URLSearchParams({
    iso_timestamp_start: startIso,
    iso_timestamp_end: endIso,
    sql: unifiedSql,
  });

  const [logsPrimary, securityRes, performanceRes] = await Promise.all([
    fetchManagementJson(
      `${baseUrl}/analytics/endpoints/logs?${logsQueryParams.toString()}`,
      accessToken
    ),
    fetchManagementJson(`${baseUrl}/advisors/security`, accessToken),
    fetchManagementJson(`${baseUrl}/advisors/performance`, accessToken),
  ]);

  let logsResult = logsPrimary;
  if (!logsResult.ok) {
    // Fallback without custom SQL (default API gateway logs) in case project uses a different log schema
    const fallbackParams = new URLSearchParams({
      iso_timestamp_start: startIso,
      iso_timestamp_end: endIso,
    });
    const fallbackRes = await fetchManagementJson(
      `${baseUrl}/analytics/endpoints/logs?${fallbackParams.toString()}`,
      accessToken
    );
    if (fallbackRes.ok) {
      logsResult = fallbackRes;
    }
  }

  const logs = logsResult.ok ? normalizeLogRows(logsResult.data) : [];
  const securityLints = securityRes.ok
    ? normalizeAdvisorLints(securityRes.data, "security")
    : [];
  const performanceLints = performanceRes.ok
    ? normalizeAdvisorLints(performanceRes.data, "performance")
    : [];

  const advisors = [...securityLints, ...performanceLints].sort((a, b) => {
    const rank = { ERROR: 0, WARN: 1, INFO: 2 };
    return rank[a.level] - rank[b.level];
  });

  const warnings: string[] = [];
  if (!logsResult.ok && logsResult.error) {
    warnings.push(`Logs API: ${logsResult.error}`);
  }
  if (!securityRes.ok && securityRes.error) {
    warnings.push(`Security Advisor: ${securityRes.error}`);
  }
  if (!performanceRes.ok && performanceRes.error) {
    warnings.push(`Performance Advisor: ${performanceRes.error}`);
  }

  return NextResponse.json(
    {
      configured: true,
      projectRef,
      hours,
      logs,
      advisors,
      warnings,
      fetchedAt: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store, private" } }
  );
}
