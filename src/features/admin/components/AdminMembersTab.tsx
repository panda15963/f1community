"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/common/Card";
import { PlanBadge } from "@/components/common/PlanBadge";
import { TeamFlairBadge } from "@/components/common/TeamFlairBadge";
import { isOwnerAdminEmail } from "@/config/admin";
import type { MembershipPlanId } from "@/features/auth/types/auth";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type { AdminMemberRow } from "../services/adminService";

interface AdminMembersTabProps {
  members: AdminMemberRow[];
  onUpdateMemberPlan: (userId: string, nextPlan: MembershipPlanId) => Promise<void>;
}

type PlanFilter = "all" | MembershipPlanId;

function formatShortDate(iso: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return date.toISOString().slice(0, 10);
}

export function AdminMembersTab({
  members,
  onUpdateMemberPlan,
}: AdminMembersTabProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const [memberQuery, setMemberQuery] = useState("");
  const [planFilter, setPlanFilter] = useState<PlanFilter>("all");

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    return members.filter((member) => {
      if (planFilter !== "all" && member.plan !== planFilter) return false;
      if (!q) return true;
      return (
        member.nickname.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q)
      );
    });
  }, [members, memberQuery, planFilter]);

  return (
    <Card variant="default" className="overflow-hidden p-0">
      <div className="flex flex-col justify-between gap-3 border-b border-f1-border p-4 sm:flex-row sm:items-center">
        <input
          type="search"
          value={memberQuery}
          onChange={(e) => setMemberQuery(e.target.value)}
          placeholder={
            isKo
              ? "닉네임 또는 이메일 검색..."
              : "Search by nickname or email..."
          }
          className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none sm:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "free", "pro", "vip"] as const).map((plan) => (
            <button
              key={plan}
              type="button"
              onClick={() => setPlanFilter(plan)}
              className={cn(
                "cursor-pointer rounded px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors",
                planFilter === plan
                  ? "bg-f1-red text-white"
                  : "border border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {plan}
            </button>
          ))}
        </div>
      </div>

      {filteredMembers.length === 0 ? (
        <div className="p-8 text-center text-xs text-f1-text-muted">
          {isKo
            ? "조건에 맞는 회원이 없습니다."
            : "No members match your current filter."}
        </div>
      ) : (
        <>
          <div className="divide-y divide-f1-border md:hidden">
            {filteredMembers.map((member) => {
              const isOwner = isOwnerAdminEmail(member.email);
              return (
                <div key={member.id} className="space-y-3 p-4 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate font-display text-sm font-bold text-f1-text">
                          {member.nickname}
                        </span>
                        {isOwner ? (
                          <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white uppercase">
                            OWNER
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 break-all font-mono text-[11px] text-f1-text-muted">
                        {member.email}
                      </p>
                    </div>
                    <PlanBadge plan={member.plan} showFree compact />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {member.favoriteTeamId ? (
                        <TeamFlairBadge teamId={member.favoriteTeamId} compact />
                      ) : null}
                      <span className="font-mono text-[11px] text-f1-text-muted">
                        {formatShortDate(member.createdAt)}
                      </span>
                    </div>
                    <select
                      aria-label={`${member.nickname} plan`}
                      value={member.plan}
                      onChange={(e) =>
                        void onUpdateMemberPlan(
                          member.id,
                          e.target.value as MembershipPlanId
                        )
                      }
                      className="rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-xs font-semibold text-f1-text uppercase"
                    >
                      <option value="free">FREE</option>
                      <option value="pro">PRO</option>
                      <option value="vip">VIP</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-f1-border bg-f1-bg-alt font-mono text-[10px] tracking-wider text-f1-text-muted uppercase">
                <tr>
                  <th className="px-4 py-2.5">{isKo ? "회원" : "Member"}</th>
                  <th className="px-4 py-2.5">{isKo ? "응원 팀" : "Team"}</th>
                  <th className="px-4 py-2.5">{isKo ? "멤버십" : "Plan"}</th>
                  <th className="px-4 py-2.5">{isKo ? "가입일" : "Joined"}</th>
                  <th className="px-4 py-2.5 text-right">
                    {isKo ? "등급 변경" : "Manage Plan"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-f1-border">
                {filteredMembers.map((member) => {
                  const isOwner = isOwnerAdminEmail(member.email);
                  return (
                    <tr key={member.id} className="hover:bg-f1-bg-alt/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-f1-text">
                            {member.nickname}
                          </span>
                          {isOwner ? (
                            <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[9px] font-black text-white uppercase">
                              OWNER
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-f1-text-muted">
                          {member.email}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {member.favoriteTeamId ? (
                          <TeamFlairBadge teamId={member.favoriteTeamId} compact />
                        ) : (
                          <span className="text-f1-text-muted">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <PlanBadge plan={member.plan} showFree compact />
                          {member.plan !== "free" ? (
                            <span className="font-mono text-[10px] text-f1-text-muted uppercase">
                              {member.billingCycle}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-f1-text-secondary">
                        {formatShortDate(member.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <select
                          aria-label={`${member.nickname} plan`}
                          value={member.plan}
                          onChange={(e) =>
                            void onUpdateMemberPlan(
                              member.id,
                              e.target.value as MembershipPlanId
                            )
                          }
                          className="rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1 font-mono text-xs font-semibold text-f1-text uppercase"
                        >
                          <option value="free">FREE</option>
                          <option value="pro">PRO</option>
                          <option value="vip">VIP</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}
