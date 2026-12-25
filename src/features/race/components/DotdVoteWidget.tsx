"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { SEED_DRIVERS, SEED_TEAMS } from "@/lib/data/f1SeedData";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";

interface DotdVoteWidgetProps {
  raceId: string;
  raceName: string;
}

const LOCAL_DOTD_PREFIX = "f1community-dotd-";

export function DotdVoteWidget({ raceId, raceName }: DotdVoteWidgetProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const { user, isAuthenticated } = useAuth();
  const { openAuthModal } = useUiStore();

  const [voteCounts, setVoteCounts] = useState<Record<string, number>>({
    "max-verstappen": 24,
    "lando-norris": 29,
    "charles-leclerc": 21,
    "lewis-hamilton": 18,
    "oscar-piastri": 11,
    "george-russell": 9,
  });
  const [myVote, setMyVote] = useState<string | null>(null);
  const [selectedDriver, setSelectedDriver] = useState<string>(
    SEED_DRIVERS[0]?.id ?? "lando-norris"
  );
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const teamColorMap = useMemo(
    () => new Map(SEED_TEAMS.map((t) => [t.id, t.colorHex])),
    []
  );

  useEffect(() => {
    let active = true;

    const loadLocal = () => {
      try {
        const saved = window.localStorage.getItem(`${LOCAL_DOTD_PREFIX}${raceId}`);
        if (saved && active) {
          setMyVote(saved);
          setSelectedDriver(saved);
        }
      } catch {
        // ignore
      }
    };

    if (!hasSupabaseEnv()) {
      loadLocal();
      return () => {
        active = false;
      };
    }

    const supabase = createSupabaseBrowserClient();
    supabase
      .from("dotd_votes")
      .select("driver_id, user_id")
      .eq("race_id", raceId)
      .then(({ data, error }) => {
        if (!active || error || !data) {
          loadLocal();
          return;
        }
        if (data.length > 0) {
          const counts: Record<string, number> = {};
          for (const row of data) {
            counts[row.driver_id] = (counts[row.driver_id] ?? 0) + 1;
            if (user && row.user_id === user.id) {
              setMyVote(row.driver_id);
              setSelectedDriver(row.driver_id);
            }
          }
          setVoteCounts(counts);
        } else {
          loadLocal();
        }
      });

    return () => {
      active = false;
    };
  }, [raceId, user]);

  const totalVotes = Object.values(voteCounts).reduce((a, b) => a + b, 0);

  const rankedDrivers = useMemo(() => {
    return Object.entries(voteCounts)
      .map(([driverId, count]) => {
        const driver = SEED_DRIVERS.find((d) => d.id === driverId);
        return {
          driverId,
          count,
          name: driver?.name ?? driverId,
          code: driver?.code ?? driverId.slice(0, 3).toUpperCase(),
          color: teamColorMap.get(driver?.teamId ?? "") ?? "#E10600",
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [voteCounts, teamColorMap]);

  const handleVote = async () => {
    if (hasSupabaseEnv() && !isAuthenticated) {
      openAuthModal("login");
      return;
    }

    setSubmitting(true);
    setMessage(null);
    const prevVote = myVote;

    // Optimistic count update
    setVoteCounts((prev) => {
      const next = { ...prev };
      if (prevVote && next[prevVote]) {
        next[prevVote] = Math.max(0, next[prevVote] - 1);
      }
      next[selectedDriver] = (next[selectedDriver] ?? 0) + 1;
      return next;
    });
    setMyVote(selectedDriver);

    try {
      window.localStorage.setItem(
        `${LOCAL_DOTD_PREFIX}${raceId}`,
        selectedDriver
      );
    } catch {
      // ignore
    }

    if (hasSupabaseEnv() && user) {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.from("dotd_votes").upsert(
        {
          race_id: raceId,
          user_id: user.id,
          driver_id: selectedDriver,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "race_id,user_id" }
      );
      if (error) {
        // Keep local optimistic vote gracefully if migration not yet applied
        setMessage(
          isKo
            ? "투표가 반영되었습니다! (로컬 미리보기)"
            : "Vote recorded locally!"
        );
      } else {
        setMessage(
          isKo
            ? "Driver of the Day 투표가 완료되었습니다!"
            : "Your Driver of the Day vote is in!"
        );
      }
    } else {
      setMessage(
        isKo
          ? "Driver of the Day 투표가 완료되었습니다!"
          : "Your Driver of the Day vote is in!"
      );
    }

    setSubmitting(false);
  };

  return (
    <Card variant="default" className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
            FAN VOTE · DOTD
          </span>
          <h2 className="mt-0.5 font-display text-lg font-black text-f1-text">
            {isKo ? "오늘의 드라이버 (Driver of the Day)" : "Driver of the Day"}
          </h2>
          <p className="text-xs text-f1-text-secondary">
            {raceName} · {totalVotes.toLocaleString()} {isKo ? "표 참여" : "votes"}
          </p>
        </div>
        {myVote ? (
          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            ✓ {isKo ? "투표 완료" : "VOTED"}
          </span>
        ) : null}
      </div>

      {/* Live Standings Bars */}
      <div className="mt-4 space-y-2.5">
        {rankedDrivers.map((item, idx) => {
          const pct =
            totalVotes > 0 ? Math.round((item.count / totalVotes) * 100) : 0;
          const isMine = myVote === item.driverId;
          return (
            <div key={item.driverId} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-4 font-mono text-[11px] font-black text-f1-text-muted">
                    {idx + 1}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span
                    className={cn(
                      "font-display font-bold",
                      isMine ? "text-f1-red" : "text-f1-text"
                    )}
                  >
                    {item.name}
                    {isMine ? (isKo ? " (내 선택)" : " (You)") : ""}
                  </span>
                </div>
                <span className="font-mono text-xs font-black text-f1-text tabular-nums">
                  {pct}%{" "}
                  <span className="font-normal text-f1-text-muted">
                    ({item.count})
                  </span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-f1-bg-alt">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Vote Picker */}
      <div className="mt-5 flex flex-col gap-2 border-t border-f1-border pt-4 sm:flex-row sm:items-center">
        <select
          aria-label={isKo ? "DOTD 드라이버 선택" : "Select DOTD driver"}
          value={selectedDriver}
          onChange={(e) => setSelectedDriver(e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text focus:border-f1-red focus:outline-none"
        >
          {SEED_DRIVERS.map((d) => (
            <option key={d.id} value={d.id}>
              #{d.number} {d.name} ({d.teamName})
            </option>
          ))}
        </select>
        <Button
          variant="primary"
          size="sm"
          disabled={submitting}
          onClick={() => void handleVote()}
          className="uppercase sm:w-auto"
        >
          {myVote
            ? isKo
              ? "투표 변경"
              : "Update Vote"
            : isKo
              ? "투표하기"
              : "Cast Vote"}
        </Button>
      </div>

      {message ? (
        <p className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          {message}
        </p>
      ) : null}
    </Card>
  );
}
