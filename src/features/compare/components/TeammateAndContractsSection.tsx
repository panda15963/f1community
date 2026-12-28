"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/common/Card";
import {
  DRIVER_CONTRACTS_2026,
  TEAMMATE_H2H_2026,
  type DriverContractEntry,
} from "@/features/compare/data/teammateH2hAndContracts";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

export function TeammateH2hBoardSection() {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-4 py-3 text-xs text-f1-text-secondary">
        {isKo
          ? "2026 시즌 11개 컨스트럭터 내부 팀메이트 간 예선(Quali) · 결선(Race) · 포인트 맞대결(H2H) 스코어보드입니다."
          : "Full 2026 intra-team Qualifying, Race, and Points Head-to-Head scoreboard across all 11 constructors."}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {TEAMMATE_H2H_2026.map((row) => {
          const qTotal = Math.max(1, row.qualiA + row.qualiB);
          const rTotal = Math.max(1, row.raceA + row.raceB);
          const qPctA = Math.round((row.qualiA / qTotal) * 100);
          const rPctA = Math.round((row.raceA / rTotal) * 100);

          return (
            <Card
              key={row.teamId}
              variant="team"
              teamColor={row.teamColor}
              className="space-y-3 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={`${ROUTES.teams}/${row.teamId}`}
                  className="font-display text-sm font-black text-f1-text hover:text-f1-red"
                >
                  {row.teamName}
                </Link>
                <span className="font-mono text-[10px] font-bold text-f1-text-muted">
                  PTS {row.pointsA} : {row.pointsB}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs font-black">
                <Link
                  href={`${ROUTES.drivers}/${row.driverA.id}`}
                  className="text-f1-text hover:text-f1-red"
                >
                  {row.driverA.code}{" "}
                  <span className="font-normal text-f1-text-secondary">
                    {row.driverA.name}
                  </span>
                </Link>
                <Link
                  href={`${ROUTES.drivers}/${row.driverB.id}`}
                  className="text-right text-f1-text hover:text-f1-red"
                >
                  <span className="font-normal text-f1-text-secondary">
                    {row.driverB.name}
                  </span>{" "}
                  {row.driverB.code}
                </Link>
              </div>

              {/* Qualifying Bar */}
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px] font-bold">
                  <span className={row.qualiA >= row.qualiB ? "text-f1-text" : "text-f1-text-muted"}>
                    {row.qualiA}
                  </span>
                  <span className="text-[10px] text-f1-text-muted uppercase">
                    {isKo ? "예선 (QUALI)" : "QUALIFYING"}
                  </span>
                  <span className={row.qualiB >= row.qualiA ? "text-f1-text" : "text-f1-text-muted"}>
                    {row.qualiB}
                  </span>
                </div>
                <div className="flex h-2 overflow-hidden rounded-full bg-f1-bg-alt">
                  <div
                    className="h-full"
                    style={{ width: `${qPctA}%`, backgroundColor: row.teamColor }}
                  />
                  <div
                    className="h-full flex-1 bg-zinc-400/50 dark:bg-zinc-600"
                  />
                </div>
              </div>

              {/* Race Bar */}
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px] font-bold">
                  <span className={row.raceA >= row.raceB ? "text-f1-text" : "text-f1-text-muted"}>
                    {row.raceA}
                  </span>
                  <span className="text-[10px] text-f1-text-muted uppercase">
                    {isKo ? "결선 (RACE)" : "GRAND PRIX"}
                  </span>
                  <span className={row.raceB >= row.raceA ? "text-f1-text" : "text-f1-text-muted"}>
                    {row.raceB}
                  </span>
                </div>
                <div className="flex h-2 overflow-hidden rounded-full bg-f1-bg-alt">
                  <div
                    className="h-full"
                    style={{ width: `${rPctA}%`, backgroundColor: row.teamColor }}
                  />
                  <div className="h-full flex-1 bg-zinc-400/50 dark:bg-zinc-600" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function DriverContractsTrackerSection() {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const [filter, setFilter] = useState<
    "all" | DriverContractEntry["status"]
  >("all");

  const filtered = DRIVER_CONTRACTS_2026.filter(
    (item) => filter === "all" || item.status === filter
  );

  const expiringCount = DRIVER_CONTRACTS_2026.filter(
    (c) => c.status === "expiring"
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-f1-border bg-f1-bg-alt p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-black text-f1-text">
            {isKo
              ? `2026–2028 드라이버 계약 만료 & 이적 시장 (만료 임박 ${expiringCount}명)`
              : `2026–2028 Driver Contracts & Silly Season (${expiringCount} Expiring)`}
          </h2>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {isKo
              ? "2026년 말 계약 만료로 2027 시트 이동 가능성이 높은 드라이버와 장기 확정 시트를 한눈에 확인하세요."
              : "Track expiring 2026 contracts, long-term franchise locks, rookies, and new Audi/Cadillac works seats."}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", ko: "전체 (22)", en: "All (22)" },
              { id: "expiring", ko: "🔥 2026 만료 임박", en: "🔥 Expiring 2026" },
              { id: "locked", ko: "장기 확정", en: "Locked" },
              { id: "new_team", ko: "아우디 · 캐딜락", en: "Audi / Cadillac" },
              { id: "rookie", ko: "루키", en: "Rookie" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1 font-display text-[11px] font-bold transition-colors",
                filter === tab.id
                  ? "border-f1-red bg-f1-red text-white"
                  : "border-f1-border bg-f1-surface text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {isKo ? tab.ko : tab.en}
            </button>
          ))}
        </div>
      </div>

      <Card variant="default" className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-f1-border bg-f1-bg-alt font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                <th className="px-4 py-3">{isKo ? "드라이버" : "Driver"}</th>
                <th className="px-4 py-3">{isKo ? "소속 팀" : "Constructor"}</th>
                <th className="w-32 px-4 py-3 text-center">
                  {isKo ? "계약 만료" : "Contract Until"}
                </th>
                <th className="px-4 py-3">{isKo ? "이적 시장 메모" : "Silly Season Note"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-f1-border">
              {filtered.map((item) => {
                const isExpiring = item.status === "expiring";
                return (
                  <tr
                    key={item.driverId}
                    className={cn(
                      "transition-colors hover:bg-f1-bg-alt/60",
                      isExpiring ? "bg-amber-500/[0.06]" : ""
                    )}
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`${ROUTES.drivers}/${item.driverId}`}
                        className="flex items-center gap-2 font-display font-black text-f1-text hover:text-f1-red"
                      >
                        <span
                          className="h-4 w-1 rounded-full"
                          style={{ backgroundColor: item.teamColor }}
                        />
                        <span>{item.driverName}</span>
                        <span className="font-mono text-[10px] text-f1-text-muted">
                          {item.code}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-semibold text-f1-text-secondary">
                      {item.teamName}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={cn(
                          "inline-block rounded border px-2 py-0.5 font-mono text-[10px] font-black uppercase",
                          isExpiring
                            ? "border-f1-red/50 bg-f1-red/12 text-f1-red"
                            : item.status === "new_team"
                              ? "border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300"
                              : "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                        )}
                      >
                        {item.contractUntil}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-f1-text-secondary">
                      {isKo ? item.noteKo : item.noteEn}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
