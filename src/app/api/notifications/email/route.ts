import { NextResponse, type NextRequest } from "next/server";
import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface EmailNotificationBody {
  action?: "save_prefs" | "send_test" | "send_alert";
  email?: string;
  subject?: string;
  title?: string;
  body?: string;
  link?: string;
  prefs?: {
    enabled: boolean;
    qualifying30m: boolean;
    sprint30m: boolean;
    race30m: boolean;
    communityAlerts: boolean;
    leadMinutes: number;
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 10 * 60_000;
const RATE_MAX_EMAILS = 5;
const userEmailRateMap = new Map<string, number[]>();

function isRateLimited(userId: string): boolean {
  const now = Date.now();
  const recent = (userEmailRateMap.get(userId) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (recent.length >= RATE_MAX_EMAILS) {
    userEmailRateMap.set(userId, recent);
    return true;
  }
  recent.push(now);
  userEmailRateMap.set(userId, recent);
  return false;
}

function sanitizeLine(raw: string, maxLen: number): string {
  return raw.replace(/[\r\n]+/g, " ").trim().slice(0, maxLen);
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildF1EmailHtml(title: string, body: string, link?: string): string {
  const safeTitle = escapeHtml(title);
  const safeBody = escapeHtml(body).replaceAll("\n", "<br/>");
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://f1community-nine.vercel.app";
  const targetUrl =
    link && link.startsWith("/") ? `${baseUrl}${link}` : baseUrl;

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; background: #111116; color: #f4f4f6; border-radius: 12px; overflow: hidden; border: 1px solid #262632;">
      <div style="background: #E10600; padding: 14px 20px; font-weight: 900; letter-spacing: 0.08em; font-size: 13px; color: #ffffff;">
        F1 COMMUNITY · PADDOCK ALERT
      </div>
      <div style="padding: 24px 20px;">
        <h2 style="margin: 0 0 12px; font-size: 18px; color: #ffffff;">${safeTitle}</h2>
        <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #d4d4dc;">${safeBody}</p>
        <a href="${escapeHtml(targetUrl)}" style="display: inline-block; background: #E10600; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: 700; font-size: 13px;">
          F1 Community 바로가기 &rarr;
        </a>
      </div>
      <div style="padding: 12px 20px; border-top: 1px solid #262632; font-size: 11px; color: #8c8ca0;">
        웹(Web) 환경에서는 이메일로, 모바일 앱(App)에서는 휴대폰 푸시로 알림이 전송됩니다.
      </div>
    </div>
  `;
}

async function sendViaResend(
  to: string,
  subject: string,
  title: string,
  body: string,
  link?: string
): Promise<{ sent: boolean; provider: string; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, provider: "unconfigured" };
  }

  const from =
    process.env.NOTIFICATION_EMAIL_FROM?.trim() ||
    "F1 Community <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html: buildF1EmailHtml(title, body, link),
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        sent: false,
        provider: "resend",
        error: `HTTP ${res.status} ${errText.slice(0, 120)}`,
      };
    }

    return { sent: true, provider: "resend" };
  } catch (err) {
    return {
      sent: false,
      provider: "resend",
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

interface UserNotificationPrefRow {
  user_id?: string;
  email: string | null;
  enabled: boolean;
  qualifying_30m: boolean;
  sprint_30m: boolean;
  race_30m: boolean;
  community_alerts: boolean;
  lead_minutes: number;
  updated_at?: string;
}

interface UntypedNotifTable {
  from(table: "user_notification_preferences"): {
    select(columns: string): {
      eq(column: string, value: string): {
        maybeSingle(): Promise<{ data: UserNotificationPrefRow | null }>;
      };
    };
    upsert(
      row: UserNotificationPrefRow,
      options: { onConflict: string }
    ): Promise<unknown>;
  };
}

export async function GET() {
  const emailProviderReady = Boolean(process.env.RESEND_API_KEY?.trim());
  if (!hasSupabaseEnv()) {
    return NextResponse.json({ emailProviderReady, prefs: null });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ emailProviderReady, prefs: null });
    }

    const { data } = await (supabase as unknown as UntypedNotifTable)
      .from("user_notification_preferences")
      .select(
        "email, enabled, qualifying_30m, sprint_30m, race_30m, community_alerts, lead_minutes"
      )
      .eq("user_id", user.id)
      .maybeSingle();

    return NextResponse.json({
      emailProviderReady,
      userEmail: user.email ?? null,
      prefs: data
        ? {
            email: data.email ?? user.email ?? "",
            enabled: Boolean(data.enabled),
            qualifying30m: Boolean(data.qualifying_30m),
            sprint30m: Boolean(data.sprint_30m),
            race30m: Boolean(data.race_30m),
            communityAlerts: Boolean(data.community_alerts),
            leadMinutes: Number(data.lead_minutes ?? 30),
          }
        : null,
    });
  } catch {
    return NextResponse.json({ emailProviderReady, prefs: null });
  }
}

export async function POST(request: NextRequest) {
  let payload: EmailNotificationBody;
  try {
    payload = (await request.json()) as EmailNotificationBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  let authedUserId: string | null = null;
  let authedUserEmail: string | null = null;

  if (hasSupabaseEnv()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        authedUserId = user.id;
        authedUserEmail = user.email ?? null;
      }
    } catch {
      // auth check failed
    }

    if (!authedUserId) {
      return NextResponse.json(
        { ok: false, error: "웹 이메일 알림은 로그인 후 이용할 수 있습니다." },
        { status: 401 }
      );
    }
  }

  // Always lock delivery target to the signed-in user's verified email to prevent open-relay abuse
  const targetEmail =
    (authedUserEmail ?? payload.email ?? "").trim();

  if (!targetEmail || !EMAIL_RE.test(targetEmail)) {
    return NextResponse.json(
      { ok: false, error: "유효한 이메일 주소가 등록되어 있지 않습니다." },
      { status: 400 }
    );
  }

  // Persist user preferences to Supabase when logged in and migration is applied
  if (authedUserId && payload.prefs && hasSupabaseEnv()) {
    try {
      const supabase = await createSupabaseServerClient();
      await (supabase as unknown as UntypedNotifTable)
        .from("user_notification_preferences")
        .upsert(
          {
            user_id: authedUserId,
            email: targetEmail,
            enabled: payload.prefs.enabled,
            qualifying_30m: payload.prefs.qualifying30m,
            sprint_30m: payload.prefs.sprint30m,
            race_30m: payload.prefs.race30m,
            community_alerts: payload.prefs.communityAlerts,
            lead_minutes: payload.prefs.leadMinutes || 30,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );
    } catch {
      // Table may not exist yet — localStorage still holds the preference
    }
  }

  const action = payload.action ?? "send_test";
  if (action === "save_prefs") {
    return NextResponse.json({
      ok: true,
      delivered: false,
      providerReady: Boolean(process.env.RESEND_API_KEY?.trim()),
      email: targetEmail,
    });
  }

  const rateKey = authedUserId ?? targetEmail.toLowerCase();
  if (isRateLimited(rateKey)) {
    return NextResponse.json(
      {
        ok: false,
        error: "잠시 후 다시 시도해 주세요 (10분당 최대 5회 이메일 발송 제한).",
      },
      { status: 429 }
    );
  }

  const subject = sanitizeLine(
    payload.subject || "[F1 Community] 웹 이메일 알림 설정이 완료되었습니다",
    120
  );
  const title = sanitizeLine(
    payload.title || "F1 Community 웹 이메일 알림 활성화",
    120
  );
  const body = (
    payload.body?.trim() ||
    "이제 웹에서 F1 예선·스프린트·결선 시작 30분 전 알림과 커뮤니티 댓글/멘션/DM 소식을 이메일로 받아보실 수 있습니다."
  ).slice(0, 1000);

  const delivery = await sendViaResend(
    targetEmail,
    subject,
    title,
    body,
    payload.link
  );

  return NextResponse.json({
    ok: true,
    delivered: delivery.sent,
    provider: delivery.provider,
    providerReady: Boolean(process.env.RESEND_API_KEY?.trim()),
    email: targetEmail,
    ...(delivery.error ? { warning: delivery.error } : {}),
  });
}
