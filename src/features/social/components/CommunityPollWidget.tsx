"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Card } from "@/components/common/Card";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ROUTES } from "@/lib/constants/routes";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import {
  castCommunityPollVote,
  getActiveCommunityPolls,
  type CommunityPoll,
} from "../services/pollService";

interface CommunityPollWidgetProps {
  /** "compact" shows one poll with prev/next pager (sidebar); "grid" shows all active polls */
  mode?: "compact" | "grid";
}

function applyOptimisticVote(
  poll: CommunityPoll,
  optionId: string
): CommunityPoll {
  const prevOption = poll.myVoteOptionId;
  if (prevOption === optionId) return poll;

  const nextCounts = { ...poll.counts };
  let nextTotal = poll.totalVotes;

  if (prevOption && prevOption in nextCounts) {
    nextCounts[prevOption] = Math.max(0, nextCounts[prevOption] - 1);
    nextTotal = Math.max(0, nextTotal - 1);
  }

  nextCounts[optionId] = (nextCounts[optionId] ?? 0) + 1;
  nextTotal += 1;

  return {
    ...poll,
    counts: nextCounts,
    totalVotes: nextTotal,
    myVoteOptionId: optionId,
  };
}

export function CommunityPollWidget({
  mode = "compact",
}: CommunityPollWidgetProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const { isAuthenticated } = useAuth();
  const { openAuthModal } = useUiStore();

  const [polls, setPolls] = useState<CommunityPoll[]>([]);
  const [dbBacked, setDbBacked] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [votingPollId, setVotingPollId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);

  const loadPolls = useCallback(async () => {
    const res = await getActiveCommunityPolls();
    setPolls(res.polls);
    setDbBacked(res.dbBacked);
  }, []);

  useEffect(() => {
    let active = true;
    void getActiveCommunityPolls().then((res) => {
      if (!active) return;
      setPolls(res.polls);
      setDbBacked(res.dbBacked);
    });

    if (!hasSupabaseEnv()) {
      return () => {
        active = false;
      };
    }

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("community-polls-live", {
        config: { broadcast: { self: false } },
      })
      .on("broadcast", { event: "poll_voted" }, () => {
        if (active) void loadPolls();
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      active = false;
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [loadPolls]);

  const handleVote = async (poll: CommunityPoll, optionId: string) => {
    setNotice(null);
    if (hasSupabaseEnv() && dbBacked && !isAuthenticated) {
      openAuthModal("login");
      return;
    }

    const previous = polls;
    setPolls((prev) =>
      prev.map((item) =>
        item.id === poll.id ? applyOptimisticVote(item, optionId) : item
      )
    );
    setVotingPollId(poll.id);

    const res = await castCommunityPollVote(poll.id, optionId);
    setVotingPollId(null);

    if (res.error === "AUTH_REQUIRED") {
      setPolls(previous);
      openAuthModal("login");
      return;
    }

    if (res.error) {
      setPolls(previous);
      setNotice(
        isKo
          ? "투표 저장에 실패했습니다. 잠시 후 다시 시도해 주세요."
          : "Failed to save vote. Please try again."
      );
      return;
    }

    if (res.data?.savedToDb) {
      void loadPolls();
      if (channelRef.current) {
        void channelRef.current.send({
          type: "broadcast",
          event: "poll_voted",
          payload: { pollId: poll.id },
        });
      }
    }
  };

  if (polls.length === 0) {
    return (
      <Card variant="red" className="p-5">
        <div className="h-36 animate-pulse rounded-lg bg-f1-bg-alt" />
      </Card>
    );
  }

  const renderPollCard = (poll: CommunityPoll, showPager: boolean) => {
    const isBusy = votingPollId === poll.id;
    return (
      <Card key={poll.id} variant="red" className="flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-display text-xs font-bold tracking-wider text-f1-red uppercase">
              <span className="f1-live-dot h-2 w-2 rounded-full bg-f1-red" />
              <span>{isKo ? "실시간 팬 투표" : t.community.pollEyebrow}</span>
            </div>
            {showPager && polls.length > 1 ? (
              <div className="flex items-center gap-1 font-mono text-[10px] font-bold text-f1-text-muted">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (prev) => (prev - 1 + polls.length) % polls.length
                    )
                  }
                  aria-label={isKo ? "이전 투표" : "Previous poll"}
                  className="cursor-pointer rounded border border-f1-border px-1.5 py-0.5 hover:border-f1-red hover:text-f1-text"
                >
                  &lsaquo;
                </button>
                <span className="px-1 tabular-nums">
                  {activeIndex + 1}/{polls.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % polls.length)
                  }
                  aria-label={isKo ? "다음 투표" : "Next poll"}
                  className="cursor-pointer rounded border border-f1-border px-1.5 py-0.5 hover:border-f1-red hover:text-f1-text"
                >
                  &rsaquo;
                </button>
              </div>
            ) : (
              <Link
                href={ROUTES.predictions}
                className="font-display text-[11px] font-bold text-f1-red hover:underline"
              >
                {t.nav.predictions} &rsaquo;
              </Link>
            )}
          </div>

          <h3 className="mt-1.5 font-display text-base font-black text-f1-text">
            {isKo ? poll.questionKo : poll.questionEn}
          </h3>

          <div className="mt-4 space-y-2.5 text-xs">
            {poll.options.map((opt) => {
              const count = poll.counts[opt.id] ?? 0;
              const pct =
                poll.totalVotes > 0
                  ? Math.round((count / poll.totalVotes) * 100)
                  : 0;
              const isSelected = poll.myVoteOptionId === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleVote(poll, opt.id)}
                  className={cn(
                    "w-full cursor-pointer rounded-lg border bg-f1-bg-alt p-2.5 text-left transition-colors disabled:opacity-60",
                    isSelected
                      ? "border-f1-red bg-f1-red/5"
                      : "border-f1-border hover:border-f1-border-strong"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 font-bold text-f1-text">
                    <span className="flex items-center gap-1.5">
                      {isSelected ? (
                        <span className="text-[10px] text-f1-red">✓</span>
                      ) : null}
                      <span>{isKo ? opt.labelKo : opt.labelEn}</span>
                    </span>
                    <span className="shrink-0 font-mono tabular-nums">
                      {pct}%
                      <span className="ml-1 text-[10px] font-normal text-f1-text-muted">
                        ({count})
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-f1-border">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: opt.color,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-f1-border pt-2.5 font-mono text-[11px]">
          <span
            className={cn(
              poll.myVoteOptionId ? "text-f1-red" : "text-f1-text-muted"
            )}
          >
            {poll.myVoteOptionId
              ? isKo
                ? "투표 완료 (클릭해 변경 가능)"
                : "Voted (click to switch)"
              : isKo
                ? "항목을 클릭해 투표하세요"
                : t.community.pollPrompt}
          </span>
          <span className="font-bold text-f1-text-secondary tabular-nums">
            {isKo
              ? `총 ${poll.totalVotes.toLocaleString()}표`
              : `${poll.totalVotes.toLocaleString()} votes`}
          </span>
        </div>
      </Card>
    );
  };

  if (mode === "grid") {
    return (
      <div className="space-y-3">
        {notice ? (
          <p className="rounded-lg border border-f1-red/40 bg-f1-red/10 px-3 py-2 text-xs text-f1-red">
            {notice}
          </p>
        ) : null}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {polls.map((poll) => renderPollCard(poll, false))}
        </div>
      </div>
    );
  }

  const currentPoll = polls[activeIndex % polls.length];
  return (
    <div className="space-y-2">
      {renderPollCard(currentPoll, true)}
      {notice ? (
        <p className="px-1 text-[11px] font-medium text-f1-red">{notice}</p>
      ) : null}
    </div>
  );
}
