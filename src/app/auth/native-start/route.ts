import { NextResponse } from "next/server";
import { env, hasSupabaseEnv } from "@/config/env";
import {
  NATIVE_OAUTH_COOKIE,
  NATIVE_OAUTH_NEXT_COOKIE,
  sanitizeRelativeRedirect,
} from "@/lib/security/guards";

/**
 * Entry bounce for native Capacitor Chrome Custom Tab OAuth:
 * Marks the Custom Tab browser jar with a short-lived httpOnly cookie before
 * redirecting to Supabase /auth/v1/authorize so even if Supabase falls back to
 * Site URL (/?code=...) instead of /auth/callback?native=1, the app still
 * intercepts the OAuth code and returns cleanly into the native app.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const rawUrl = searchParams.get("url");
  const safeNext = sanitizeRelativeRedirect(searchParams.get("next"), origin, "/");

  if (!rawUrl || !hasSupabaseEnv()) {
    return NextResponse.redirect(`${origin}/`);
  }

  let targetUrl: URL;
  let supabaseOrigin: string;
  try {
    targetUrl = new URL(rawUrl);
    supabaseOrigin = new URL(env.supabaseUrl).origin;
  } catch {
    return NextResponse.redirect(`${origin}/`);
  }

  // Strictly restrict redirect target to this project's Supabase OAuth authorize endpoint
  if (
    targetUrl.origin !== supabaseOrigin ||
    targetUrl.pathname !== "/auth/v1/authorize"
  ) {
    return NextResponse.redirect(`${origin}/`);
  }

  const isProd = process.env.NODE_ENV === "production";
  const response = NextResponse.redirect(targetUrl.toString(), { status: 302 });
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(NATIVE_OAUTH_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: 600,
    path: "/",
  });
  response.cookies.set(NATIVE_OAUTH_NEXT_COOKIE, safeNext, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: 600,
    path: "/",
  });

  return response;
}
