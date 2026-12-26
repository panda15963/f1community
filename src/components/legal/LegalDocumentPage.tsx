"use client";

import Link from "next/link";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

export type LegalDocKind = "terms" | "privacy" | "refund";

interface LegalSection {
  headingKo: string;
  headingEn: string;
  bodyKo: string[];
  bodyEn: string[];
}

const LEGAL_DOCS: Record<
  LegalDocKind,
  {
    eyebrowKo: string;
    eyebrowEn: string;
    titleKo: string;
    titleEn: string;
    subtitleKo: string;
    subtitleEn: string;
    updatedAt: string;
    sections: LegalSection[];
  }
> = {
  terms: {
    eyebrowKo: "LEGAL · TERMS OF SERVICE",
    eyebrowEn: "LEGAL · TERMS OF SERVICE",
    titleKo: "이용약관",
    titleEn: "Terms of Service",
    subtitleKo:
      "F1 Community 서비스 이용 조건, 회원 권리 및 커뮤니티 운영 기준을 안내합니다.",
    subtitleEn:
      "Terms governing use of F1 Community, member rights, and community standards.",
    updatedAt: "2026-12-26",
    sections: [
      {
        headingKo: "1. 서비스 개요 및 비공식 팬 커뮤니티 고지",
        headingEn: "1. Service Overview & Unofficial Fan Community Notice",
        bodyKo: [
          "F1 Community(이하 '서비스')는 포뮬러 1 팬을 위한 경기 일정, 순위, 서킷 정보, 승부 예측 및 커뮤니티 기능을 제공하는 독립적인 팬 플랫폼입니다.",
          "본 서비스는 Formula One World Championship Limited, FIA 또는 소속 F1 팀과 공식 제휴·후원 관계가 없는 비공식 팬 커뮤니티입니다.",
        ],
        bodyEn: [
          "F1 Community ('the Service') is an independent fan platform offering race calendars, standings, circuit telemetry, race predictions, and community discussions.",
          "The Service is an unofficial fan community and is not affiliated with, endorsed by, or sponsored by Formula One World Championship Limited, the FIA, or any Formula 1 team.",
        ],
      },
      {
        headingKo: "2. 회원 계정 및 보안 책임",
        headingEn: "2. Member Accounts & Security",
        bodyKo: [
          "회원은 정확한 이메일 정보로 가입해야 하며 계정 비밀번호 및 로그인 수단을 안전하게 관리할 책임이 있습니다.",
          "타인의 계정을 도용하거나 자동화 도구를 이용해 서비스를 방해하는 행위는 금지되며 사전 통지 없이 이용이 제한될 수 있습니다.",
        ],
        bodyEn: [
          "Members must register with valid email credentials and are responsible for keeping their passwords and login methods secure.",
          "Account impersonation, automated scraping, or disrupting service operations is prohibited and may result in suspension.",
        ],
      },
      {
        headingKo: "3. 커뮤니티 콘텐츠(UGC) 운영 정책",
        headingEn: "3. Community Content & Moderation Policy",
        bodyKo: [
          "게시글, 댓글, 라이브 레이스 채팅 등 회원이 작성한 콘텐츠의 저작권 및 법적 책임은 작성자 본인에게 있습니다.",
          "욕설·혐오 표현, 개인정보 노출, 불법 광고/스팸, 저작권 침해 콘텐츠는 신고 접수 또는 관리자 판단에 따라 사전 예고 없이 삭제되거나 계정이 제재될 수 있습니다.",
        ],
        bodyEn: [
          "Authors retain responsibility for posts, comments, and live race chat messages submitted to the Service.",
          "Hate speech, harassment, doxxing, spam, or copyright-infringing content may be removed upon user report or moderator review, and repeat offenders may be banned.",
        ],
      },
      {
        headingKo: "4. 유료 멤버십 및 결제",
        headingEn: "4. Paid Memberships & Billing",
        bodyKo: [
          "유료 멤버십(Pit Wall PRO, Paddock Club VIP)의 요금, 혜택 및 결제 주기는 요금제(/pricing) 페이지에 명시된 기준을 따릅니다.",
          "국내 결제는 토스페이먼츠(KRW), 해외 결제는 Paddle(USD, Merchant of Record)을 통해 안전하게 처리되며 환불 기준은 별도의 환불정책(/refund)을 따릅니다.",
        ],
        bodyEn: [
          "Pricing, perks, and billing intervals for paid memberships (Pit Wall PRO, Paddock Club VIP) are listed on the Pricing (/pricing) page.",
          "Korean payments are processed via Toss Payments (KRW) and international payments via Paddle (USD, Merchant of Record). Refunds are governed by our Refund Policy (/refund).",
        ],
      },
      {
        headingKo: "5. 문의 및 운영자 연락처",
        headingEn: "5. Contact",
        bodyKo: [
          "서비스 이용 및 약관 관련 문의는 seok7521@gmail.com 으로 연락해 주세요.",
        ],
        bodyEn: [
          "For questions regarding these Terms, contact seok7521@gmail.com.",
        ],
      },
    ],
  },
  privacy: {
    eyebrowKo: "LEGAL · PRIVACY POLICY",
    eyebrowEn: "LEGAL · PRIVACY POLICY",
    titleKo: "개인정보처리방침",
    titleEn: "Privacy Policy",
    subtitleKo:
      "F1 Community가 수집하는 개인정보 항목, 이용 목적, 보관 기간 및 회원 탈퇴·삭제 권리를 안내합니다.",
    subtitleEn:
      "How F1 Community collects, uses, stores, and deletes your personal data.",
    updatedAt: "2026-12-26",
    sections: [
      {
        headingKo: "1. 수집하는 개인정보 항목",
        headingEn: "1. Information We Collect",
        bodyKo: [
          "회원가입 및 프로필 관리: 이메일 주소, 닉네임, 프로필 이미지(선택), 응원 팀 플레어(선택), 소셜 로그인 식별자(Google/Kakao 등).",
          "커뮤니티·예측 활동: 작성한 게시글·댓글·라이브 채팅, 승부 예측 기록, 북마크, 알림 내역, 웹 푸시 구독 토큰(동의 시).",
          "결제 처리: 주문번호, 상품명, 결제 금액/통화, 결제 상태, 영수증 URL(카드 번호 등 민감 결제 정보는 토스페이먼츠 및 Paddle이 직접 처리하며 당사 서버에 저장하지 않습니다).",
        ],
        bodyEn: [
          "Account & Profile: email address, nickname, optional avatar URL, favorite team flair, and OAuth provider identifiers (e.g., Google, Kakao).",
          "Community & Predictions: posts, comments, live chat messages, race predictions, bookmarks, notifications, and opt-in Web Push endpoints.",
          "Billing Metadata: order ID, plan name, amount/currency, payment status, and receipt URL. Sensitive payment card details are handled directly by Toss Payments or Paddle and are never stored on our servers.",
        ],
      },
      {
        headingKo: "2. 개인정보 이용 목적",
        headingEn: "2. How We Use Information",
        bodyKo: [
          "회원 식별, 로그인 보안 및 계정 복구, 커뮤니티·예측 기능 제공, 유료 멤버십 권한 부여 및 영수증·환불 처리, 스팸·부정 이용 방지 및 서비스 품질 개선에 사용됩니다.",
        ],
        bodyEn: [
          "Data is used strictly for authentication, account security, community and prediction features, paid plan fulfillment and receipts, abuse prevention, and service reliability.",
        ],
      },
      {
        headingKo: "3. 외부 서비스 위탁 및 처리자",
        headingEn: "3. Third-Party Processors",
        bodyKo: [
          "인증 및 데이터베이스 호스팅: Supabase Inc.",
          "웹 호스팅 및 방문 통계: Vercel Inc. (Vercel Web Analytics)",
          "결제 처리: 토스페이먼츠(국내 KRW), Paddle.com Market Ltd.(해외 USD)",
          "지도·미디어 연동(사용자 이용 시): Google Maps API, Spotify Web API, OpenF1 / Open-Meteo",
        ],
        bodyEn: [
          "Authentication & Database: Supabase Inc.",
          "Hosting & Privacy-Friendly Analytics: Vercel Inc.",
          "Payments: Toss Payments (KRW) and Paddle.com Market Ltd. (USD)",
          "Maps & Media (when used): Google Maps API, Spotify Web API, OpenF1, Open-Meteo",
        ],
      },
      {
        headingKo: "4. 보관 기간 및 회원 탈퇴(삭제 권리)",
        headingEn: "4. Data Retention & Account Deletion",
        bodyKo: [
          "회원은 언제든지 [프로필(/profile) → 계정 보안 → 회원 탈퇴] 메뉴에서 직접 계정을 영구 삭제할 수 있습니다.",
          "계정 삭제 시 인증 계정, 프로필, 북마크, 알림, 푸시 구독 정보가 즉시 삭제됩니다. 단, 전자상거래 등에서의 소비자보호에 관한 법률 등 관계 법령에 따라 결제·환불 기록은 법정 보관 기간(최대 5년) 동안 최소한의 정보만 분리 보관될 수 있습니다.",
        ],
        bodyEn: [
          "You may permanently delete your account at any time from Profile (/profile) → Account Security → Delete Account.",
          "Upon deletion, your authentication account, profile, bookmarks, notifications, and push subscriptions are removed immediately. Minimal payment/refund records may be retained where required by applicable tax or consumer protection laws.",
        ],
      },
      {
        headingKo: "5. 개인정보 보호 문의",
        headingEn: "5. Privacy Contact",
        bodyKo: [
          "개인정보 열람·정정·삭제 관련 문의: seok7521@gmail.com",
        ],
        bodyEn: [
          "For data access, correction, or deletion requests, email seok7521@gmail.com.",
        ],
      },
    ],
  },
  refund: {
    eyebrowKo: "LEGAL · REFUND POLICY",
    eyebrowEn: "LEGAL · REFUND POLICY",
    titleKo: "결제 및 환불정책",
    titleEn: "Billing & Refund Policy",
    subtitleKo:
      "Pit Wall PRO 및 Paddock Club VIP 디지털 멤버십 결제 취소·환불 기준을 투명하게 안내합니다.",
    subtitleEn:
      "Clear cancellation and refund policy for Pit Wall PRO and Paddock Club VIP memberships.",
    updatedAt: "2026-12-26",
    sections: [
      {
        headingKo: "1. 디지털 멤버십 결제 수단",
        headingEn: "1. Supported Payment Gateways",
        bodyKo: [
          "대한민국(KRW): 토스페이먼츠(신용/체크카드, 간편결제, 계좌이체)로 결제되며 결제 완료 즉시 멤버십 권한이 활성화됩니다.",
          "해외(USD): Paddle(Merchant of Record)을 통해 해외 카드, Apple Pay, Google Pay, PayPal 등으로 결제되며 각 국가별 부가세(VAT)가 자동 정산됩니다.",
        ],
        bodyEn: [
          "South Korea (KRW): Processed via Toss Payments (credit/debit cards, easy pay, bank transfer). Membership activates immediately upon confirmation.",
          "International (USD): Processed via Paddle (Merchant of Record) supporting cards, Apple Pay, Google Pay, and PayPal with automatic local VAT handling.",
        ],
      },
      {
        headingKo: "2. 7일(해외 14일) 이내 청약철회 및 전액 환불",
        headingEn: "2. Full Refund Window (7 Days KR / 14 Days Global)",
        bodyKo: [
          "국내(토스페이먼츠) 결제: 결제일로부터 7일 이내에 환불을 요청하는 경우 전액 환불이 가능합니다.",
          "해외(Paddle) 결제: Paddle 소비자 보호 기준에 따라 결제일로부터 14일 이내 전액 환불을 요청할 수 있습니다.",
          "중복 결제 또는 시스템 오류로 인한 오과금은 기간과 무관하게 확인 즉시 100% 환불 처리됩니다.",
        ],
        bodyEn: [
          "Domestic Korea (Toss Payments): Full refund available within 7 days of purchase.",
          "International (Paddle): Full refund available within 14 days of purchase in accordance with Paddle buyer protection terms.",
          "Duplicate charges or billing errors are refunded 100% immediately upon verification regardless of timeframe.",
        ],
      },
      {
        headingKo: "3. 환불 신청 방법 및 처리 기간",
        headingEn: "3. How to Request a Refund",
        bodyKo: [
          "주문번호(예: f1ord_... 또는 f1pd_...)와 가입 이메일을 기재하여 seok7521@gmail.com 으로 환불을 요청해 주세요.",
          "환불 승인 후 영업일 기준 3~5일 이내에 원 결제 수단으로 환급되며(카드사 사정에 따라 차이 발생 가능), 환불 완료 시 계정은 무료 Grandstand 플랜으로 자동 전환됩니다.",
        ],
        bodyEn: [
          "Email seok7521@gmail.com with your order ID (e.g., f1ord_... or f1pd_...) and account email address.",
          "Approved refunds are returned to your original payment method within 3–5 business days (depending on card issuer), and your account reverts to the free Grandstand tier.",
        ],
      },
      {
        headingKo: "4. 영수증 확인",
        headingEn: "4. Payment Receipts",
        bodyKo: [
          "모든 결제 내역 및 영수증은 로그인 후 [프로필(/profile) → 결제 내역]에서 언제든지 확인하실 수 있습니다.",
        ],
        bodyEn: [
          "All orders and official receipts are accessible anytime under Profile (/profile) → Billing History.",
        ],
      },
    ],
  },
};

export function LegalDocumentPage({ kind }: { kind: LegalDocKind }) {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const doc = LEGAL_DOCS[kind];

  const tabs: Array<{ id: LegalDocKind; href: string; labelKo: string; labelEn: string }> = [
    { id: "terms", href: ROUTES.terms, labelKo: "이용약관", labelEn: "Terms" },
    { id: "privacy", href: ROUTES.privacy, labelKo: "개인정보처리방침", labelEn: "Privacy" },
    { id: "refund", href: ROUTES.refund, labelKo: "환불정책", labelEn: "Refund Policy" },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        eyebrow={isKo ? doc.eyebrowKo : doc.eyebrowEn}
        title={isKo ? doc.titleKo : doc.titleEn}
        description={isKo ? doc.subtitleKo : doc.subtitleEn}
        actions={
          <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                href={tab.href}
                className={cn(
                  "rounded-md px-3 py-1.5 transition-colors",
                  tab.id === kind
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {isKo ? tab.labelKo : tab.labelEn}
              </Link>
            ))}
          </div>
        }
      />

      <Card variant="default" className="space-y-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-f1-border pb-4 font-mono text-xs text-f1-text-muted">
          <span>
            {isKo ? "시행일 / 최종 업데이트" : "Effective / Last Updated"}:{" "}
            <strong className="text-f1-text">{doc.updatedAt}</strong>
          </span>
          <span>F1 Community · seok7521@gmail.com</span>
        </div>

        <div className="space-y-6">
          {doc.sections.map((section) => (
            <section key={section.headingEn} className="space-y-2">
              <h2 className="font-display text-base font-black text-f1-text sm:text-lg">
                {isKo ? section.headingKo : section.headingEn}
              </h2>
              <div className="space-y-2 text-sm leading-relaxed text-f1-text-secondary">
                {(isKo ? section.bodyKo : section.bodyEn).map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Card>
    </div>
  );
}
