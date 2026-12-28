"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/common/Card";
import { loadNotificationPrefs } from "@/lib/notifications/platformNotify";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

interface UserBadgesCardProps {
  favoriteTeamId?: string | null;
  plan?: string | null;
  postCount?: number;
  predictionPoints?: number;
  isOwnProfile?: boolean;
}

interface BadgeDef {
  id: string;
  icon: string;
  titleKo: string;
  titleEn: string;
  descKo: string;
  descEn: string;
  unlocked: boolean;
  href?: string;
}

export function UserBadgesCard({
  favoriteTeamId,
  plan,
  postCount = 0,
  predictionPoints = 0,
  isOwnProfile = false,
}: UserBadgesCardProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [localProgress, setLocalProgress] = useState({
    reactionBestMs: null as number | null,
    quizBestPct: null as number | null,
    hasFantasy: false,
    alertsEnabled: false,
  });

  useEffect(() => {
    if (!isOwnProfile || typeof window === "undefined") return;
    const timer = window.setTimeout(() => {
      try {
        const rBest = window.localStorage.getItem("f1community-reaction-best-ms");
        const qBest = window.localStorage.getItem("f1community-quiz-best-pct");
        const fantasyRaw = window.localStorage.getItem(
          "f1community-fantasy-roster-v1"
        );
        const notifyPrefs = loadNotificationPrefs();
        setLocalProgress({
          reactionBestMs: rBest ? Number(rBest) : null,
          quizBestPct: qBest ? Number(qBest) : null,
          hasFantasy: Boolean(fantasyRaw),
          alertsEnabled: notifyPrefs.enabled,
        });
      } catch {
        // ignore
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isOwnProfile]);

  const badges: BadgeDef[] = [
    {
      id: "paddock-rookie",
      icon: "🏁",
      titleKo: "패독 멤버",
      titleEn: "Paddock Member",
      descKo: "F1 Community 정식 합류",
      descEn: "Joined F1 Community",
      unlocked: true,
    },
    {
      id: "team-supporter",
      icon: "🛡️",
      titleKo: "팀 서포터",
      titleEn: "Team Supporter",
      descKo: "응원하는 컨스트럭터 팀 선택",
      descEn: "Selected a favorite F1 team",
      unlocked: Boolean(favoriteTeamId),
      href: ROUTES.profile,
    },
    {
      id: "community-voice",
      icon: "💬",
      titleKo: "패독 칼럼니스트",
      titleEn: "Paddock Voice",
      descKo: "커뮤니티 게시글 1회 이상 작성",
      descEn: "Published a community post",
      unlocked: postCount >= 1,
      href: ROUTES.community,
    },
    {
      id: "prediction-strategist",
      icon: "🎯",
      titleKo: "전략가",
      titleEn: "Race Strategist",
      descKo: "승부 예측 포인트 10점 이상 달성",
      descEn: "Earned 10+ Prediction points",
      unlocked: predictionPoints >= 10,
      href: ROUTES.predictions,
    },
    {
      id: "lights-out-ace",
      icon: "⚡",
      titleKo: "라이츠 아웃 에이스",
      titleEn: "Lights Out Ace",
      descKo: "스타트 반응속도 0.250초 미만 돌파",
      descEn: "Sub-250ms Lights Out reaction",
      unlocked:
        localProgress.reactionBestMs !== null &&
        localProgress.reactionBestMs < 250,
      href: ROUTES.arcade,
    },
    {
      id: "quiz-master",
      icon: "🧠",
      titleKo: "F1 규정 마스터",
      titleEn: "Rulebook Master",
      descKo: "F1 마스터 퀴즈 80점 이상 달성",
      descEn: "Scored 80%+ in F1 Master Quiz",
      unlocked:
        localProgress.quizBestPct !== null && localProgress.quizBestPct >= 80,
      href: ROUTES.arcade,
    },
    {
      id: "fantasy-principal",
      icon: "🏆",
      titleKo: "판타지 팀 대표",
      titleEn: "Fantasy Principal",
      descKo: "$100M 판타지 로스터 등록 완료",
      descEn: "Built a $100M F1 Fantasy roster",
      unlocked: localProgress.hasFantasy,
      href: ROUTES.fantasy,
    },
    {
      id: "paddock-club",
      icon: "👑",
      titleKo: "VIP · PRO 패독",
      titleEn: "VIP / PRO Paddock",
      descKo: "멤버십 플랜 또는 알림 구독 활성",
      descEn: "Active PRO/VIP or Alert Subscriber",
      unlocked:
        plan === "pro" || plan === "vip" || localProgress.alertsEnabled,
      href: ROUTES.pricing,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <Card variant="default" className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
            PADDOCK ACHIEVEMENTS
          </span>
          <h2 className="mt-0.5 font-display text-lg font-black text-f1-text">
            {isKo ? "활동 업적 & 패독 뱃지" : "Activity Badges & Achievements"}
          </h2>
        </div>
        <span className="rounded-full border border-f1-red/40 bg-f1-red/10 px-3 py-1 font-mono text-xs font-black text-f1-red">
          {unlockedCount} / {badges.length} {isKo ? "해금" : "UNLOCKED"}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {badges.map((badge) => {
          const inner = (
            <div
              className={cn(
                "flex h-full flex-col justify-between rounded-xl border p-3 transition-all",
                badge.unlocked
                  ? "border-f1-red/40 bg-gradient-to-br from-f1-red/[0.06] via-f1-surface to-f1-surface shadow-xs"
                  : "border-f1-border bg-f1-bg-alt/60 opacity-55 grayscale"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl" aria-hidden="true">
                  {badge.icon}
                </span>
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 font-mono text-[9px] font-black uppercase",
                    badge.unlocked
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-f1-chip text-f1-text-muted"
                  )}
                >
                  {badge.unlocked
                    ? isKo
                      ? "획득"
                      : "DONE"
                    : isKo
                      ? "미획득"
                      : "LOCKED"}
                </span>
              </div>
              <div className="mt-2">
                <div className="font-display text-xs font-black text-f1-text">
                  {isKo ? badge.titleKo : badge.titleEn}
                </div>
                <p className="mt-0.5 text-[10px] leading-snug text-f1-text-secondary">
                  {isKo ? badge.descKo : badge.descEn}
                </p>
              </div>
            </div>
          );

          return badge.href && !badge.unlocked && isOwnProfile ? (
            <Link key={badge.id} href={badge.href} className="block hover:opacity-90">
              {inner}
            </Link>
          ) : (
            <div key={badge.id}>{inner}</div>
          );
        })}
      </div>
    </Card>
  );
}
