"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/common/Card";
import type { Post } from "@/features/community/types/post";
import type { Driver } from "@/features/driver/types/driver";
import {
  formatKrw,
  formatUsdCents,
  type PaymentOrderRow,
} from "@/features/payments/constants/plans";
import type { Team } from "@/features/team/types/team";
import type { AuditLogRow } from "@/lib/audit/writeAuditLog";
import { TEAM_COLOR_MAP } from "@/lib/data/f1SeedData";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type {
  AdminChatRow,
  AdminCommentRow,
  AdminMemberRow,
} from "../services/adminService";

interface AdminAnalyticsChartsProps {
  serverNowIso: string;
  members: AdminMemberRow[];
  posts: Post[];
  comments: AdminCommentRow[];
  chatMessages: AdminChatRow[];
  payments: PaymentOrderRow[];
  auditLogs: AuditLogRow[];
  drivers: Driver[];
  teams: Team[];
}

type RangeDays = 7 | 14 | 30;
type BreakdownMode = "categories" | "revenue" | "audit";
type GridChartMode = "fanbase" | "wdc" | "wcc";

function buildUtcDateKeys(anchorIso: string, days: number): string[] {
  const anchor = new Date(anchorIso);
  const baseMs = Number.isNaN(anchor.getTime())
    ? Date.UTC(2026, 11, 20)
    : Date.UTC(
        anchor.getUTCFullYear(),
        anchor.getUTCMonth(),
        anchor.getUTCDate()
      );
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const dt = new Date(baseMs - i * 86_400_000);
    keys.push(dt.toISOString().slice(0, 10));
  }
  return keys;
}

function toDayKey(iso: string | null | undefined): string | null {
  if (!iso || iso.length < 10) return null;
  return iso.slice(0, 10);
}

const POST_CATEGORY_META: Record<
  Post["category"],
  { en: string; ko: string; color: string }
> = {
  tech: { en: "Tech & Strategy", ko: "테크/전략", color: "#E10600" },
  race: { en: "Race Debate", ko: "레이스 토론", color: "#FF8000" },
  news: { en: "News", ko: "뉴스", color: "#3671C6" },
  general: { en: "General", ko: "자유", color: "#76768A" },
};

const AUDIT_CATEGORY_COLORS: Record<string, string> = {
  security: "#E10600",
  payment: "#10B981",
  member: "#F59E0B",
  moderation: "#8B5CF6",
  f1_data: "#3671C6",
  auth: "#06B6D4",
  system: "#76768A",
};

export function AdminAnalyticsCharts({
  serverNowIso,
  members,
  posts,
  comments,
  chatMessages,
  payments,
  auditLogs,
  drivers,
  teams,
}: AdminAnalyticsChartsProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [rangeDays, setRangeDays] = useState<RangeDays>(14);
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);
  const [hoveredPlan, setHoveredPlan] = useState<"free" | "pro" | "vip" | null>(
    null
  );
  const [breakdownMode, setBreakdownMode] =
    useState<BreakdownMode>("categories");
  const [gridChartMode, setGridChartMode] = useState<GridChartMode>("fanbase");

  // 1. Daily Activity Time Series (Members + Posts + Comments + Chat)
  const dailySeries = useMemo(() => {
    const keys = buildUtcDateKeys(serverNowIso, rangeDays);
    const map = new Map<
      string,
      {
        day: string;
        label: string;
        members: number;
        posts: number;
        comments: number;
        chat: number;
        total: number;
      }
    >();

    for (const day of keys) {
      map.set(day, {
        day,
        label: day.slice(5), // MM-DD
        members: 0,
        posts: 0,
        comments: 0,
        chat: 0,
        total: 0,
      });
    }

    const bump = (
      iso: string | undefined,
      field: "members" | "posts" | "comments" | "chat"
    ) => {
      const k = toDayKey(iso);
      if (!k) return;
      const bucket = map.get(k);
      if (!bucket) return;
      bucket[field] += 1;
      bucket.total += 1;
    };

    members.forEach((m) => bump(m.createdAt, "members"));
    posts.forEach((p) => bump(p.createdAt, "posts"));
    comments.forEach((c) => bump(c.createdAt, "comments"));
    chatMessages.forEach((c) => bump(c.createdAt, "chat"));

    const rows = Array.from(map.values());
    const maxTotal = Math.max(1, ...rows.map((r) => r.total));
    const periodTotal = rows.reduce((sum, r) => sum + r.total, 0);
    return { rows, maxTotal, periodTotal };
  }, [serverNowIso, rangeDays, members, posts, comments, chatMessages]);

  // 2. Membership Plan Donut Breakdown
  const planStats = useMemo(() => {
    const counts = { free: 0, pro: 0, vip: 0 };
    for (const m of members) {
      if (m.plan === "vip") counts.vip += 1;
      else if (m.plan === "pro") counts.pro += 1;
      else counts.free += 1;
    }
    const total = Math.max(members.length, 0);
    const paid = counts.pro + counts.vip;
    const paidRate = total > 0 ? Math.round((paid / total) * 100) : 0;

    const segments: Array<{
      id: "free" | "pro" | "vip";
      label: string;
      count: number;
      pct: number;
      color: string;
    }> = [
      {
        id: "pro",
        label: "Pit Wall PRO",
        count: counts.pro,
        pct: total > 0 ? (counts.pro / total) * 100 : 0,
        color: "#E10600",
      },
      {
        id: "vip",
        label: "Paddock VIP",
        count: counts.vip,
        pct: total > 0 ? (counts.vip / total) * 100 : 0,
        color: "#F59E0B",
      },
      {
        id: "free",
        label: "Grandstand FREE",
        count: counts.free,
        pct: total > 0 ? (counts.free / total) * 100 : 0,
        color: "#52526B",
      },
    ];

    return { total, paid, paidRate, segments };
  }, [members]);

  // 3a. Post Categories Breakdown
  const categoryBreakdown = useMemo(() => {
    const categories: Post["category"][] = ["tech", "race", "news", "general"];
    const rows = categories.map((cat) => {
      const matched = posts.filter((p) => p.category === cat);
      const views = matched.reduce((sum, p) => sum + (p.viewCount ?? 0), 0);
      return {
        id: cat,
        label: isKo ? POST_CATEGORY_META[cat].ko : POST_CATEGORY_META[cat].en,
        color: POST_CATEGORY_META[cat].color,
        count: matched.length,
        views,
      };
    });
    const maxCount = Math.max(1, ...rows.map((r) => r.count));
    return { rows, maxCount };
  }, [posts, isKo]);

  // 3b. Revenue by Plan / Status (KRW separated from USD cents)
  const revenueBreakdown = useMemo(() => {
    const done = payments.filter((p) => p.status === "DONE");
    const doneKrw = done.filter(
      (p) => (p.currency ?? "KRW").toUpperCase() === "KRW"
    );
    const doneUsd = done.filter(
      (p) => (p.currency ?? "KRW").toUpperCase() === "USD"
    );
    const canceledKrw = payments.filter(
      (p) =>
        p.status === "CANCELED" &&
        (p.currency ?? "KRW").toUpperCase() === "KRW"
    );
    const proMonthly = doneKrw
      .filter((p) => p.plan === "pro" && p.billingCycle === "monthly")
      .reduce((sum, p) => sum + p.amount, 0);
    const proYearly = doneKrw
      .filter((p) => p.plan === "pro" && p.billingCycle === "yearly")
      .reduce((sum, p) => sum + p.amount, 0);
    const vipMonthly = doneKrw
      .filter((p) => p.plan === "vip" && p.billingCycle === "monthly")
      .reduce((sum, p) => sum + p.amount, 0);
    const vipYearly = doneKrw
      .filter((p) => p.plan === "vip" && p.billingCycle === "yearly")
      .reduce((sum, p) => sum + p.amount, 0);
    const refunded = canceledKrw.reduce((sum, p) => sum + p.amount, 0);
    const usdNetCents = doneUsd.reduce((sum, p) => sum + p.amount, 0);

    const rows = [
      {
        id: "pro-m",
        label: isKo ? "PRO 월간" : "PRO Monthly",
        amount: proMonthly,
        color: "#E10600",
      },
      {
        id: "pro-y",
        label: isKo ? "PRO 연간" : "PRO Yearly",
        amount: proYearly,
        color: "#FF4D4D",
      },
      {
        id: "vip-m",
        label: isKo ? "VIP 월간" : "VIP Monthly",
        amount: vipMonthly,
        color: "#F59E0B",
      },
      {
        id: "vip-y",
        label: isKo ? "VIP 연간" : "VIP Yearly",
        amount: vipYearly,
        color: "#FBBF24",
      },
      {
        id: "refund",
        label: isKo ? "환불/취소" : "Refunded",
        amount: refunded,
        color: "#71717A",
      },
    ];
    const maxAmount = Math.max(1, ...rows.map((r) => r.amount));
    const netRevenue = proMonthly + proYearly + vipMonthly + vipYearly;
    return {
      rows,
      maxAmount,
      netRevenue,
      usdNetCents,
      doneCount: done.length,
    };
  }, [payments, isKo]);

  // 3c. Audit Logs by Category
  const auditBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const log of auditLogs) {
      map.set(log.category, (map.get(log.category) ?? 0) + 1);
    }
    const rows = Array.from(map.entries())
      .map(([cat, count]) => ({
        id: cat,
        label: cat.toUpperCase(),
        count,
        color: AUDIT_CATEGORY_COLORS[cat] ?? "#76768A",
      }))
      .sort((a, b) => b.count - a.count);
    const maxCount = Math.max(1, ...rows.map((r) => r.count));
    return { rows, maxCount };
  }, [auditLogs]);

  // 4. Fanbase Team Flair Distribution + WDC / WCC Standings Bars
  const fanbaseRows = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of members) {
      if (m.favoriteTeamId) {
        counts.set(m.favoriteTeamId, (counts.get(m.favoriteTeamId) ?? 0) + 1);
      }
    }
    const rows = teams
      .map((team) => ({
        id: team.id,
        label: team.name,
        sub: team.powerUnit,
        value: counts.get(team.id) ?? 0,
        color: team.colorHex,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
    const maxVal = Math.max(1, ...rows.map((r) => r.value));
    const totalPicked = Array.from(counts.values()).reduce((a, b) => a + b, 0);
    return { rows, maxVal, totalPicked };
  }, [members, teams]);

  const standingsRows = useMemo(() => {
    if (gridChartMode === "wdc") {
      const top = [...drivers]
        .sort((a, b) => b.points - a.points)
        .slice(0, 6)
        .map((d) => ({
          id: d.id,
          label: `${d.code} · ${d.name}`,
          sub: d.teamName,
          value: d.points,
          color: TEAM_COLOR_MAP[d.teamId] ?? "#E10600",
        }));
      return { rows: top, maxVal: Math.max(1, ...top.map((r) => r.value)) };
    }
    const top = [...teams]
      .sort((a, b) => b.points - a.points)
      .slice(0, 6)
      .map((team) => ({
        id: team.id,
        label: team.name,
        sub: team.powerUnit,
        value: team.points,
        color: team.colorHex,
      }));
    return { rows: top, maxVal: Math.max(1, ...top.map((r) => r.value)) };
  }, [gridChartMode, drivers, teams]);

  // Donut SVG geometry (r = 52, circumference ≈ 326.73)
  const donutRadius = 52;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutArcs = useMemo(() => {
    const result: Array<{
      id: "free" | "pro" | "vip";
      label: string;
      count: number;
      pct: number;
      color: string;
      length: number;
      offset: number;
    }> = [];
    let runningPct = 0;
    for (const seg of planStats.segments) {
      const length = (seg.pct / 100) * donutCircumference;
      const offset = -(runningPct / 100) * donutCircumference;
      runningPct += seg.pct;
      result.push({ ...seg, length, offset });
    }
    return result;
  }, [planStats.segments, donutCircumference]);

  const activeDay =
    hoveredDayIdx !== null ? dailySeries.rows[hoveredDayIdx] ?? null : null;

  return (
    <div className="grid grid-cols-1 gap-5 sm:gap-6 xl:grid-cols-2">
      {/* CHART 1: Daily Community & Signup Activity Trend */}
      <Card variant="default" className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
              TELEMETRY · ACTIVITY TREND
            </p>
            <h2 className="mt-0.5 font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo
                ? `최근 ${rangeDays}일 커뮤니티 활동 추이`
                : `Last ${rangeDays} Days Activity Trend`}
            </h2>
          </div>

          <div className="inline-flex rounded-md border border-f1-border bg-f1-bg-alt p-0.5 font-mono text-[11px] font-bold">
            {([7, 14, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => {
                  setRangeDays(days);
                  setHoveredDayIdx(null);
                }}
                className={cn(
                  "cursor-pointer rounded px-2 py-1 transition-colors",
                  rangeDays === days
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {days}D
              </button>
            ))}
          </div>
        </div>

        {/* Live hover readout bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-1.5 font-mono text-[11px]">
          {activeDay ? (
            <>
              <span className="font-bold text-f1-text">{activeDay.day}</span>
              <div className="flex flex-wrap items-center gap-2.5 text-[10px]">
                <span className="text-f1-red">
                  {isKo ? "가입" : "Join"} {activeDay.members}
                </span>
                <span className="text-amber-500">
                  {isKo ? "글" : "Posts"} {activeDay.posts}
                </span>
                <span className="text-sky-500">
                  {isKo ? "댓글" : "Cmts"} {activeDay.comments}
                </span>
                <span className="text-emerald-500">
                  {isKo ? "채팅" : "Chat"} {activeDay.chat}
                </span>
              </div>
            </>
          ) : (
            <>
              <span className="text-f1-text-secondary">
                {isKo
                  ? "막대에 마우스를 올려 일별 상세 수치를 확인하세요"
                  : "Hover any bar to inspect daily activity breakdown"}
              </span>
              <span className="font-bold text-f1-text tabular-nums">
                {isKo ? "합계" : "Total"} {dailySeries.periodTotal}
              </span>
            </>
          )}
        </div>

        {/* Stacked SVG Bar Chart */}
        <div className="mt-4">
          <svg
            viewBox="0 0 560 190"
            className="h-44 w-full select-none sm:h-48"
            role="img"
            aria-label={isKo ? "일별 활동 그래프" : "Daily activity chart"}
          >
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = 16 + (1 - ratio) * 140;
              const val = Math.round(dailySeries.maxTotal * ratio);
              return (
                <g key={ratio}>
                  <line
                    x1={32}
                    y1={y}
                    x2={552}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity={0.1}
                    strokeDasharray={ratio === 0 ? undefined : "3 3"}
                  />
                  <text
                    x={26}
                    y={y + 3}
                    textAnchor="end"
                    fontSize="9"
                    fill="currentColor"
                    opacity={0.5}
                    className="font-mono"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Stacked Bars */}
            {dailySeries.rows.map((row, idx) => {
              const plotW = 516;
              const slotW = plotW / dailySeries.rows.length;
              const barW = Math.max(4, Math.min(22, slotW * 0.64));
              const x = 36 + idx * slotW + (slotW - barW) / 2;
              const baseY = 156;
              const scale = 138 / dailySeries.maxTotal;

              const hChat = row.chat * scale;
              const hComments = row.comments * scale;
              const hPosts = row.posts * scale;
              const hMembers = row.members * scale;

              const yChat = baseY - hChat;
              const yComments = yChat - hComments;
              const yPosts = yComments - hPosts;
              const yMembers = yPosts - hMembers;

              const isHovered = hoveredDayIdx === idx;
              const labelStep =
                rangeDays === 30 ? 5 : rangeDays === 14 ? 2 : 1;
              const showLabel =
                idx % labelStep === 0 || idx === dailySeries.rows.length - 1;

              return (
                <g
                  key={row.day}
                  onMouseEnter={() => setHoveredDayIdx(idx)}
                  onMouseLeave={() => setHoveredDayIdx(null)}
                  className="cursor-pointer"
                >
                  {/* Hover hit zone */}
                  <rect
                    x={36 + idx * slotW}
                    y={12}
                    width={slotW}
                    height={146}
                    fill="currentColor"
                    fillOpacity={isHovered ? 0.06 : 0}
                    rx={3}
                  />

                  {/* Baseline stub when 0 */}
                  {row.total === 0 ? (
                    <rect
                      x={x}
                      y={baseY - 2}
                      width={barW}
                      height={2}
                      rx={1}
                      fill="currentColor"
                      fillOpacity={0.14}
                    />
                  ) : (
                    <>
                      {hChat > 0 ? (
                        <rect
                          x={x}
                          y={yChat}
                          width={barW}
                          height={hChat}
                          fill="#10B981"
                          opacity={isHovered ? 1 : 0.88}
                        />
                      ) : null}
                      {hComments > 0 ? (
                        <rect
                          x={x}
                          y={yComments}
                          width={barW}
                          height={hComments}
                          fill="#38BDF8"
                          opacity={isHovered ? 1 : 0.88}
                        />
                      ) : null}
                      {hPosts > 0 ? (
                        <rect
                          x={x}
                          y={yPosts}
                          width={barW}
                          height={hPosts}
                          fill="#F59E0B"
                          opacity={isHovered ? 1 : 0.9}
                        />
                      ) : null}
                      {hMembers > 0 ? (
                        <rect
                          x={x}
                          y={yMembers}
                          width={barW}
                          height={hMembers}
                          rx={1.5}
                          fill="#E10600"
                          opacity={isHovered ? 1 : 0.95}
                        />
                      ) : null}
                    </>
                  )}

                  {showLabel ? (
                    <text
                      x={x + barW / 2}
                      y={176}
                      textAnchor="middle"
                      fontSize="9"
                      fill="currentColor"
                      opacity={isHovered ? 0.95 : 0.55}
                      className="font-mono"
                    >
                      {row.label}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-f1-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#E10600]" />
              {isKo ? "신규 가입" : "Signups"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#F59E0B]" />
              {isKo ? "게시글" : "Posts"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#38BDF8]" />
              {isKo ? "댓글" : "Comments"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#10B981]" />
              {isKo ? "라이브 채팅" : "Live Chat"}
            </span>
          </div>
        </div>
      </Card>

      {/* CHART 2: Membership Tier Donut Chart */}
      <Card variant="default" className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
              MEMBERSHIP · CONVERSION
            </p>
            <h2 className="mt-0.5 font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {isKo ? "멤버십 요금제 분포" : "Membership Tier Distribution"}
            </h2>
          </div>
          <span className="rounded bg-f1-red/12 px-2 py-0.5 font-mono text-[11px] font-bold text-f1-red tabular-nums">
            {isKo ? `유료 전환 ${planStats.paidRate}%` : `${planStats.paidRate}% Paid`}
          </span>
        </div>

        <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
          {/* SVG Donut */}
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
            <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={donutRadius}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.12}
                strokeWidth="16"
              />
              {planStats.total > 0
                ? donutArcs.map((arc) =>
                    arc.count > 0 ? (
                      <circle
                        key={arc.id}
                        cx="70"
                        cy="70"
                        r={donutRadius}
                        fill="none"
                        stroke={arc.color}
                        strokeWidth={hoveredPlan === arc.id ? 20 : 16}
                        strokeDasharray={`${arc.length} ${donutCircumference}`}
                        strokeDashoffset={arc.offset}
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoveredPlan(arc.id)}
                        onMouseLeave={() => setHoveredPlan(null)}
                      />
                    ) : null
                  )
                : null}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-2xl font-black text-f1-text tabular-nums">
                {hoveredPlan
                  ? planStats.segments.find((s) => s.id === hoveredPlan)?.count ??
                    0
                  : planStats.total}
              </span>
              <span className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                {hoveredPlan
                  ? hoveredPlan.toUpperCase()
                  : isKo
                    ? "전체 회원"
                    : "MEMBERS"}
              </span>
            </div>
          </div>

          {/* Tier Breakdown Rows */}
          <div className="w-full flex-1 space-y-3">
            {planStats.segments.map((seg) => (
              <div
                key={seg.id}
                onMouseEnter={() => setHoveredPlan(seg.id)}
                onMouseLeave={() => setHoveredPlan(null)}
                className={cn(
                  "cursor-pointer rounded-lg border px-3 py-2 transition-colors",
                  hoveredPlan === seg.id
                    ? "border-f1-red bg-f1-bg-alt"
                    : "border-f1-border bg-f1-bg-alt/60"
                )}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-display font-bold text-f1-text">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: seg.color }}
                    />
                    {seg.label}
                  </span>
                  <span className="font-mono font-bold text-f1-text tabular-nums">
                    {seg.count}
                    <span className="ml-1.5 text-[11px] font-normal text-f1-text-muted">
                      ({Math.round(seg.pct)}%)
                    </span>
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-f1-border">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(seg.pct, seg.count > 0 ? 4 : 0)}%`,
                      backgroundColor: seg.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* CHART 3: Community Categories / Revenue / Audit Logs */}
      <Card variant="default" className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
              BREAKDOWN · OPERATIONS
            </p>
            <h2 className="mt-0.5 font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {breakdownMode === "categories"
                ? isKo
                  ? "카테고리별 게시글 & 조회수"
                  : "Posts & Views by Category"
                : breakdownMode === "revenue"
                  ? isKo
                    ? "플랜별 결제 매출 분석"
                    : "Revenue Breakdown by Plan"
                  : isKo
                    ? "감사 로그 유형별 현황"
                    : "Audit Logs by Category"}
            </h2>
          </div>

          <div className="inline-flex rounded-md border border-f1-border bg-f1-bg-alt p-0.5 font-display text-[11px] font-bold">
            {(
              [
                { id: "categories", label: isKo ? "게시글" : "Posts" },
                { id: "revenue", label: isKo ? "매출" : "Revenue" },
                { id: "audit", label: isKo ? "로그" : "Audit" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBreakdownMode(tab.id)}
                className={cn(
                  "cursor-pointer rounded px-2.5 py-1 transition-colors",
                  breakdownMode === tab.id
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {breakdownMode === "categories"
            ? categoryBreakdown.rows.map((row) => {
                const widthPct = (row.count / categoryBreakdown.maxCount) * 100;
                return (
                  <div key={row.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-display font-bold text-f1-text">
                        {row.label}
                      </span>
                      <span className="font-mono text-[11px] text-f1-text-secondary tabular-nums">
                        <strong className="text-f1-text">{row.count}</strong>{" "}
                        {isKo ? "건" : "posts"} · {row.views.toLocaleString()}{" "}
                        {isKo ? "조회" : "views"}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-f1-bg-alt">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(widthPct, row.count > 0 ? 5 : 0)}%`,
                          backgroundColor: row.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            : breakdownMode === "revenue"
              ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs">
                      <span className="font-display font-bold text-f1-text-secondary">
                        {isKo
                          ? "순 승인 매출 (KRW 기준)"
                          : "Net Approved Revenue (KRW)"}
                      </span>
                      <span className="font-mono text-sm font-black text-f1-text tabular-nums">
                        {formatKrw(revenueBreakdown.netRevenue)}
                        {revenueBreakdown.usdNetCents > 0
                          ? ` · +${formatUsdCents(revenueBreakdown.usdNetCents)} USD`
                          : ""}{" "}
                        ({revenueBreakdown.doneCount}
                        {isKo ? "건" : " orders"})
                      </span>
                    </div>
                    {revenueBreakdown.rows.map((row) => {
                      const widthPct =
                        (row.amount / revenueBreakdown.maxAmount) * 100;
                      return (
                        <div key={row.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-display font-bold text-f1-text">
                              {row.label}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-f1-text tabular-nums">
                              {formatKrw(row.amount)}
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-f1-bg-alt">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.max(widthPct, row.amount > 0 ? 5 : 0)}%`,
                                backgroundColor: row.color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </>
                )
              : auditBreakdown.rows.length === 0
                ? (
                    <p className="py-8 text-center text-xs text-f1-text-muted">
                      {isKo
                        ? "아직 집계된 감사 로그가 없습니다."
                        : "No audit logs recorded yet."}
                    </p>
                  )
                : auditBreakdown.rows.map((row) => {
                    const widthPct =
                      (row.count / auditBreakdown.maxCount) * 100;
                    return (
                      <div key={row.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-bold text-f1-text">
                            {row.label}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-f1-text tabular-nums">
                            {row.count}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-f1-bg-alt">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.max(widthPct, 6)}%`,
                              backgroundColor: row.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
        </div>
      </Card>

      {/* CHART 4: Member Team Fanbase & Championship Points Telemetry */}
      <Card variant="default" className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
              F1 GRID · TELEMETRY
            </p>
            <h2 className="mt-0.5 font-display text-sm font-black tracking-wider text-f1-text uppercase">
              {gridChartMode === "fanbase"
                ? isKo
                  ? "회원 응원 팀 TOP 6"
                  : "Top 6 Supported F1 Teams"
                : gridChartMode === "wdc"
                  ? isKo
                    ? "드라이버 챔피언십 TOP 6"
                    : "Drivers Championship Top 6"
                  : isKo
                    ? "컨스트럭터 챔피언십 TOP 6"
                    : "Constructors Championship Top 6"}
            </h2>
          </div>

          <div className="inline-flex rounded-md border border-f1-border bg-f1-bg-alt p-0.5 font-display text-[11px] font-bold">
            {(
              [
                { id: "fanbase", label: isKo ? "응원팀" : "Fanbase" },
                { id: "wdc", label: "WDC" },
                { id: "wcc", label: "WCC" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGridChartMode(tab.id)}
                className={cn(
                  "cursor-pointer rounded px-2.5 py-1 transition-colors",
                  gridChartMode === tab.id
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {(gridChartMode === "fanbase"
            ? fanbaseRows.rows
            : standingsRows.rows
          ).map((item, idx) => {
            const maxVal =
              gridChartMode === "fanbase"
                ? fanbaseRows.maxVal
                : standingsRows.maxVal;
            const widthPct = (item.value / maxVal) * 100;
            return (
              <div key={item.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="w-5 font-mono text-[10px] font-bold text-f1-text-muted">
                      P{idx + 1}
                    </span>
                    <span
                      className="h-3 w-1 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-display font-bold text-f1-text">
                      {item.label}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-f1-text tabular-nums">
                    {item.value.toLocaleString()}{" "}
                    <span className="font-normal text-f1-text-muted">
                      {gridChartMode === "fanbase"
                        ? isKo
                          ? "명"
                          : "fans"
                        : "PTS"}
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-f1-bg-alt">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(widthPct, item.value > 0 ? 5 : 0)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}

          {gridChartMode === "fanbase" && fanbaseRows.totalPicked === 0 ? (
            <p className="pt-1 text-center font-mono text-[11px] text-f1-text-muted">
              {isKo
                ? "응원 팀을 선택한 회원이 늘어나면 비율이 자동 반영됩니다."
                : "Member team flair selections will populate automatically."}
            </p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
