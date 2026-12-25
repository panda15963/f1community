"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  getMyNotifications,
  markAllNotificationsRead,
  type UserNotificationItem,
} from "@/features/community/services/engagementService";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

export function NotificationBell() {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const { isAuthenticated } = useAuth();

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<UserNotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    void getMyNotifications().then((list) => {
      if (active) setItems(list);
    });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  if (!isAuthenticated) return null;

  const unreadCount = items.filter((i) => !i.isRead).length;

  const handleToggle = async () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      setLoading(true);
      const list = await getMyNotifications();
      setItems(list);
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    setItems((prev) => prev.map((i) => ({ ...i, isRead: true })));
    await markAllNotificationsRead();
  };

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => void handleToggle()}
        aria-label={isKo ? "알림" : "Notifications"}
        aria-expanded={open}
        className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-bg-alt text-f1-text-secondary transition-colors hover:border-f1-red hover:text-f1-text dark:border-f1-carbon-border dark:bg-f1-carbon-light dark:text-zinc-200"
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unreadCount > 0 ? (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-f1-red px-1 font-mono text-[9px] font-black text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute top-full right-0 z-50 mt-2 w-80 overflow-hidden rounded-tr-2xl rounded-b-xl rounded-tl-md border border-f1-border border-t-2 border-t-f1-red bg-f1-surface shadow-2xl">
          <div className="flex items-center justify-between border-b border-f1-border bg-f1-bg-alt px-3.5 py-2.5">
            <span className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
              {isKo ? "내 알림" : "Notifications"}
              {unreadCount > 0 ? ` (${unreadCount})` : ""}
            </span>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={() => void handleMarkAllRead()}
                className="cursor-pointer font-mono text-[10px] font-bold text-f1-red hover:underline"
              >
                {isKo ? "모두 읽음" : "Mark all read"}
              </button>
            ) : null}
          </div>

          <div className="max-h-72 divide-y divide-f1-border overflow-y-auto">
            {loading ? (
              <p className="p-5 text-center font-mono text-xs text-f1-text-muted">
                Loading...
              </p>
            ) : items.length === 0 ? (
              <p className="p-6 text-center text-xs text-f1-text-muted">
                {isKo
                  ? "새로운 알림이 없습니다. 내 게시글에 댓글이 달리면 여기에 표시됩니다."
                  : "No notifications yet. New comments on your posts appear here."}
              </p>
            ) : (
              items.map((item) => (
                <Link
                  key={item.id}
                  href={item.link}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block px-3.5 py-2.5 text-xs transition-colors hover:bg-f1-bg-alt",
                    !item.isRead && "bg-f1-red/5"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-f1-text">
                      {item.actorName}
                    </span>
                    <span className="font-mono text-[10px] text-f1-text-muted">
                      {item.createdAt.slice(0, 10)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-f1-text-secondary">
                    {item.type === "comment"
                      ? isKo
                        ? `님이 "${item.title}"에 댓글을 남겼습니다.`
                        : `commented on "${item.title}"`
                      : item.title}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
