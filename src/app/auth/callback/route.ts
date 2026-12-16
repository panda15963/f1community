import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/";
  const safeNext = next.startsWith("/") ? next : "/";

  if (hasSupabaseEnv()) {
    const supabase = await createSupabaseServerClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        // For standard email confirmation (next === "/"), route to /auth/verified
        // so it notifies the original tab and attempts to close the extra tab.
        const destPath = safeNext === "/" ? "/auth/verified" : safeNext;
        return NextResponse.redirect(new URL(destPath, origin));
      }
    }

    if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash: tokenHash,
      });
      if (!error) {
        const destPath =
          type === "recovery"
            ? "/reset-password"
            : safeNext === "/"
              ? "/auth/verified"
              : safeNext;
        return NextResponse.redirect(new URL(destPath, origin));
      }
    }
  }

  return NextResponse.redirect(`${origin}/`);
}
