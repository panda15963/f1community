import { NextResponse, type NextRequest } from "next/server";
import { hasSupabaseEnv } from "@/config/env";
import { enforceRateLimit, enforceSameOrigin } from "@/lib/security/guards";
import { validatePublicOutboundUrl } from "@/lib/security/ssrf";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface PushSubscriptionPayload {
  endpoint?: string;
  keys?: {
    p256dh?: string;
    auth?: string;
  };
}

export async function POST(request: NextRequest) {
  const originError = enforceSameOrigin(request);
  if (originError) return originError;

  const rateLimited = enforceRateLimit(request, "push-subscribe", 15, 60_000);
  if (rateLimited) return rateLimited;

  try {
    const body = (await request.json()) as PushSubscriptionPayload;
    const endpoint = typeof body.endpoint === "string" ? body.endpoint.trim() : "";
    const p256dh = typeof body.keys?.p256dh === "string" ? body.keys.p256dh.trim() : "";
    const auth = typeof body.keys?.auth === "string" ? body.keys.auth.trim() : "";

    if (
      !endpoint ||
      endpoint.length > 2048 ||
      !p256dh ||
      p256dh.length > 512 ||
      !auth ||
      auth.length > 256
    ) {
      return NextResponse.json(
        { error: "Invalid Web Push subscription payload." },
        { status: 400 }
      );
    }

    // Ensure Web Push endpoint is a valid public HTTPS URL (prevents SSRF / invalid storage)
    const verifiedEndpoint = await validatePublicOutboundUrl(endpoint);
    if (!verifiedEndpoint || verifiedEndpoint.protocol !== "https:") {
      return NextResponse.json(
        { error: "Invalid push subscription endpoint URL." },
        { status: 400 }
      );
    }

    if (!hasSupabaseEnv()) {
      return NextResponse.json({
        saved: false,
        mode: "local",
        message: "Push subscription accepted locally (Supabase env not set).",
      });
    }

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("push_subscriptions").upsert(
      {
        endpoint: verifiedEndpoint.toString(),
        p256dh,
        auth,
        user_id: user?.id ?? null,
      },
      { onConflict: "endpoint" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ saved: true, mode: "supabase" });
  } catch {
    return NextResponse.json(
      { error: "Failed to process push subscription." },
      { status: 400 }
    );
  }
}
