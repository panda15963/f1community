"use client";

import { useCallback, useMemo, useState } from "react";
import type {
  SupabaseAdvisorLint,
  SupabaseInfraLog,
  SupabaseLogLevel,
} from "@/app/api/admin/supabase-logs/route";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import type { AuditCategory, AuditLogRow } from "@/lib/audit/writeAuditLog";
import type { LogLevel } from "@/lib/logger";
import { cn } from "@/lib/utils/cn";
import { exportTextFile } from "@/lib/utils/nativeFileExport";
import { useI18n } from "@/stores/localeStore";

interface AdminAuditLogsTabProps {
  logs: AuditLogRow[];
  onRefresh: () => Promise<void>;
  refreshing: boolean;
  tableMissing?: boolean;
}

type LogSubTab = "audit" | "supabase-logs" | "advisors";

interface SupabaseLogsResponse {
  configured: boolean;
  projectRef: string;
  hours?: number;
  logs: SupabaseInfraLog[];
  advisors: SupabaseAdvisorLint[];
  warnings?: string[];
  fetchedAt?: string;
}

function formatLogTimestamp(iso: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toISOString().slice(0, 10)} ${date.toTimeString().slice(0, 8)}`;
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function AdminAuditLogsTab({
  logs,
  onRefresh,
  refreshing,
  tableMissing = false,
}: AdminAuditLogsTabProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [subTab, setSubTab] = useState<LogSubTab>("audit");

  // App Audit Logs state
  const [categoryFilter, setCategoryFilter] = useState<"all" | AuditCategory>(
    "all"
  );
  const [levelFilter, setLevelFilter] = useState<"all" | LogLevel>("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Supabase Management API state
  const [sbHours, setSbHours] = useState<1 | 6 | 24>(6);
  const [sbOnlyIssues, setSbOnlyIssues] = useState(true);
  const [sbSourceFilter, setSbSourceFilter] = useState<string>("all");
  const [sbQuery, setSbQuery] = useState("");
  const [sbExpandedId, setSbExpandedId] = useState<string | null>(null);
  const [advisorFilter, setAdvisorFilter] = useState<
    "all" | "security" | "performance"
  >("all");
  const [sbLoading, setSbLoading] = useState(false);
  const [sbLoaded, setSbLoaded] = useState(false);
  const [sbError, setSbError] = useState<string | null>(null);
  const [sbData, setSbData] = useState<SupabaseLogsResponse | null>(null);

  const fetchSupabaseDiagnostics = useCallback(
    async (hours: 1 | 6 | 24) => {
      setSbLoading(true);
      setSbError(null);
      try {
        const res = await fetch(`/api/admin/supabase-logs?hours=${hours}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json = (await res.json()) as SupabaseLogsResponse;
        setSbData(json);
        setSbLoaded(true);
      } catch (err) {
        setSbError(
          err instanceof Error
            ? err.message
            : isKo
              ? "Supabase 로그를 불러오지 못했습니다."
              : "Failed to fetch Supabase logs."
        );
      } finally {
        setSbLoading(false);
      }
    },
    [isKo]
  );

  const handleSelectSubTab = (nextTab: LogSubTab) => {
    setSubTab(nextTab);
    if (
      (nextTab === "supabase-logs" || nextTab === "advisors") &&
      !sbLoaded &&
      !sbLoading
    ) {
      void fetchSupabaseDiagnostics(sbHours);
    }
  };

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (levelFilter !== "all" && item.level !== levelFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.summary.toLowerCase().includes(q) ||
        item.action.toLowerCase().includes(q) ||
        (item.actorEmail?.toLowerCase().includes(q) ?? false) ||
        (item.targetId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [logs, categoryFilter, levelFilter, query]);

  const sbAvailableSources = useMemo(() => {
    const set = new Set<string>();
    for (const row of sbData?.logs ?? []) {
      set.add(row.source);
    }
    return ["all", ...Array.from(set).sort()];
  }, [sbData]);

  const filteredSbLogs = useMemo(() => {
    const q = sbQuery.trim().toLowerCase();
    return (sbData?.logs ?? []).filter((item) => {
      if (sbOnlyIssues && item.level === "info") return false;
      if (sbSourceFilter !== "all" && item.source !== sbSourceFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.message.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        String(item.statusCode ?? "").includes(q)
      );
    });
  }, [sbData, sbOnlyIssues, sbSourceFilter, sbQuery]);

  const filteredAdvisors = useMemo(() => {
    return (sbData?.advisors ?? []).filter((lint) => {
      if (advisorFilter !== "all" && lint.advisorType !== advisorFilter) {
        return false;
      }
      return true;
    });
  }, [sbData, advisorFilter]);

  const sbIssueCount = useMemo(
    () => (sbData?.logs ?? []).filter((l) => l.level !== "info").length,
    [sbData]
  );

  const advisorErrorCount = useMemo(
    () => (sbData?.advisors ?? []).filter((a) => a.level === "ERROR").length,
    [sbData]
  );

  const advisorWarnCount = useMemo(
    () => (sbData?.advisors ?? []).filter((a) => a.level === "WARN").length,
    [sbData]
  );

  const handleExportAuditCsv = () => {
    const headers = [
      "timestamp",
      "level",
      "category",
      "action",
      "actor_email",
      "target_id",
      "summary",
      "metadata",
    ];
    const rows = filteredLogs.map((item) =>
      [
        item.createdAt,
        item.level,
        item.category,
        item.action,
        item.actorEmail ?? "system",
        item.targetId ?? "",
        item.summary,
        JSON.stringify(item.metadata ?? {}),
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    const csv = `\uFEFF${headers.join(",")}\n${rows.join("\n")}`;
    void exportTextFile({
      filename: `f1community-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`,
      content: csv,
      mimeType: "text/csv;charset=utf-8;",
      shareTitle: isKo ? "F1 Community 감사 로그" : "F1 Community Audit Logs",
    });
  };

  const handleExportSupabaseCsv = () => {
    const headers = ["timestamp", "level", "source", "status_code", "message"];
    const rows = filteredSbLogs.map((item) =>
      [
        item.timestamp,
        item.level,
        item.source,
        item.statusCode ? String(item.statusCode) : "",
        item.message,
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    const csv = `\uFEFF${headers.join(",")}\n${rows.join("\n")}`;
    void exportTextFile({
      filename: `f1community-supabase-logs-${new Date().toISOString().slice(0, 10)}.csv`,
      content: csv,
      mimeType: "text/csv;charset=utf-8;",
      shareTitle: isKo ? "Supabase 에러/경고 로그" : "Supabase Error & Warning Logs",
    });
  };

  const categories: Array<{ id: "all" | AuditCategory; label: string }> = [
    { id: "all", label: isKo ? "전체" : "ALL" },
    { id: "payment", label: isKo ? "결제" : "PAYMENT" },
    { id: "member", label: isKo ? "회원" : "MEMBER" },
    { id: "moderation", label: isKo ? "모더레이션" : "MODERATION" },
    { id: "f1_data", label: isKo ? "F1 데이터" : "F1 DATA" },
    { id: "security", label: isKo ? "보안" : "SECURITY" },
  ];

  const levelBadgeClass = (level: LogLevel | SupabaseLogLevel | "ERROR" | "WARN" | "INFO") => {
    const norm = String(level).toLowerCase();
    if (norm === "error") {
      return "border-f1-red/50 bg-f1-red/12 text-f1-red";
    }
    if (norm === "warn") {
      return "border-amber-500/50 bg-amber-500/12 text-amber-700 dark:text-amber-300";
    }
    return "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  };

  const renderSupabaseSetupNotice = () => (
    <div className="m-4 rounded-xl border border-f1-border bg-f1-bg-alt p-5 text-xs leading-relaxed">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded border border-f1-red/40 bg-f1-red/10 px-2 py-0.5 font-mono text-[10px] font-bold text-f1-red uppercase">
          SETUP REQUIRED
        </span>
        <h3 className="font-display text-sm font-black text-f1-text">
          {isKo
            ? "Supabase Management API 토큰 연결이 필요합니다"
            : "Connect Supabase Management API Token"}
        </h3>
      </div>

      <p className="mt-2.5 text-f1-text-secondary">
        {isKo
          ? "Supabase 대시보드의 Postgres/Auth/API 에러·경고 로그와 Security/Performance Advisor 경고를 관리자 페이지에서 바로 보려면 서버 전용 Access Token 1개만 환경변수에 추가하면 됩니다."
          : "To stream Supabase Postgres/Auth/API warnings and Advisor lints directly inside Race Control, add a server-only Supabase Personal Access Token to your environment variables."}
      </p>

      <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-f1-text-secondary">
        <li>
          {isKo ? "Supabase 계정 토큰 페이지에서 새 토큰 발급: " : "Create a token at "}
          <a
            href="https://supabase.com/dashboard/account/tokens"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono font-semibold text-f1-red hover:underline"
          >
            supabase.com/dashboard/account/tokens ↗
          </a>
        </li>
        <li>
          {isKo
            ? "로컬 .env.local 및 Vercel Environment Variables에 아래 키 추가 (절대 NEXT_PUBLIC_ 접두사 사용 금지):"
            : "Add to .env.local and Vercel Environment Variables (never prefix with NEXT_PUBLIC_):"}
        </li>
      </ol>

      <pre className="mt-2.5 overflow-x-auto rounded-md border border-f1-border bg-f1-surface p-3 font-mono text-[11px] text-f1-text">
        {`SUPABASE_ACCESS_TOKEN=sbp_xxxxxxxxxxxxxxxxxxxxxxxx\nSUPABASE_PROJECT_REF=${sbData?.projectRef || "ncrelwrotepjrkzzdois"}`}
      </pre>

      <p className="mt-2.5 font-mono text-[11px] text-f1-text-muted">
        {isKo
          ? "저장 후 서버를 재시작(또는 Vercel 재배포)하고 위 '새로고침' 버튼을 눌러주세요."
          : "Restart the server (or redeploy on Vercel), then click Refresh above."}
      </p>
    </div>
  );

  return (
    <Card variant="default" className="overflow-hidden p-0">
      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border bg-f1-bg-alt/60 px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSelectSubTab("audit")}
            className={cn(
              "cursor-pointer rounded-md px-3 py-1.5 font-display text-xs font-bold transition-colors",
              subTab === "audit"
                ? "bg-f1-red text-white"
                : "border border-f1-border bg-f1-surface text-f1-text-secondary hover:text-f1-text"
            )}
          >
            {isKo ? "앱 감사 로그" : "App Audit Logs"}{" "}
            <span className="font-mono text-[10px] opacity-80">({logs.length})</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectSubTab("supabase-logs")}
            className={cn(
              "cursor-pointer rounded-md px-3 py-1.5 font-display text-xs font-bold transition-colors",
              subTab === "supabase-logs"
                ? "bg-f1-red text-white"
                : "border border-f1-border bg-f1-surface text-f1-text-secondary hover:text-f1-text"
            )}
          >
            {isKo ? "Supabase 에러/경고" : "Supabase Logs"}
            {sbLoaded && sbData?.configured ? (
              <span className="ml-1 font-mono text-[10px] opacity-85">
                ({sbIssueCount})
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => handleSelectSubTab("advisors")}
            className={cn(
              "cursor-pointer rounded-md px-3 py-1.5 font-display text-xs font-bold transition-colors",
              subTab === "advisors"
                ? "bg-f1-red text-white"
                : "border border-f1-border bg-f1-surface text-f1-text-secondary hover:text-f1-text"
            )}
          >
            {isKo ? "Advisor 경고" : "Advisors"}
            {sbLoaded && sbData?.configured ? (
              <span className="ml-1 font-mono text-[10px] opacity-85">
                ({sbData.advisors.length})
              </span>
            ) : null}
          </button>
        </div>

        {sbData?.fetchedAt && subTab !== "audit" ? (
          <span className="font-mono text-[10px] text-f1-text-muted tabular-nums">
            {isKo ? "최근 조회: " : "Fetched: "}
            {formatLogTimestamp(sbData.fetchedAt)}
          </span>
        ) : null}
      </div>

      {/* SUB-TAB 1: APP AUDIT LOGS */}
      {subTab === "audit" ? (
        <>
          <div className="space-y-3 border-b border-f1-border p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                  {isKo ? "관리자 · 결제 · 보안 감사 로그" : "Audit & Security Logs"}
                </h2>
                <span className="font-mono text-xs text-f1-text-muted">
                  ({filteredLogs.length})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={refreshing}
                  onClick={() => void onRefresh()}
                  className="uppercase"
                >
                  {refreshing
                    ? isKo
                      ? "불러오는 중..."
                      : "Refreshing..."
                    : isKo
                      ? "새로고침"
                      : "Refresh"}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={filteredLogs.length === 0}
                  onClick={handleExportAuditCsv}
                  className="uppercase"
                >
                  {isKo ? "CSV 내보내기" : "Export CSV"}
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={cn(
                      "cursor-pointer rounded px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors",
                      categoryFilter === cat.id
                        ? "bg-f1-red text-white"
                        : "border border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isKo
                      ? "내용, 액션, 이메일, 대상 ID 검색..."
                      : "Search summary, action, actor..."
                  }
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-56"
                />
                <select
                  aria-label={isKo ? "로그 레벨 필터" : "Log level filter"}
                  value={levelFilter}
                  onChange={(e) =>
                    setLevelFilter(e.target.value as "all" | LogLevel)
                  }
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-xs text-f1-text uppercase sm:w-auto"
                >
                  <option value="all">ALL LEVELS</option>
                  <option value="info">INFO</option>
                  <option value="warn">WARN</option>
                  <option value="error">ERROR</option>
                </select>
              </div>
            </div>
          </div>

          {tableMissing ? (
            <div className="m-4 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
              {isKo
                ? "Supabase에 audit_logs 테이블이 아직 생성되지 않았습니다. supabase/migrations/20261220000003_audit_logs.sql을 SQL Editor에서 실행한 뒤 새로고침을 눌러주세요."
                : "The audit_logs table has not been created in Supabase yet. Run supabase/migrations/20261220000003_audit_logs.sql in Supabase SQL Editor and click Refresh."}
            </div>
          ) : null}

          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-f1-text-muted">
              {isKo
                ? "표시할 감사 로그가 없습니다. 결제·회원 등급 변경·게시글/채팅 관리·예측 채점 작업 시 자동으로 이곳에 기록됩니다."
                : "No audit logs found yet. Payment, member, moderation, and F1 data actions are recorded here automatically."}
            </div>
          ) : (
            <div className="max-h-[580px] divide-y divide-f1-border overflow-y-auto">
              {filteredLogs.map((item) => {
                const hasMeta =
                  item.metadata &&
                  typeof item.metadata === "object" &&
                  !Array.isArray(item.metadata) &&
                  Object.keys(item.metadata).length > 0;
                const isExpanded = expandedId === item.id;

                return (
                  <div key={item.id} className="p-4 text-xs">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "rounded border px-1.5 py-0.5 font-mono text-[9px] font-black uppercase",
                              levelBadgeClass(item.level)
                            )}
                          >
                            {item.level}
                          </span>
                          <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-secondary uppercase">
                            {item.category}
                          </span>
                          <span className="font-mono text-[10px] font-semibold text-f1-red">
                            {item.action}
                          </span>
                        </div>
                        <p className="break-words font-display text-sm font-bold text-f1-text">
                          {item.summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-f1-text-muted">
                          <span>{item.actorEmail ?? "system"}</span>
                          {item.targetId ? (
                            <>
                              <span>·</span>
                              <span className="break-all">
                                target: {item.targetId}
                              </span>
                            </>
                          ) : null}
                          {hasMeta ? (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : item.id)
                              }
                              className="cursor-pointer font-mono text-[10px] font-bold text-f1-red hover:underline"
                            >
                              {isExpanded
                                ? isKo
                                  ? "상세 접기 ▲"
                                  : "Hide JSON ▲"
                                : isKo
                                  ? "상세 보기 ▼"
                                  : "Details ▼"}
                            </button>
                          ) : null}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-f1-text-muted tabular-nums">
                        {formatLogTimestamp(item.createdAt)}
                      </span>
                    </div>

                    {hasMeta && isExpanded ? (
                      <pre className="mt-2.5 overflow-x-auto rounded-md border border-f1-border bg-f1-bg-alt p-2.5 font-mono text-[11px] text-f1-text-secondary">
                        {JSON.stringify(item.metadata, null, 2)}
                      </pre>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : null}

      {/* SUB-TAB 2: SUPABASE INFRA LOGS */}
      {subTab === "supabase-logs" ? (
        <>
          <div className="space-y-3 border-b border-f1-border p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                  {isKo
                    ? "Supabase 인프라 에러 · 경고 로그"
                    : "Supabase Infrastructure Logs"}
                </h2>
                <span className="font-mono text-xs text-f1-text-muted">
                  ({filteredSbLogs.length})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center rounded-md border border-f1-border bg-f1-bg-alt p-0.5 font-mono text-[11px]">
                  {([1, 6, 24] as const).map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => {
                        setSbHours(h);
                        void fetchSupabaseDiagnostics(h);
                      }}
                      className={cn(
                        "cursor-pointer rounded px-2 py-1 font-bold transition-colors",
                        sbHours === h
                          ? "bg-f1-red text-white"
                          : "text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      {h}H
                    </button>
                  ))}
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={sbLoading}
                  onClick={() => void fetchSupabaseDiagnostics(sbHours)}
                  className="uppercase"
                >
                  {sbLoading
                    ? isKo
                      ? "조회 중..."
                      : "Loading..."
                    : isKo
                      ? "새로고침"
                      : "Refresh"}
                </Button>

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={filteredSbLogs.length === 0}
                  onClick={handleExportSupabaseCsv}
                  className="uppercase"
                >
                  {isKo ? "CSV 내보내기" : "Export CSV"}
                </Button>
              </div>
            </div>

            {sbData?.configured ? (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSbOnlyIssues((prev) => !prev)}
                    className={cn(
                      "cursor-pointer rounded px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors",
                      sbOnlyIssues
                        ? "bg-f1-red text-white"
                        : "border border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                    )}
                  >
                    {sbOnlyIssues
                      ? isKo
                        ? "경고·에러만 보기"
                        : "WARN & ERROR ONLY"
                      : isKo
                        ? "전체 로그 보기"
                        : "ALL SEVERITIES"}
                  </button>

                  {sbAvailableSources.map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setSbSourceFilter(src)}
                      className={cn(
                        "cursor-pointer rounded px-2 py-1 font-mono text-[10px] font-bold uppercase transition-colors",
                        sbSourceFilter === src
                          ? "border border-f1-red bg-f1-red/12 text-f1-red"
                          : "border border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      {src}
                    </button>
                  ))}
                </div>

                <input
                  type="search"
                  value={sbQuery}
                  onChange={(e) => setSbQuery(e.target.value)}
                  placeholder={
                    isKo
                      ? "메시지, 상태 코드, 서비스 검색..."
                      : "Search message, status, source..."
                  }
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:w-60"
                />
              </div>
            ) : null}
          </div>

          {sbError ? (
            <div className="m-4 rounded-md border border-f1-red/40 bg-f1-red/10 px-4 py-3 text-xs text-f1-red">
              {sbError}
            </div>
          ) : null}

          {sbData?.warnings && sbData.warnings.length > 0 ? (
            <div className="mx-4 mt-4 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 font-mono text-[11px] text-amber-700 dark:text-amber-300">
              {sbData.warnings.join(" · ")}
            </div>
          ) : null}

          {sbLoading && !sbData ? (
            <div className="p-8 text-center font-mono text-xs text-f1-text-muted">
              {isKo
                ? "Supabase Management API에서 로그를 불러오는 중..."
                : "Fetching logs from Supabase Management API..."}
            </div>
          ) : sbData && !sbData.configured ? (
            renderSupabaseSetupNotice()
          ) : filteredSbLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-f1-text-muted">
              {sbOnlyIssues
                ? isKo
                  ? `최근 ${sbHours}시간 동안 감지된 Supabase 경고/에러 로그가 없습니다. (전체 로그를 보려면 '경고·에러만 보기'를 해제하세요.)`
                  : `No Supabase warnings or errors detected in the last ${sbHours}h.`
                : isKo
                  ? `최근 ${sbHours}시간 동안 조회된 Supabase 로그가 없습니다.`
                  : `No Supabase logs returned for the last ${sbHours}h.`}
            </div>
          ) : (
            <div className="max-h-[580px] divide-y divide-f1-border overflow-y-auto">
              {filteredSbLogs.map((item) => {
                const isExpanded = sbExpandedId === item.id;
                return (
                  <div key={item.id} className="p-4 text-xs">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "rounded border px-1.5 py-0.5 font-mono text-[9px] font-black uppercase",
                              levelBadgeClass(item.level)
                            )}
                          >
                            {item.level}
                          </span>
                          <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-secondary uppercase">
                            {item.source}
                          </span>
                          {item.statusCode ? (
                            <span className="font-mono text-[10px] font-bold text-f1-red">
                              HTTP {item.statusCode}
                            </span>
                          ) : null}
                        </div>
                        <p className="break-words font-mono text-xs leading-relaxed text-f1-text">
                          {item.message}
                        </p>
                        {item.metadata ? (
                          <button
                            type="button"
                            onClick={() =>
                              setSbExpandedId(isExpanded ? null : item.id)
                            }
                            className="cursor-pointer font-mono text-[10px] font-bold text-f1-red hover:underline"
                          >
                            {isExpanded
                              ? isKo
                                ? "원본 JSON 접기 ▲"
                                : "Hide Raw JSON ▲"
                              : isKo
                                ? "원본 JSON 보기 ▼"
                                : "View Raw JSON ▼"}
                          </button>
                        ) : null}
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-f1-text-muted tabular-nums">
                        {formatLogTimestamp(item.timestamp)}
                      </span>
                    </div>

                    {item.metadata && isExpanded ? (
                      <pre className="mt-2.5 overflow-x-auto rounded-md border border-f1-border bg-f1-bg-alt p-2.5 font-mono text-[11px] text-f1-text-secondary">
                        {JSON.stringify(item.metadata, null, 2)}
                      </pre>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : null}

      {/* SUB-TAB 3: SUPABASE SECURITY & PERFORMANCE ADVISORS */}
      {subTab === "advisors" ? (
        <>
          <div className="space-y-3 border-b border-f1-border p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                  {isKo
                    ? "Supabase Security & Performance Advisor"
                    : "Supabase Security & Performance Advisors"}
                </h2>
                {sbData?.configured ? (
                  <div className="flex items-center gap-1.5 font-mono text-[10px]">
                    <span className="rounded border border-f1-red/40 bg-f1-red/10 px-1.5 py-0.5 font-bold text-f1-red">
                      ERROR {advisorErrorCount}
                    </span>
                    <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 font-bold text-amber-700 dark:text-amber-300">
                      WARN {advisorWarnCount}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 font-mono text-[11px]">
                  {(["all", "security", "performance"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setAdvisorFilter(mode)}
                      className={cn(
                        "cursor-pointer rounded px-2.5 py-1 font-bold uppercase transition-colors",
                        advisorFilter === mode
                          ? "bg-f1-red text-white"
                          : "border border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={sbLoading}
                  onClick={() => void fetchSupabaseDiagnostics(sbHours)}
                  className="uppercase"
                >
                  {sbLoading
                    ? isKo
                      ? "진단 중..."
                      : "Scanning..."
                    : isKo
                      ? "다시 진단"
                      : "Rescan"}
                </Button>
              </div>
            </div>
          </div>

          {sbError ? (
            <div className="m-4 rounded-md border border-f1-red/40 bg-f1-red/10 px-4 py-3 text-xs text-f1-red">
              {sbError}
            </div>
          ) : null}

          {sbLoading && !sbData ? (
            <div className="p-8 text-center font-mono text-xs text-f1-text-muted">
              {isKo
                ? "Supabase Advisor 보안·성능 진단을 실행 중..."
                : "Running Supabase Security & Performance Advisor checks..."}
            </div>
          ) : sbData && !sbData.configured ? (
            renderSupabaseSetupNotice()
          ) : filteredAdvisors.length === 0 ? (
            <div className="p-8 text-center text-xs text-emerald-600 dark:text-emerald-400">
              {isKo
                ? "감지된 Security / Performance Advisor 경고가 없습니다. DB 상태가 깔끔합니다!"
                : "No Security or Performance Advisor warnings detected."}
            </div>
          ) : (
            <div className="max-h-[580px] divide-y divide-f1-border overflow-y-auto">
              {filteredAdvisors.map((lint) => (
                <div key={lint.id} className="space-y-1.5 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded border px-1.5 py-0.5 font-mono text-[9px] font-black uppercase",
                          levelBadgeClass(lint.level)
                        )}
                      >
                        {lint.level}
                      </span>
                      <span className="rounded bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-secondary uppercase">
                        {lint.advisorType}
                      </span>
                      <span className="font-mono text-[10px] text-f1-text-muted">
                        {lint.name}
                      </span>
                    </div>

                    {lint.remediation ? (
                      <a
                        href={lint.remediation}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[11px] font-bold text-f1-red hover:underline"
                      >
                        {isKo ? "해결 가이드 ↗" : "Remediation ↗"}
                      </a>
                    ) : null}
                  </div>

                  <p className="font-display text-sm font-bold text-f1-text">
                    {lint.title}
                  </p>
                  {lint.detail ? (
                    <p className="break-words leading-relaxed text-f1-text-secondary">
                      {lint.detail}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </>
      ) : null}
    </Card>
  );
}
