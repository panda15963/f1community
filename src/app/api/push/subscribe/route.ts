import { NextResponse } from "next/server";
import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface PushSubscriptionPayload {
  endpoint?: string;
  keys?: {
    p256dh?: string;
    auth?: string;
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PushSubscriptionPayload;
    if (!body.endpoint || !body.keys?.p256dh || !body.keys?.auth) {
      return NextResponse.json(
        { error: "Invalid Web Push subscription payload." },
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
        endpoint: body.endpoint,
        p256dh: body.keys.p256dh,
        auth: body.keys.auth,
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
