import type { EmailOtpType } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { hasSupabaseEnv } from "@/config/env";
import {
  NATIVE_OAUTH_COOKIE,
  NATIVE_OAUTH_NEXT_COOKIE,
  sanitizeRelativeRedirect,
} from "@/lib/security/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const cookieStore = await cookies();
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const flow = searchParams.get("flow");
  const isNative =
    searchParams.get("native") === "1" ||
    cookieStore.get(NATIVE_OAUTH_COOKIE)?.value === "1";
  const oauthError = searchParams.get("error");
  const oauthErrorDescription = searchParams.get("error_description");
  const rawNext =
    searchParams.get("next") ??
    (isNative ? cookieStore.get(NATIVE_OAUTH_NEXT_COOKIE)?.value : null);
  const safeNext = sanitizeRelativeRedirect(rawNext, origin, "/");

  // Native Capacitor app OAuth bounce:
  // Do NOT exchange the PKCE code inside the Chrome Custom Tab / ASWebAuthenticationSession,
  // because the PKCE code_verifier cookie lives in the app's WebView. Hand the code back
  // via the app's custom URL scheme so the WebView completes the exchange & stores the session.
  if (isNative) {
    const deepLinkParams = new URLSearchParams();
    if (code) deepLinkParams.set("code", code);
    if (flow) deepLinkParams.set("flow", flow);
    deepLinkParams.set("next", safeNext);
    if (oauthError) deepLinkParams.set("error", oauthError);
    if (oauthErrorDescription) {
      deepLinkParams.set("error_description", oauthErrorDescription);
    }
    const deepLinkUrl = `com.f1community.app://auth/callback?${deepLinkParams.toString()}`;
    const bounce = new NextResponse(null, {
      status: 302,
      headers: {
        Location: deepLinkUrl,
        "Cache-Control": "no-store",
      },
    });
    bounce.cookies.delete(NATIVE_OAUTH_COOKIE);
    bounce.cookies.delete(NATIVE_OAUTH_NEXT_COOKIE);
    return bounce;
  }

  if (hasSupabaseEnv()) {
    const supabase = await createSupabaseServerClient();

    if (code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        // OAuth logins return straight to the target page; email confirmation routes to /auth/verified
        const destPath =
          flow === "oauth"
            ? safeNext
            : safeNext === "/"
              ? "/auth/verified"
              : safeNext;
        const destUrl = new URL(destPath, origin);
        const linkedCount = data.user?.identities?.length ?? 0;
        if (flow === "oauth" && linkedCount >= 2) {
          destUrl.searchParams.set("auth", "linked");
        }
        return NextResponse.redirect(destUrl);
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
