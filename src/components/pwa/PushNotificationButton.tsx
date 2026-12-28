"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  DEFAULT_NOTIFICATION_PREFS,
  dispatchWebEmailNotification,
  loadNotificationPrefs,
  saveNotificationPrefs,
  scheduleNativePhoneSessionAlerts,
  type PlatformNotificationPrefs,
} from "@/lib/notifications/platformNotify";
import { usePwa } from "@/lib/pwa/pwaClient";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

export function PushNotificationButton() {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const { user, isAuthenticated } = useAuth();
  const { isNativeApp, isPushSubscribed } = usePwa();

  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [prefs, setPrefs] = useState<PlatformNotificationPrefs>(
    DEFAULT_NOTIFICATION_PREFS
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const stored = loadNotificationPrefs();
      setPrefs((prev) => ({
        ...prev,
        ...stored,
        email: stored.email || user?.email || "",
      }));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user?.email]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const isEnabled = prefs.enabled || (isNativeApp && isPushSubscribed);

  const handleSaveAndNotify = async () => {
    setBusy(true);
    setStatusMsg(null);
    const nextPrefs: PlatformNotificationPrefs = { ...prefs, enabled: true };

    if (isNativeApp) {
      // Native App -> Phone Notification (Android / iOS status bar)
      const res = await scheduleNativePhoneSessionAlerts(nextPrefs, isKo);
      setPrefs(nextPrefs);
      if (res.ok) {
        setStatusMsg(
          isKo
            ? `📱 휴대폰 알림 예약 완료 (${res.scheduledCount}건 · 세션 30분 전)`
            : `📱 Phone alerts scheduled (${res.scheduledCount} alerts · 30m before)`
        );
      } else {
        setStatusMsg(
          isKo
            ? "휴대폰 알림 권한을 허용해 주세요 (기기 설정 > 알림)."
            : "Please allow notification permission in device settings."
        );
      }
    } else {
      // Web -> Email Notification
      const email = nextPrefs.email.trim();
      if (!email || !email.includes("@")) {
        setStatusMsg(
          isKo
            ? "알림을 받을 이메일 주소를 입력해 주세요."
            : "Please enter a valid email address."
        );
        setBusy(false);
        return;
      }

      const res = await dispatchWebEmailNotification({
        action: "send_test",
        email,
        prefs: nextPrefs,
        subject: isKo
          ? "[F1 Community] 웹 이메일 알림 설정 완료 (세션 30분 전)"
          : "[F1 Community] Web Email Alerts Enabled (30m Session Reminders)",
        title: isKo
          ? "🏁 F1 Community 이메일 알림이 활성화되었습니다"
          : "🏁 F1 Community Email Alerts Enabled",
        body: isKo
          ? `선택하신 세션(예선·스프린트·결선) 시작 ${nextPrefs.leadMinutes}분 전과 커뮤니티 새 댓글/멘션/DM 소식을 이 이메일(${email})로 알려드립니다.`
          : `You will receive emails at ${email} ${nextPrefs.leadMinutes}m before selected F1 sessions and for new community alerts.`,
        link: "/races",
      });

      if (res.ok) {
        setPrefs(nextPrefs);
        setStatusMsg(
          res.delivered
            ? isKo
              ? `✉️ ${email}로 확인 이메일이 발송되었습니다!`
              : `✉️ Confirmation email sent to ${email}!`
            : isKo
              ? `✉️ 이메일 알림 설정 저장 완료 (${email}) — 서버에 RESEND_API_KEY 등록 시 자동 발송됩니다.`
              : `✉️ Saved for ${email} (configure RESEND_API_KEY on server for live delivery).`
        );
      } else {
        setStatusMsg(res.error || "오류가 발생했습니다.");
      }
    }
    setBusy(false);
  };

  const handleDisable = async () => {
    setBusy(true);
    const nextPrefs: PlatformNotificationPrefs = { ...prefs, enabled: false };
    saveNotificationPrefs(nextPrefs);
    setPrefs(nextPrefs);
    if (isNativeApp) {
      await scheduleNativePhoneSessionAlerts(nextPrefs, isKo);
    } else if (nextPrefs.email.includes("@")) {
      await dispatchWebEmailNotification({
        action: "save_prefs",
        email: nextPrefs.email,
        prefs: nextPrefs,
      });
    }
    setStatusMsg(
      isKo ? "알림이 일시 중지되었습니다." : "Alerts paused."
    );
    setBusy(false);
  };

  const tooltip = isNativeApp
    ? isKo
      ? "휴대폰 알림 (세션 30분 전)"
      : "Phone Alerts (30m before)"
    : isKo
      ? "웹 이메일 알림 (세션 30분 전)"
      : "Web Email Alerts (30m before)";

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={tooltip}
        aria-label={tooltip}
        aria-expanded={open}
        className={cn(
          "relative inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-surface transition-colors dark:border-f1-carbon-border dark:bg-f1-carbon",
          isEnabled
            ? "text-f1-text hover:border-f1-red dark:text-white"
            : "text-f1-text-muted hover:text-f1-text dark:text-zinc-400 dark:hover:text-white"
        )}
      >
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {isEnabled ? (
          <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-f1-red" />
        ) : null}
      </button>

      {open ? (
        <div className="fixed inset-x-3 top-[calc(var(--f1-safe-top)+2.8rem)] z-50 rounded-xl border border-f1-border border-t-2 border-t-f1-red bg-f1-surface p-4 text-xs text-f1-text shadow-2xl sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-80">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-xs font-black tracking-wider uppercase">
              {isNativeApp
                ? isKo
                  ? "📱 앱 휴대폰 알림 설정"
                  : "📱 App Phone Alerts"
                : isKo
                  ? "✉️ 웹 이메일 알림 설정"
                  : "✉️ Web Email Alerts"}
            </span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 font-mono text-[9px] font-black uppercase",
                isNativeApp
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-blue-500/15 text-blue-700 dark:text-blue-300"
              )}
            >
              {isNativeApp ? "APP · PHONE" : "WEB · EMAIL"}
            </span>
          </div>

          <p className="mt-1.5 text-[11px] leading-relaxed text-f1-text-secondary">
            {isNativeApp
              ? isKo
                ? "모바일 앱에서는 세션 30분 전 알림과 커뮤니티 알림이 휴대폰 상단바로 즉시 발송됩니다."
                : "In the mobile app, 30-min session reminders & community alerts go directly to your phone."
              : isKo
                ? "웹 환경에서는 F1 세션 시작 30분 전 알림과 커뮤니티 알림을 이메일로 발송해 드립니다."
                : "On the web, 30-min session reminders & community alerts are sent straight to your email."}
          </p>

          {!isNativeApp ? (
            <div className="mt-3">
              <label
                htmlFor="web-alert-email"
                className="block font-mono text-[10px] font-bold text-f1-text-muted uppercase"
              >
                {isKo ? "수신 이메일 주소" : "Notification Email"}
              </label>
              <input
                id="web-alert-email"
                type="email"
                value={prefs.email}
                readOnly={Boolean(isAuthenticated && user?.email)}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder={
                  isAuthenticated
                    ? "you@example.com"
                    : isKo
                      ? "로그인 후 본인 이메일로 발송됩니다"
                      : "Sign in to receive email alerts"
                }
                className="mt-1 w-full rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 text-xs text-f1-text read-only:opacity-80 focus:border-f1-red focus:outline-none"
              />
            </div>
          ) : null}

          <div className="mt-3 space-y-1.5 rounded-lg border border-f1-border bg-f1-bg-alt p-2.5">
            {(
              [
                {
                  key: "qualifying30m" as const,
                  labelKo: "예선(Qualifying) 시작 30분 전 (KST)",
                  labelEn: "Qualifying — 30 min before",
                },
                {
                  key: "sprint30m" as const,
                  labelKo: "스프린트(Sprint) 시작 30분 전 (KST)",
                  labelEn: "Sprint — 30 min before",
                },
                {
                  key: "race30m" as const,
                  labelKo: "그랑프리 본선(Race) 시작 30분 전 (KST)",
                  labelEn: "Grand Prix Race — 30 min before",
                },
                {
                  key: "communityAlerts" as const,
                  labelKo: "내 게시글 댓글 · @멘션 · 1:1 DM 알림",
                  labelEn: "Community replies, @mentions & DMs",
                },
              ] as const
            ).map((opt) => (
              <label
                key={opt.key}
                className="flex cursor-pointer items-center gap-2 text-[11px] font-medium text-f1-text"
              >
                <input
                  type="checkbox"
                  checked={prefs[opt.key]}
                  onChange={(e) =>
                    setPrefs((prev) => ({
                      ...prev,
                      [opt.key]: e.target.checked,
                    }))
                  }
                  className="h-3.5 w-3.5 accent-f1-red"
                />
                <span>{isKo ? opt.labelKo : opt.labelEn}</span>
              </label>
            ))}
          </div>

          {statusMsg ? (
            <p className="mt-2.5 rounded-md border border-f1-red/30 bg-f1-red/10 px-2.5 py-1.5 text-[11px] font-bold text-f1-text">
              {statusMsg}
            </p>
          ) : null}

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSaveAndNotify()}
              className="flex-1 cursor-pointer rounded-md bg-f1-red px-3 py-2 font-display text-[11px] font-black tracking-wider text-white uppercase transition-colors hover:bg-f1-red-hover disabled:opacity-60"
            >
              {busy
                ? isKo
                  ? "처리 중..."
                  : "Saving..."
                : isNativeApp
                  ? isKo
                    ? "휴대폰 알림 켜기"
                    : "Enable Phone Alerts"
                  : isKo
                    ? "이메일 알림 켜기 · 테스트"
                    : "Enable & Send Test Email"}
            </button>
            {isEnabled ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDisable()}
                className="cursor-pointer rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-2 font-display text-[11px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
              >
                {isKo ? "끄기" : "Off"}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
