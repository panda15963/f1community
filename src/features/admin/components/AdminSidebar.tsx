"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

export type AdminTabId =
  | "overview"
  | "members"
  | "payments"
  | "moderation"
  | "predictions"
  | "standings"
  | "logs";

interface AdminSidebarCounts {
  members: number;
  payments: number;
  moderation: number;
  predictions: number;
  logs: number;
}

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  counts: AdminSidebarCounts;
  ownerEmail?: string | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: AdminTabId;
  label: string;
  badge?: number;
  icon: ReactNode;
}

function SidebarIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function AdminSidebar({
  activeTab,
  onSelectTab,
  counts,
  ownerEmail,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";

  const sections: Array<{ title: string; items: NavItem[] }> = [
    {
      title: isKo ? "컨트롤 타워" : "CONTROL TOWER",
      items: [
        {
          id: "overview",
          label: t.admin.tabOverview,
          icon: (
            <SidebarIcon>
              <rect x="3" y="3" width="7" height="9" rx="1" />
              <rect x="14" y="3" width="7" height="5" rx="1" />
              <rect x="14" y="12" width="7" height="9" rx="1" />
              <rect x="3" y="16" width="7" height="5" rx="1" />
            </SidebarIcon>
          ),
        },
        {
          id: "logs",
          label: t.admin.tabLogs,
          badge: counts.logs,
          icon: (
            <SidebarIcon>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </SidebarIcon>
          ),
        },
      ],
    },
    {
      title: isKo ? "회원 · 커뮤니티" : "USERS & COMMUNITY",
      items: [
        {
          id: "members",
          label: t.admin.tabMembers,
          badge: counts.members,
          icon: (
            <SidebarIcon>
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </SidebarIcon>
          ),
        },
        {
          id: "payments",
          label: t.admin.tabPayments,
          badge: counts.payments,
          icon: (
            <SidebarIcon>
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </SidebarIcon>
          ),
        },
        {
          id: "moderation",
          label: t.admin.tabModeration,
          badge: counts.moderation,
          icon: (
            <SidebarIcon>
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </SidebarIcon>
          ),
        },
      ],
    },
    {
      title: isKo ? "시즌 · F1 데이터" : "SEASON & DATA",
      items: [
        {
          id: "predictions",
          label: t.admin.tabPredictions,
          badge: counts.predictions,
          icon: (
            <SidebarIcon>
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </SidebarIcon>
          ),
        },
        {
          id: "standings",
          label: t.admin.tabStandings,
          icon: (
            <SidebarIcon>
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
              <line x1="4" y1="22" x2="4" y2="15" />
            </SidebarIcon>
          ),
        },
      ],
    },
  ];

  const quickLinks = [
    { href: ROUTES.community, label: isKo ? "커뮤니티 보기" : "Community" },
    { href: ROUTES.predictions, label: isKo ? "승부 예측 페이지" : "Predictions" },
    { href: ROUTES.radio, label: isKo ? "라디오 (F1·일반)" : "Radio Hub" },
    { href: ROUTES.races, label: isKo ? "레이스 일정" : "Races" },
    { href: ROUTES.drivers, label: isKo ? "드라이버 · 순위" : "Drivers" },
    { href: ROUTES.teams, label: isKo ? "컨스트럭터 팀" : "Teams" },
  ];

  const handleSelect = (tab: AdminTabId) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6 overflow-y-auto px-3 py-5">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="mb-2 px-2.5 font-mono text-[10px] font-bold tracking-[0.18em] text-f1-text-muted uppercase">
              {section.title}
            </p>
            <nav className="space-y-1" aria-label={section.title}>
              {section.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border-l-2 px-3 py-2.5 text-left font-display text-xs font-bold tracking-wide transition-colors",
                      isActive
                        ? "border-f1-red bg-f1-red/12 text-f1-red"
                        : "border-transparent text-f1-text-secondary hover:bg-f1-bg-alt hover:text-f1-text"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === "number" ? (
                      <span
                        className={cn(
                          "shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums",
                          isActive
                            ? "bg-f1-red text-white"
                            : "bg-f1-bg-alt text-f1-text-muted"
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>
        ))}

        {/* Quick Site Shortcuts */}
        <div className="border-t border-f1-border pt-5">
          <p className="mb-2 px-2.5 font-mono text-[10px] font-bold tracking-[0.18em] text-f1-text-muted uppercase">
            {isKo ? "사이트 바로가기" : "LIVE SITE"}
          </p>
          <div className="space-y-0.5">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center justify-between rounded-md px-3 py-2 text-xs font-medium text-f1-text-secondary transition-colors hover:bg-f1-bg-alt hover:text-f1-text"
              >
                <span>{link.label}</span>
                <span className="font-mono text-[10px] text-f1-text-muted">
                  ↗
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Owner Status Footer */}
      <div className="border-t border-f1-border bg-f1-bg-alt p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
          <span className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
            {isKo ? "소유자 관리자" : "OWNER ADMIN"}
          </span>
        </div>
        <p className="mt-1 truncate font-mono text-[11px] font-semibold text-f1-text">
          {ownerEmail ?? "Local Preview"}
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        aria-label={isKo ? "관리자 사이드 메뉴" : "Admin Side Menu"}
        className="hidden lg:sticky lg:top-16 lg:block lg:h-[calc(100dvh-4rem)] lg:w-64 lg:shrink-0 lg:border-r lg:border-f1-border lg:bg-f1-surface xl:w-72"
      >
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-[42] flex h-dvh lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={isKo ? "관리자 메뉴" : "Admin Navigation"}
        >
          <button
            type="button"
            aria-label={isKo ? "메뉴 닫기" : "Close menu"}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/55"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-f1-border bg-f1-surface pt-[env(safe-area-inset-top)] shadow-2xl">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-f1-border px-4 sm:h-16">
              <div>
                <p className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
                  RACE CONTROL
                </p>
                <p className="font-mono text-[10px] tracking-[0.16em] text-f1-red uppercase">
                  ADMIN MENU
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label={isKo ? "메뉴 닫기" : "Close menu"}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-f1-border text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
              >
                ✕
              </button>
            </div>
            <div className="min-h-0 flex-1">{sidebarContent}</div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
