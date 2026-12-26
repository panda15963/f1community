"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { PlanBadge } from "@/components/common/PlanBadge";
import { hasSupabaseEnv, hasTossClientEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { updateUserPlan } from "@/features/auth/services/authService";
import type {
  BillingCycle,
  MembershipPlanId,
} from "@/features/auth/types/auth";
import {
  formatKrw,
  formatUsdCents,
  getPlanCheckoutSpec,
  isPaidPlan,
} from "@/features/payments/constants/plans";
import { launchPaddleCheckout } from "@/lib/payments/paddleSdk";
import {
  launchTossCheckout,
  type TossPaymentMethod,
} from "@/lib/payments/tossSdk";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useTheme } from "@/stores/themeStore";
import { useUiStore } from "@/stores/uiStore";

interface PlanDefinition {
  id: MembershipPlanId;
  nameEn: string;
  nameKo: string;
  taglineEn: string;
  taglineKo: string;
  priceUsdMonthly: number;
  priceUsdYearly: number;
  priceKrwMonthly: number;
  priceKrwYearly: number;
  featuresEn: string[];
  featuresKo: string[];
  accent: "default" | "red" | "gold";
}

const PLANS: PlanDefinition[] = [
  {
    id: "free",
    nameEn: "Grandstand",
    nameKo: "그랜드스탠드",
    taglineEn: "Essential access to the F1 Community paddock.",
    taglineKo: "F1 커뮤니티의 모든 핵심 기능을 무료로 이용하세요.",
    priceUsdMonthly: 0,
    priceUsdYearly: 0,
    priceKrwMonthly: 0,
    priceKrwYearly: 0,
    featuresEn: [
      "Full Community posts, comments & likes",
      "2027 Interactive Race Calendar & .ics export",
      "Drivers, Constructors & World Circuit Map",
      "Standard Constructor Team Flair badge",
      "Grand Prix Podium Predictions",
    ],
    featuresKo: [
      "커뮤니티 게시글 작성·댓글·좋아요 전체 이용",
      "2027 월간 레이스 캘린더 & .ics 일정 내보내기",
      "드라이버·팀·전 세계 서킷 위치 지도 열람",
      "기본 응원 팀 컬러 플레어 배지",
      "그랑프리 포디움 승부 예측 참여",
    ],
    accent: "default",
  },
  {
    id: "pro",
    nameEn: "Pit Wall Pro",
    nameKo: "피트월 프로",
    taglineEn: "Built for dedicated race-weekend strategists.",
    taglineKo: "레이스 위켄드를 더 깊게 즐기는 팬을 위한 추천 플랜.",
    priceUsdMonthly: 4.99,
    priceUsdYearly: 3.99,
    priceKrwMonthly: 5900,
    priceKrwYearly: 4700,
    featuresEn: [
      "Everything in Grandstand",
      "Red PRO badge beside your nickname",
      "Ad-free paddock & race telemetry views",
      "Priority Grand Prix lights-out push alerts",
      "Custom profile photo & enhanced team flair",
      "Unlimited prediction history & season stats",
    ],
    featuresKo: [
      "그랜드스탠드 모든 혜택 포함",
      "닉네임 옆 레드 PRO 배지 상시 표시",
      "광고 없는 쾌적한 커뮤니티 & 텔레메트리 화면",
      "그랑프리 스타트 우선 푸시 알림",
      "커스텀 프로필 사진 & 확장 팀 플레어",
      "시즌 누적 승부 예측 기록 및 상세 통계",
    ],
    accent: "red",
  },
  {
    id: "vip",
    nameEn: "Paddock Club VIP",
    nameKo: "패독 클럽 VIP",
    taglineEn: "All-access supporter pass with exclusive perks.",
    taglineKo: "최상위 서포터 전용 VIP 배지와 프리미엄 혜택.",
    priceUsdMonthly: 9.99,
    priceUsdYearly: 7.99,
    priceKrwMonthly: 11900,
    priceKrwYearly: 9500,
    featuresEn: [
      "Everything in Pit Wall Pro",
      "Metallic Gold VIP badge across the site",
      "Highlighted messages in Race Weekend Live Chat",
      "Early access to new F1 telemetry & app betas",
      "Exclusive season-end community polls & events",
      "Direct supporter badge on Leaderboard",
    ],
    featuresKo: [
      "피트월 프로 모든 혜택 포함",
      "전 페이지 골드 VIP 전용 배지 표시",
      "레이스 위켄드 라이브 채팅 메시지 강조",
      "신규 텔레메트리·앱 베타 기능 우선 체험",
      "VIP 전용 시즌 투표 및 커뮤니티 이벤트",
      "승부 예측 리더보드 VIP 서포터 표시",
    ],
    accent: "gold",
  },
];

interface ComparisonRow {
  labelEn: string;
  labelKo: string;
  free: string;
  pro: string;
  vip: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    labelEn: "Community Threads & Live Chat",
    labelKo: "커뮤니티 토론 & 라이브 채팅",
    free: "✓",
    pro: "✓",
    vip: "✓ Highlighted",
  },
  {
    labelEn: "2027 Race Calendar & Circuit Map",
    labelKo: "2027 캘린더 & 서킷 세계 지도",
    free: "✓",
    pro: "✓",
    vip: "✓",
  },
  {
    labelEn: "Profile Membership Badge",
    labelKo: "프로필 멤버십 배지",
    free: "—",
    pro: "PRO",
    vip: "VIP Gold",
  },
  {
    labelEn: "Ad-Free Experience",
    labelKo: "광고 제거",
    free: "—",
    pro: "✓",
    vip: "✓",
  },
  {
    labelEn: "Priority Push Race Alerts",
    labelKo: "레이스 우선 푸시 알림",
    free: "Standard",
    pro: "Priority",
    vip: "Priority+",
  },
  {
    labelEn: "Spotify Paddock Radio & SDK",
    labelKo: "Spotify 패독 라디오 & SDK",
    free: "✓",
    pro: "✓",
    vip: "✓",
  },
  {
    labelEn: "Early Beta Feature Access",
    labelKo: "신규 기능 베타 우선 체험",
    free: "—",
    pro: "—",
    vip: "✓",
  },
];

const FAQ_ITEMS = [
  {
    qEn: "Can I switch or cancel my plan anytime?",
    qKo: "요금제는 언제든지 변경하거나 해지할 수 있나요?",
    aEn: "Yes. You can upgrade, downgrade, or return to the Free Grandstand tier at any time directly from this page or My Paddock.",
    aKo: "네, 언제든 이 페이지나 마이페이지에서 상위 플랜으로 업그레이드하거나 무료(그랜드스탠드) 플랜으로 자유롭게 변경할 수 있습니다.",
  },
  {
    qEn: "Where does my PRO or VIP badge appear?",
    qKo: "PRO / VIP 배지는 어디에 표시되나요?",
    aEn: "Your membership badge is saved to your Supabase profile and immediately displays in the top navigation bar, account menu, and My Paddock badge preview.",
    aKo: "선택한 플랜은 Supabase 프로필 DB에 저장되며 상단 헤더, 계정 드롭다운, 마이페이지 배지 미리보기에 즉시 반영됩니다.",
  },
  {
    qEn: "Does my plan sync across web, PWA, and mobile app?",
    qKo: "웹, PWA, 모바일 앱 모두에서 멤버십이 연동되나요?",
    aEn: "Yes. Because your membership is linked to your account in Supabase, signing in on any device automatically activates your plan.",
    aKo: "네, Supabase 계정에 연동되므로 PC 웹, 설치형 PWA, Android/iOS 앱 어디서 로그인해도 동일한 멤버십이 유지됩니다.",
  },
  {
    qEn: "Which payment methods are supported?",
    qKo: "어떤 결제 수단을 지원하나요?",
    aEn: "South Korea users pay in KRW via Toss Payments (Korean cards, KakaoPay, TossPay, NaverPay, Bank Transfer). International users pay in USD via Paddle (Visa, Mastercard, Apple Pay, Google Pay, PayPal).",
    aKo: "한국 사용자는 토스페이먼츠(KRW · 국내 카드, 카카오페이, 토스페이, 네이버페이, 계좌이체)로, 해외 사용자는 Paddle(USD · Visa/Mastercard, Apple Pay, Google Pay, PayPal)로 자동 분기 결제됩니다.",
  },
];

interface PricingViewProps {
  paddleReady?: boolean;
}

export function PricingView({ paddleReady = false }: PricingViewProps) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const { resolvedTheme } = useTheme();
  const { user, isAuthenticated, setUser } = useAuth();
  const { openAuthModal } = useUiStore();

  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    user?.billingCycle ?? "yearly"
  );
  const [checkoutRegion, setCheckoutRegion] = useState<"kr" | "global">(
    locale === "ko" ? "kr" : "global"
  );
  const [pendingPlan, setPendingPlan] = useState<PlanDefinition | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<TossPaymentMethod>("CARD");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Sync default payment gateway to verified IP region (/api/geo): Korea -> Toss (KRW), Overseas -> Paddle Billing (USD)
  useEffect(() => {
    let active = true;
    fetch("/api/geo", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isKorea?: boolean } | null) => {
        if (!active || !data || typeof data.isKorea !== "boolean") return;
        setCheckoutRegion(data.isKorea ? "kr" : "global");
      })
      .catch(() => {
        // Keep locale-based default
      });
    return () => {
      active = false;
    };
  }, []);

  const currentPlanId: MembershipPlanId = user?.plan ?? "free";

  const formatPrice = (plan: PlanDefinition) => {
    if (checkoutRegion === "kr") {
      const amount =
        billingCycle === "yearly" ? plan.priceKrwYearly : plan.priceKrwMonthly;
      return `₩${amount.toLocaleString("ko-KR")}`;
    }
    const amount =
      billingCycle === "yearly" ? plan.priceUsdYearly : plan.priceUsdMonthly;
    return amount === 0 ? "$0" : `$${amount.toFixed(2)}`;
  };

  const handleSelectPlanClick = (plan: PlanDefinition) => {
    setFeedback(null);
    if (hasSupabaseEnv() && !isAuthenticated) {
      openAuthModal("login");
      return;
    }
    setPendingPlan(plan);
  };

  const tossReady = hasTossClientEnv();

  const handleConfirmPlan = async () => {
    if (!pendingPlan) return;
    setSubmitting(true);
    setFeedback(null);

    if (!hasSupabaseEnv()) {
      setSubmitting(false);
      setPendingPlan(null);
      setFeedback({ type: "success", text: t.pricing.updatedSuccess });
      return;
    }

    // Paid PRO / VIP plans: Korea -> Toss Payments (KRW), Global -> Paddle Billing (USD)
    if (isPaidPlan(pendingPlan.id) && checkoutRegion === "global" && paddleReady) {
      try {
        const res = await fetch("/api/payments/paddle/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            plan: pendingPlan.id,
            billingCycle,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          transactionId?: string;
          orderId?: string;
          clientToken?: string;
          environment?: "sandbox" | "production";
          customerEmail?: string;
          error?: string;
        };
        if (
          !res.ok ||
          !data.transactionId ||
          !data.orderId ||
          !data.clientToken
        ) {
          setSubmitting(false);
          setFeedback({
            type: "error",
            text:
              data.error ??
              (locale === "ko"
                ? "글로벌 결제창 생성에 실패했습니다."
                : "Failed to start Paddle checkout."),
          });
          return;
        }

        const origin = window.location.origin;
        await launchPaddleCheckout({
          environment: data.environment ?? "sandbox",
          clientToken: data.clientToken,
          transactionId: data.transactionId,
          customerEmail: data.customerEmail,
          successUrl: `${origin}/pricing/success?provider=paddle&orderId=${encodeURIComponent(data.orderId)}`,
          theme: resolvedTheme,
          locale,
        });
        setPendingPlan(null);
        setSubmitting(false);
        return;
      } catch (err) {
        setSubmitting(false);
        setFeedback({
          type: "error",
          text:
            err instanceof Error
              ? err.message
              : "Could not open Paddle global checkout.",
        });
        return;
      }
    }

    if (isPaidPlan(pendingPlan.id) && checkoutRegion === "kr" && tossReady) {
      try {
        const prepareRes = await fetch("/api/payments/toss/prepare", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            plan: pendingPlan.id,
            billingCycle,
          }),
        });

        const prepareData = (await prepareRes.json().catch(() => ({}))) as {
          clientKey?: string;
          orderId?: string;
          orderName?: string;
          amount?: number;
          customerKey?: string;
          customerEmail?: string;
          customerName?: string;
          error?: string;
        };

        if (
          !prepareRes.ok ||
          !prepareData.clientKey ||
          !prepareData.orderId ||
          !prepareData.orderName ||
          !prepareData.amount ||
          !prepareData.customerKey
        ) {
          setSubmitting(false);
          setFeedback({
            type: "error",
            text:
              prepareData.error ??
              (locale === "ko"
                ? "결제 준비 요청에 실패했습니다."
                : "Failed to prepare Toss Payments checkout."),
          });
          return;
        }

        if (prepareData.clientKey.includes("_gck_")) {
          setSubmitting(false);
          setFeedback({
            type: "error",
            text:
              locale === "ko"
                ? "결제위젯 키(test_gck_...)가 입력되어 있습니다. 토스 개발자센터의 'API 개별 연동 키'(test_ck_... / test_sk_...)로 교체한 뒤 서버를 재시작해 주세요."
                : "Widget key (gck) detected. Please replace NEXT_PUBLIC_TOSS_CLIENT_KEY / TOSS_SECRET_KEY with API Individual Integration keys (ck / sk) and restart.",
          });
          return;
        }

        const origin = window.location.origin;
        await launchTossCheckout({
          clientKey: prepareData.clientKey,
          customerKey: prepareData.customerKey,
          method: paymentMethod,
          amount: prepareData.amount,
          orderId: prepareData.orderId,
          orderName: prepareData.orderName,
          customerEmail: prepareData.customerEmail,
          customerName: prepareData.customerName,
          successUrl: `${origin}/pricing/success`,
          failUrl: `${origin}/pricing/fail`,
        });
        setSubmitting(false);
        return;
      } catch (err) {
        const tossErr = err as { code?: string; message?: string } | null;
        if (tossErr?.code === "USER_CANCEL" || tossErr?.code === "PAY_PROCESS_CANCELED") {
          setSubmitting(false);
          setFeedback({
            type: "error",
            text:
              locale === "ko"
                ? "결제가 취소되었습니다."
                : "Payment was canceled.",
          });
          return;
        }
        const rawMessage =
          err instanceof Error && err.message
            ? err.message
            : typeof tossErr?.message === "string" && tossErr.message
              ? tossErr.code
                ? `[${tossErr.code}] ${tossErr.message}`
                : tossErr.message
              : locale === "ko"
                ? "토스페이먼츠 결제창을 열지 못했습니다."
                : "Could not open Toss Payments checkout.";
        setSubmitting(false);
        setFeedback({ type: "error", text: rawMessage });
        return;
      }
    }

    // Free downgrade OR preview mode when Toss keys are not configured yet
    const result = await updateUserPlan({
      plan: pendingPlan.id,
      billingCycle,
    });
    setSubmitting(false);

    if (result.error) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    if (result.data) {
      setUser(result.data);
    }
    setPendingPlan(null);
    setFeedback({ type: "success", text: t.pricing.updatedSuccess });
    router.refresh();
  };

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow={t.pricing.eyebrow}
        title={t.pricing.title}
        description={t.pricing.description}
        actions={
          <div className="inline-flex items-center rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={cn(
                "cursor-pointer rounded-md px-3.5 py-1.5 transition-colors",
                billingCycle === "monthly"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {t.pricing.monthly}
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("yearly")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 transition-colors",
                billingCycle === "yearly"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              <span>{t.pricing.yearly}</span>
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 font-mono text-[10px] font-black",
                  billingCycle === "yearly"
                    ? "bg-black/25 text-white"
                    : "bg-f1-red/15 text-f1-red"
                )}
              >
                {t.pricing.saveBadge}
              </span>
            </button>
          </div>
        }
      />

      {/* Preview Mode Notice & Feedback */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-f1-border bg-f1-bg-alt px-4 py-2.5 text-xs text-f1-text-secondary">
          <span>ℹ️ {t.pricing.previewModeNote}</span>
          {isAuthenticated ? (
            <span className="inline-flex items-center gap-1.5 font-display font-bold text-f1-text">
              {t.pricing.currentMembershipLabel}:
              <PlanBadge plan={currentPlanId} showFree />
            </span>
          ) : null}
        </div>

        {feedback ? (
          <div
            className={cn(
              "rounded-lg border px-4 py-3 text-xs font-semibold",
              feedback.type === "success"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "border-f1-red/40 bg-f1-red/10 text-f1-red"
            )}
          >
            {feedback.text}
          </div>
        ) : null}
      </div>

      {/* 3 Tier Cards */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = isAuthenticated && currentPlanId === plan.id;
          const isPro = plan.accent === "red";
          const isVip = plan.accent === "gold";
          const features = locale === "ko" ? plan.featuresKo : plan.featuresEn;

          return (
            <Card
              key={plan.id}
              variant={isPro ? "red" : "default"}
              className={cn(
                "relative flex flex-col justify-between p-6 transition-colors",
                isVip
                  ? "border-amber-500/50 bg-gradient-to-b from-amber-500/[0.06] to-f1-surface"
                  : ""
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-xl font-black tracking-tight text-f1-text uppercase">
                      {locale === "ko" ? plan.nameKo : plan.nameEn}
                    </h2>
                    <PlanBadge plan={plan.id} compact />
                  </div>

                  {isPro ? (
                    <span className="rounded bg-f1-red px-2 py-0.5 font-mono text-[10px] font-black tracking-wider text-white uppercase">
                      {t.pricing.mostPopular}
                    </span>
                  ) : isVip ? (
                    <span className="rounded border border-amber-400/50 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-black tracking-wider text-amber-500 uppercase dark:text-amber-300">
                      {t.pricing.vipTier}
                    </span>
                  ) : null}
                </div>

                <p className="mt-1.5 text-xs text-f1-text-secondary">
                  {locale === "ko" ? plan.taglineKo : plan.taglineEn}
                </p>

                <div className="mt-5 flex items-baseline gap-1.5 border-b border-f1-border pb-5">
                  <span className="font-mono text-3xl font-black tracking-tight text-f1-text tabular-nums sm:text-4xl">
                    {formatPrice(plan)}
                  </span>
                  <span className="font-mono text-xs font-semibold text-f1-text-muted">
                    {t.pricing.perMonth}
                  </span>
                  {billingCycle === "yearly" && plan.priceUsdYearly > 0 ? (
                    <span className="ml-auto font-mono text-[11px] text-f1-text-muted">
                      {t.pricing.billedYearly}
                    </span>
                  ) : null}
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-f1-text-secondary">
                  {features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          "mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-black",
                          isVip
                            ? "bg-amber-500/20 text-amber-500 dark:text-amber-300"
                            : isPro
                              ? "bg-f1-red/15 text-f1-red"
                              : "bg-f1-chip text-f1-text"
                        )}
                      >
                        ✓
                      </span>
                      <span className="leading-snug">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-4">
                {isCurrent ? (
                  <div className="flex w-full items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-500/10 py-2.5 font-display text-xs font-black tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                    ✓ {t.pricing.currentPlan}
                  </div>
                ) : (
                  <Button
                    variant={isPro ? "primary" : "secondary"}
                    onClick={() => handleSelectPlanClick(plan)}
                    className={cn(
                      "w-full py-2.5 uppercase",
                      isVip
                        ? "border-amber-500/60 text-amber-600 hover:border-amber-400 hover:bg-amber-500/15 dark:text-amber-300"
                        : ""
                    )}
                  >
                    {!isAuthenticated && hasSupabaseEnv()
                      ? t.pricing.signInToUpgrade
                      : isAuthenticated
                        ? t.pricing.switchPlan
                        : t.pricing.selectPlan}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </section>

      {/* Feature Comparison Matrix */}
      <section>
        <Card variant="default" className="overflow-hidden p-0">
          <div className="border-b border-f1-border bg-f1-bg-alt px-5 py-4">
            <h2 className="font-display text-lg font-black tracking-tight text-f1-text uppercase">
              {t.pricing.compareTitle}
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-f1-border bg-f1-surface text-xs font-bold tracking-wider text-f1-text-muted uppercase">
                  <th className="px-5 py-3">{t.pricing.compareFeature}</th>
                  <th className="px-4 py-3 text-center">Grandstand</th>
                  <th className="px-4 py-3 text-center text-f1-red">
                    Pit Wall Pro
                  </th>
                  <th className="px-4 py-3 text-center text-amber-500 dark:text-amber-300">
                    Paddock Club VIP
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-f1-border">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.labelEn}
                    className="transition-colors hover:bg-f1-surface-hover"
                  >
                    <td className="px-5 py-3 font-medium text-f1-text">
                      {locale === "ko" ? row.labelKo : row.labelEn}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-xs text-f1-text-secondary">
                      {row.free}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-xs font-bold text-f1-red">
                      {row.pro}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-xs font-bold text-amber-600 dark:text-amber-300">
                      {row.vip}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* FAQ Section */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <span className="inline-block h-5 w-1.5 bg-f1-red" />
          <h2 className="font-display text-lg font-black tracking-wide text-f1-text uppercase">
            {t.pricing.faqTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <Card key={item.qEn} variant="default" className="p-0">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left"
                >
                  <span className="font-display text-sm font-bold text-f1-text">
                    {locale === "ko" ? item.qKo : item.qEn}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-f1-red">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen ? (
                  <div className="border-t border-f1-border px-5 py-3.5 text-xs leading-relaxed text-f1-text-secondary">
                    {locale === "ko" ? item.aKo : item.aEn}
                  </div>
                ) : null}
              </Card>
            );
          })}
        </div>
      </section>

      {/* Plan Confirmation Modal */}
      {pendingPlan ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => !submitting && setPendingPlan(null)}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-tr-2xl rounded-b-xl rounded-tl-md border border-f1-border bg-f1-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b-2 border-f1-red bg-f1-bg-alt px-5 py-4 text-f1-text transition-colors dark:bg-f1-carbon dark:text-white">
              <div className="font-mono text-[10px] font-bold tracking-[0.2em] text-f1-text-muted uppercase dark:text-zinc-400">
                {t.pricing.eyebrow}
              </div>
              <h3
                id="plan-confirm-title"
                className="mt-1 font-display text-base font-black uppercase"
              >
                {t.pricing.confirmTitle}
              </h3>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between rounded-lg border border-f1-border bg-f1-bg-alt px-4 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-black text-f1-text">
                      {locale === "ko" ? pendingPlan.nameKo : pendingPlan.nameEn}
                    </span>
                    <PlanBadge plan={pendingPlan.id} compact showFree />
                  </div>
                  <div className="mt-0.5 text-[11px] text-f1-text-muted">
                    {billingCycle === "yearly"
                      ? t.pricing.yearly
                      : t.pricing.monthly}
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-base font-black text-f1-text">
                    {isPaidPlan(pendingPlan.id)
                      ? checkoutRegion === "kr"
                        ? formatKrw(
                            getPlanCheckoutSpec(pendingPlan.id, billingCycle).amount
                          )
                        : formatUsdCents(
                            getPlanCheckoutSpec(pendingPlan.id, billingCycle)
                              .amountUsdCents
                          )
                      : formatPrice(pendingPlan)}
                  </div>
                  <div className="text-[10px] text-f1-text-muted">
                    {isPaidPlan(pendingPlan.id)
                      ? billingCycle === "yearly"
                        ? locale === "ko"
                          ? "연 1회 결제"
                          : "Billed yearly"
                        : locale === "ko"
                          ? "월 1회 결제"
                          : "Billed monthly"
                      : locale === "ko"
                        ? "무료 플랜"
                        : "Free tier"}
                  </div>
                </div>
              </div>

              {isPaidPlan(pendingPlan.id) ? (
                <div className="space-y-3">
                  {/* Region / Currency Gateway Switcher (auto-detected via /api/geo) */}
                  <div className="space-y-1.5">
                    <p className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                      {locale === "ko" ? "결제 지역 / 통화" : "Payment Region & Currency"}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCheckoutRegion("kr")}
                        className={cn(
                          "cursor-pointer rounded-md border px-3 py-2 font-display text-xs font-bold transition-colors",
                          checkoutRegion === "kr"
                            ? "border-f1-red bg-f1-red/10 text-f1-red"
                            : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                        )}
                      >
                        🇰🇷 한국 (KRW · 토스)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckoutRegion("global")}
                        className={cn(
                          "cursor-pointer rounded-md border px-3 py-2 font-display text-xs font-bold transition-colors",
                          checkoutRegion === "global"
                            ? "border-f1-red bg-f1-red/10 text-f1-red"
                            : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                        )}
                      >
                        🌍 Global (USD)
                      </button>
                    </div>
                  </div>

                  {checkoutRegion === "kr" ? (
                    <div className="space-y-2">
                      <p className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                        {locale === "ko"
                          ? "토스페이먼츠 결제 수단"
                          : "Toss Payment Method"}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            {
                              id: "CARD",
                              label:
                                locale === "ko"
                                  ? "카드 · 간편결제"
                                  : "Card / EasyPay",
                            },
                            {
                              id: "TRANSFER",
                              label:
                                locale === "ko" ? "계좌이체" : "Bank Transfer",
                            },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPaymentMethod(opt.id)}
                            className={cn(
                              "cursor-pointer rounded-md border px-3 py-2 font-display text-xs font-bold transition-colors",
                              paymentMethod === opt.id
                                ? "border-f1-red bg-f1-red/10 text-f1-red"
                                : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      {!tossReady ? (
                        <p className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-700 dark:text-amber-300">
                          {locale === "ko"
                            ? ".env.local에 NEXT_PUBLIC_TOSS_CLIENT_KEY와 TOSS_SECRET_KEY를 추가하면 실제 토스페이먼츠 결제창이 열립니다. 현재는 체험 모드로 플랜만 전환됩니다."
                            : "Add NEXT_PUBLIC_TOSS_CLIENT_KEY and TOSS_SECRET_KEY in .env.local to launch Toss Payments checkout. Running in preview switch mode."}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2.5 text-[11px] leading-relaxed text-f1-text-secondary">
                        <div className="font-display font-bold text-f1-text">
                          Paddle Global Checkout (USD)
                        </div>
                        <p className="mt-0.5">
                          {locale === "ko"
                            ? "해외 Visa/Mastercard · Apple Pay · Google Pay · PayPal 및 글로벌 부가세(VAT) 자동 처리 지원"
                            : "Supports Visa/Mastercard, Apple Pay, Google Pay, PayPal & automatic global VAT."}
                        </p>
                      </div>
                      {!paddleReady ? (
                        <p className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-700 dark:text-amber-300">
                          {locale === "ko"
                            ? "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN, PADDLE_API_KEY 및 Price ID를 설정하면 실제 글로벌 결제창이 열립니다. 현재는 체험 모드로 플랜만 전환됩니다."
                            : "Add NEXT_PUBLIC_PADDLE_CLIENT_TOKEN, PADDLE_API_KEY & Price IDs to launch Paddle checkout. Running in preview switch mode."}
                        </p>
                      ) : null}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-f1-text-secondary">
                  {locale === "ko"
                    ? "무료 그랜드스탠드 플랜으로 즉시 전환됩니다. 기존 결제 내역과 영수증은 마이페이지에서 계속 확인하실 수 있습니다."
                    : "Switch back to the free Grandstand tier immediately. Past receipts remain available in My Paddock."}
                </p>
              )}

              {feedback?.type === "error" ? (
                <div className="rounded-md border border-f1-red/50 bg-f1-red/10 px-3 py-2 text-xs font-medium text-f1-red">
                  {feedback.text}
                </div>
              ) : null}

              <div className="flex items-center gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={submitting}
                  onClick={() => void handleConfirmPlan()}
                  className="flex-1 uppercase"
                >
                  {submitting
                    ? t.pricing.updating
                    : isPaidPlan(pendingPlan.id) &&
                        checkoutRegion === "kr" &&
                        tossReady
                      ? locale === "ko"
                        ? "토스페이먼츠로 결제하기"
                        : "Pay with Toss Payments"
                      : isPaidPlan(pendingPlan.id) &&
                          checkoutRegion === "global" &&
                          paddleReady
                        ? locale === "ko"
                          ? "글로벌 결제하기 (Paddle · USD)"
                          : "Pay with Paddle (Card / PayPal)"
                        : t.pricing.confirmButton}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={submitting}
                  onClick={() => setPendingPlan(null)}
                  className="uppercase"
                >
                  {t.pricing.cancelButton}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
