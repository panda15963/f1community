import { NextResponse, type NextRequest } from "next/server";
import { isOwnerAdminEmail } from "@/config/admin";
import { hasSupabaseEnv } from "@/config/env";
import { writeAuditLog } from "@/lib/audit/writeAuditLog";
import {
  hasVapidServerEnv,
  sendWebPushNotification,
} from "@/lib/pwa/webPushServer";
import {
  enforceRateLimit,
  enforceSameOrigin,
  sanitizeRelativeRedirect,
} from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface SendPushBody {
  title?: string;
  body?: string;
  url?: string;
}

export async function POST(request: NextRequest) {
  const originError = enforceSameOrigin(request);
  if (originError) return originError;

  const rateLimited = enforceRateLimit(request, "admin-push-send", 10, 60_000);
  if (rateLimited) return rateLimited;

  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase environment is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isOwnerAdminEmail(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!hasVapidServerEnv()) {
    return NextResponse.json(
      {
        error:
          "VAPID_PRIVATE_KEY 또는 NEXT_PUBLIC_VAPID_PUBLIC_KEY 환경변수가 설정되지 않았습니다.",
        code: "VAPID_UNCONFIGURED",
      },
      { status: 503 }
    );
  }

  let parsed: SendPushBody;
  try {
    parsed = (await request.json()) as SendPushBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const title = (parsed.title ?? "").trim().slice(0, 100);
  const body = (parsed.body ?? "").trim().slice(0, 280);
  const url = sanitizeRelativeRedirect(parsed.url, request.url, "/races");

  if (title.length < 2 || body.length < 2) {
    return NextResponse.json(
      { error: "알림 제목과 내용은 최소 2자 이상 입력해 주세요." },
      { status: 400 }
    );
  }

  const { data: subs, error: fetchError } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth")
    .limit(500);

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  const list = subs ?? [];
  if (list.length === 0) {
    return NextResponse.json({
      sent: 0,
      failed: 0,
      pruned: 0,
      total: 0,
    });
  }

  const results = await Promise.all(
    list.map((sub) => sendWebPushNotification(sub, { title, body, url }))
  );

  const sent = results.filter((r) => r.ok).length;
  const failed = results.length - sent;
  const goneEndpoints = results.filter((r) => r.gone).map((r) => r.endpoint);

  if (goneEndpoints.length > 0) {
    await supabase
      .from("push_subscriptions")
      .delete()
      .in("endpoint", goneEndpoints);
  }

  await writeAuditLog(supabase, {
    category: "moderation",
    level: failed > 0 && sent === 0 ? "warn" : "info",
    action: "push.broadcast",
    actorId: user.id,
    actorEmail: user.email,
    summary: `웹 푸시 발송: "${title}" (성공 ${sent}/${list.length}, 만료 정리 ${goneEndpoints.length})`,
    metadata: { title, url, total: list.length, sent, failed, pruned: goneEndpoints.length },
  });

  return NextResponse.json(
    {
      sent,
      failed,
      pruned: goneEndpoints.length,
      total: list.length,
    },
    { headers: { "Cache-Control": "no-store, private" } }
  );
}
