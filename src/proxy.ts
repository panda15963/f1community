import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isOwnerAdminEmail } from "@/config/admin";
import { env, hasSupabaseEnv } from "@/config/env";
import {
  NATIVE_OAUTH_COOKIE,
  NATIVE_OAUTH_NEXT_COOKIE,
  sanitizeRelativeRedirect,
} from "@/lib/security/guards";
import {
  COUNTRY_COOKIE_NAME,
  GEO_SIGNED_COOKIE_NAME,
  resolveTrustedGeoFromRequest,
  signGeoToken,
  VERIFIED_COUNTRY_HEADER,
  verifyGeoToken,
  type VerifiedGeo,
} from "@/lib/security/geo";
import type { Database } from "@/types/database";

export { COUNTRY_COOKIE_NAME, GEO_SIGNED_COOKIE_NAME };

const GEO_COOKIE_MAX_AGE = 60 * 60 * 6; // 6 hours
const AUTH_REQUIRED_PREFIXES = [
  "/profile",
  "/pricing/success",
  "/pricing/fail",
];

const GUEST_ONLY_PATHS = new Set([
  "/login",
  "/signup",
  "/forgot-password",
]);

const CACHEABLE_PUBLIC_API_PREFIXES = [
  "/api/f1/races",
  "/api/f1/standings",
  "/api/f1/videos",
  "/api/f1/circuit-telemetry",
  "/api/f1/circuit-weather",
  "/api/f1/race-telemetry",
  "/api/f1/team-radio",
  "/api/radio/countries",
  "/api/radio/stations",
];

async function attachGeoCookies(
  request: NextRequest,
  response: NextResponse,
  geo: VerifiedGeo
) {
  // Skip Set-Cookie on cacheable public GET API routes so CDN s-maxage caching stays intact
  const { pathname } = request.nextUrl;
  if (
    request.method === "GET" &&
    CACHEABLE_PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    return;
  }

  const isProd = process.env.NODE_ENV === "production";

  // 1. Authoritative httpOnly HMAC-SHA256 signed cookie (only re-sign if missing, invalid, or changed)
  const existingSigned = request.cookies.get(GEO_SIGNED_COOKIE_NAME)?.value;
  const existingVerified = existingSigned
    ? await verifyGeoToken(existingSigned, geo.clientIpHash)
    : null;
  const shouldRefreshSigned =
    !existingVerified ||
    existingVerified.countryCode !== geo.countryCode ||
    existingVerified.isTor !== geo.isTor;

  if (shouldRefreshSigned) {
    const signedToken = await signGeoToken(geo);
    response.cookies.set(GEO_SIGNED_COOKIE_NAME, signedToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      maxAge: GEO_COOKIE_MAX_AGE,
      path: "/",
    });
  }

  // 2. Non-authoritative UI hint cookie (forcefully overwritten if client tampered with it)
  if (request.cookies.get(COUNTRY_COOKIE_NAME)?.value !== geo.countryCode) {
    response.cookies.set(COUNTRY_COOKIE_NAME, geo.countryCode, {
      httpOnly: false,
      sameSite: "lax",
      secure: isProd,
      maxAge: GEO_COOKIE_MAX_AGE,
      path: "/",
    });
  }
}

/**
 * Next.js 16 Proxy for tamper-resistant IP country verification (HMAC-SHA256)
 * and keeping Supabase Auth session cookies refreshed.
 */
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Catch native Capacitor OAuth returns even if Supabase falls back to Site URL (/?code=...)
  // Redirect to same-origin /auth/native-return (HTTPS) so Chrome Service Workers never crash
  // trying to follow a custom scheme 302, and /auth/native-return serves the intent:// handoff page.
  if (
    request.cookies.get(NATIVE_OAUTH_COOKIE)?.value === "1" &&
    pathname !== "/auth/native-start" &&
    pathname !== "/auth/native-return" &&
    pathname !== "/auth/callback" &&
    (searchParams.has("code") || searchParams.has("error"))
  ) {
    const code = searchParams.get("code");
    const oauthError = searchParams.get("error");
    const oauthErrorDescription = searchParams.get("error_description");
    const safeNext = sanitizeRelativeRedirect(
      request.cookies.get(NATIVE_OAUTH_NEXT_COOKIE)?.value,
      request.url,
      "/"
    );
    const returnUrl = new URL("/auth/native-return", request.url);
    returnUrl.searchParams.set("flow", "oauth");
    returnUrl.searchParams.set("next", safeNext);
    if (code) returnUrl.searchParams.set("code", code);
    if (oauthError) returnUrl.searchParams.set("error", oauthError);
    if (oauthErrorDescription) {
      returnUrl.searchParams.set("error_description", oauthErrorDescription);
    }

    const bounce = NextResponse.redirect(returnUrl, { status: 302 });
    bounce.headers.set("Cache-Control", "no-store");
    bounce.cookies.delete(NATIVE_OAUTH_COOKIE);
    bounce.cookies.delete(NATIVE_OAUTH_NEXT_COOKIE);
    return bounce;
  }

  const geo = await resolveTrustedGeoFromRequest(request);
  const isAdminPath =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/api/admin/");

  // Optional production geo-fence for Admin Console when ADMIN_KOREA_ONLY=true
  if (
    isAdminPath &&
    process.env.NODE_ENV === "production" &&
    process.env.ADMIN_KOREA_ONLY === "true" &&
    !geo.isKorea
  ) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Forbidden: admin access is restricted to Korea region." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Strip any inbound spoofed internal header and inject verified country code
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(VERIFIED_COUNTRY_HEADER);
  requestHeaders.set(VERIFIED_COUNTRY_HEADER, geo.countryCode);

  if (!hasSupabaseEnv()) {
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    await attachGeoCookies(request, response, geo);
    return response;
  }

  let response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  const supabase = createServerClient<Database>(
    env.supabaseUrl,
    env.supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({
            request: { headers: requestHeaders },
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Defense-in-depth: block non-owner access to /admin and /api/admin/* at the proxy boundary
  if (isAdminPath && (!user || !isOwnerAdminEmail(user.email))) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Require login for member-only pages (/profile, /pricing/success, /pricing/fail)
  const requiresAuth = AUTH_REQUIRED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (requiresAuth && !user) {
    const loginUrl = new URL("/login", request.url);
    const nextPath = sanitizeRelativeRedirect(
      `${pathname}${request.nextUrl.search}`,
      request.url,
      "/"
    );
    loginUrl.searchParams.set("next", nextPath);
    const redirectRes = NextResponse.redirect(loginUrl, { status: 302 });
    redirectRes.headers.set("Cache-Control", "no-store");
    await attachGeoCookies(request, redirectRes, geo);
    return redirectRes;
  }

  // Redirect already-authenticated users away from guest-only auth pages
  if (user && GUEST_ONLY_PATHS.has(pathname)) {
    const nextTarget = sanitizeRelativeRedirect(
      searchParams.get("next"),
      request.url,
      "/"
    );
    const redirectRes = NextResponse.redirect(new URL(nextTarget, request.url), {
      status: 302,
    });
    redirectRes.headers.set("Cache-Control", "no-store");
    await attachGeoCookies(request, redirectRes, geo);
    return redirectRes;
  }

  await attachGeoCookies(request, response, geo);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest|sw.js|icons/.*|downloads/.*).*)",
  ],
};
