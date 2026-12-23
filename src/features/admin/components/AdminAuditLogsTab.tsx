"use client";

import { useMemo, useState } from "react";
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

  const [categoryFilter, setCategoryFilter] = useState<"all" | AuditCategory>(
    "all"
  );
  const [levelFilter, setLevelFilter] = useState<"all" | LogLevel>("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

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

  const handleExportCsv = () => {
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

  const categories: Array<{ id: "all" | AuditCategory; label: string }> = [
    { id: "all", label: isKo ? "전체" : "ALL" },
    { id: "payment", label: isKo ? "결제" : "PAYMENT" },
    { id: "member", label: isKo ? "회원" : "MEMBER" },
    { id: "moderation", label: isKo ? "모더레이션" : "MODERATION" },
    { id: "f1_data", label: isKo ? "F1 데이터" : "F1 DATA" },
    { id: "security", label: isKo ? "보안" : "SECURITY" },
  ];

  const levelBadgeClass = (level: LogLevel) => {
    if (level === "error") {
      return "border-f1-red/50 bg-f1-red/12 text-f1-red";
    }
    if (level === "warn") {
      return "border-amber-500/50 bg-amber-500/12 text-amber-700 dark:text-amber-300";
    }
    return "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  };

  return (
    <Card variant="default" className="overflow-hidden p-0">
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
              onClick={handleExportCsv}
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
    </Card>
  );
}
