"use client";

import { Capacitor } from "@capacitor/core";
import { NEXT_SEASON_OPENER } from "@/lib/constants/f1";
import { SEED_RACES } from "@/lib/data/f1SeedData";

const SPRINT_CIRCUIT_IDS = new Set([
  "shanghai",
  "miami",
  "montreal",
  "silverstone",
  "zandvoort",
  "singapore",
]);

export interface PlatformNotificationPrefs {
  enabled: boolean;
  email: string;
  qualifying30m: boolean;
  sprint30m: boolean;
  race30m: boolean;
  communityAlerts: boolean;
  leadMinutes: number;
}

const PREFS_STORAGE_KEY = "f1community-platform-notify-prefs-v1";
const SEEN_NOTIF_IDS_KEY = "f1community-seen-notif-ids-v1";

export const DEFAULT_NOTIFICATION_PREFS: PlatformNotificationPrefs = {
  enabled: false,
  email: "",
  qualifying30m: true,
  sprint30m: true,
  race30m: true,
  communityAlerts: true,
  leadMinutes: 30,
};

export function isNativeAppPlatform(): boolean {
  try {
    return typeof window !== "undefined" && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function loadNotificationPrefs(): PlatformNotificationPrefs {
  if (typeof window === "undefined") return DEFAULT_NOTIFICATION_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_NOTIFICATION_PREFS;
    const parsed = JSON.parse(raw) as Partial<PlatformNotificationPrefs>;
    return {
      ...DEFAULT_NOTIFICATION_PREFS,
      ...parsed,
    };
  } catch {
    return DEFAULT_NOTIFICATION_PREFS;
  }
}

export function saveNotificationPrefs(prefs: PlatformNotificationPrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function readSeenNotificationIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SEEN_NOTIF_IDS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

export function writeSeenNotificationIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SEEN_NOTIF_IDS_KEY,
      JSON.stringify(ids.slice(0, 60))
    );
  } catch {
    // Ignore storage errors
  }
}

/** Fires an immediate phone status-bar notification inside the native Capacitor app */
export async function fireNativePhoneNotification(
  id: number,
  title: string,
  body: string,
  url = "/"
): Promise<boolean> {
  if (!isNativeAppPlatform()) return false;
  try {
    if (!Capacitor.isPluginAvailable("LocalNotifications")) return false;
    const { LocalNotifications } = await import(
      "@capacitor/local-notifications"
    );
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== "granted") return false;
    }

    const channelId = "f1-race-alerts";
    if (Capacitor.getPlatform() === "android") {
      await LocalNotifications.createChannel({
        id: channelId,
        name: "F1 Race & Paddock Alerts",
        description: "30-min session reminders and community replies",
        importance: 4,
        vibration: true,
      }).catch(() => {});
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title,
          body,
          channelId,
          schedule: { at: new Date(Date.now() + 600) },
          extra: { url },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

/** Schedules 30-minute pre-session phone reminders inside the native app */
export async function scheduleNativePhoneSessionAlerts(
  prefs: PlatformNotificationPrefs,
  isKo: boolean
): Promise<{ ok: boolean; scheduledCount: number; reason?: string }> {
  if (!isNativeAppPlatform()) {
    return { ok: false, scheduledCount: 0, reason: "not_native" };
  }

  try {
    if (!Capacitor.isPluginAvailable("LocalNotifications")) {
      return { ok: false, scheduledCount: 0, reason: "plugin_unavailable" };
    }

    const { LocalNotifications } = await import(
      "@capacitor/local-notifications"
    );
    const perm = await LocalNotifications.requestPermissions();
    if (perm.display !== "granted") {
      return { ok: false, scheduledCount: 0, reason: "denied" };
    }

    const channelId = "f1-race-alerts";
    if (Capacitor.getPlatform() === "android") {
      await LocalNotifications.createChannel({
        id: channelId,
        name: "F1 Race & Paddock Alerts",
        description: "30-min session reminders and community replies",
        importance: 4,
        vibration: true,
      }).catch(() => {});
    }

    const cancelIds = Array.from({ length: 24 }, (_, idx) => ({
      id: 3000 + idx,
    }));
    await LocalNotifications.cancel({ notifications: cancelIds }).catch(
      () => {}
    );

    if (!prefs.enabled) {
      saveNotificationPrefs(prefs);
      return { ok: true, scheduledCount: 0 };
    }

    const now = Date.now();
    const leadMs = Math.max(5, prefs.leadMinutes || 30) * 60_000;
    const candidateRaces = [
      ...SEED_RACES.map((r) => ({
        id: r.id,
        round: r.round,
        name: r.name,
        circuitId: r.circuitId,
        circuitName: r.circuitName,
        startMs: Date.parse(`${r.raceDate}T13:00:00Z`),
      })),
      {
        id: NEXT_SEASON_OPENER.id,
        round: NEXT_SEASON_OPENER.round,
        name: NEXT_SEASON_OPENER.name,
        circuitId: "bahrain",
        circuitName: NEXT_SEASON_OPENER.circuitName,
        startMs: Date.parse(NEXT_SEASON_OPENER.lightsOutIso),
      },
    ];

    const upcomingRaces = candidateRaces
      .filter(
        (race) =>
          Number.isFinite(race.startMs) && race.startMs > now + leadMs
      )
      .sort((a, b) => a.startMs - b.startMs)
      .slice(0, 4);

    const notifications: Array<{
      id: number;
      title: string;
      body: string;
      channelId: string;
      schedule: { at: Date };
      extra: { url: string };
    }> = [
      {
        id: 3000,
        title: isKo
          ? "🏁 F1 휴대폰 알림 활성화 완료"
          : "🏁 F1 Phone Alerts Enabled",
        body: isKo
          ? `세션 시작 ${prefs.leadMinutes}분 전과 커뮤니티 알림을 휴대폰으로 보내드립니다.`
          : `You'll receive phone alerts ${prefs.leadMinutes}m before sessions & for replies.`,
        channelId,
        schedule: { at: new Date(now + 700) },
        extra: { url: "/races" },
      },
    ];

    let nextId = 3001;
    for (const race of upcomingRaces) {
      const raceMs = race.startMs;
      if (prefs.sprint30m && SPRINT_CIRCUIT_IDS.has(race.circuitId)) {
        const sprintAt = raceMs - 28 * 60 * 60_000 - leadMs;
        if (sprintAt > now + 60_000) {
          notifications.push({
            id: nextId++,
            title: isKo
              ? `⚡ ${race.name} 스프린트 ${prefs.leadMinutes}분 전`
              : `⚡ ${race.name} Sprint in ${prefs.leadMinutes}m`,
            body: `${race.circuitName} · ${isKo ? "100km 스프린트 곧 시작!" : "100 km Sprint starts soon!"}`,
            channelId,
            schedule: { at: new Date(sprintAt) },
            extra: { url: "/live" },
          });
        }
      }
      if (prefs.qualifying30m) {
        const qualiAt = raceMs - 24 * 60 * 60_000 - leadMs;
        if (qualiAt > now + 60_000) {
          notifications.push({
            id: nextId++,
            title: isKo
              ? `⏱️ ${race.name} 예선 ${prefs.leadMinutes}분 전`
              : `⏱️ ${race.name} Qualifying in ${prefs.leadMinutes}m`,
            body: `${race.circuitName} · ${isKo ? "그리드 결전 곧 시작!" : "Qualifying starts soon!"}`,
            channelId,
            schedule: { at: new Date(qualiAt) },
            extra: { url: `/races/${race.id}` },
          });
        }
      }
      if (prefs.race30m) {
        const raceAt = raceMs - leadMs;
        if (raceAt > now + 60_000) {
          notifications.push({
            id: nextId++,
            title: isKo
              ? `🏁 ${race.name} 결선 ${prefs.leadMinutes}분 전`
              : `🏁 ${race.name} Lights Out in ${prefs.leadMinutes}m`,
            body: `Round ${race.round} · ${race.circuitName}`,
            channelId,
            schedule: { at: new Date(raceAt) },
            extra: { url: "/live" },
          });
        }
      }
    }

    await LocalNotifications.schedule({ notifications });
    saveNotificationPrefs(prefs);
    return { ok: true, scheduledCount: notifications.length };
  } catch {
    return { ok: false, scheduledCount: 0, reason: "error" };
  }
}

/** Sends a web email alert or saves web email reminder preferences */
export async function dispatchWebEmailNotification(options: {
  action: "save_prefs" | "send_test" | "send_alert";
  email: string;
  subject?: string;
  title?: string;
  body?: string;
  link?: string;
  prefs?: PlatformNotificationPrefs;
}): Promise<{
  ok: boolean;
  delivered?: boolean;
  providerReady?: boolean;
  error?: string;
}> {
  if (options.prefs) {
    saveNotificationPrefs(options.prefs);
  }
  try {
    const res = await fetch("/api/notifications/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(options),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      delivered?: boolean;
      providerReady?: boolean;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error || "이메일 알림 요청에 실패했습니다." };
    }
    return {
      ok: true,
      delivered: Boolean(data.delivered),
      providerReady: Boolean(data.providerReady),
    };
  } catch {
    return { ok: false, error: "네트워크 오류로 이메일 알림을 전송하지 못했습니다." };
  }
}
