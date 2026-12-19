import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env, hasSupabaseEnv } from "@/config/env";
import type { Database } from "@/types/database";

export const COUNTRY_COOKIE_NAME = "f1-country";

function detectCountryCode(request: NextRequest): string {
  // Allow ?country=KR / ?country=US testing in local development
  if (process.env.NODE_ENV !== "production") {
    const queryCountry = request.nextUrl.searchParams
      .get("country")
      ?.trim()
      .toUpperCase();
    if (queryCountry && /^[A-Z]{2}$/.test(queryCountry)) {
      return queryCountry;
    }
  }

  // Standard CDN / Edge IP geolocation headers (Vercel, Cloudflare, CloudFront)
  const headerCountry = (
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    request.headers.get("cloudfront-viewer-country") ??
    request.headers.get("x-country-code")
  )
    ?.trim()
    .toUpperCase();

  if (headerCountry && /^[A-Z]{2}$/.test(headerCountry)) {
    return headerCountry;
  }

  // Local dev fallback: respect existing dev test cookie, else infer from Accept-Language
  const existingCookie = request.cookies
    .get(COUNTRY_COOKIE_NAME)
    ?.value?.trim()
    .toUpperCase();
  if (existingCookie && /^[A-Z]{2}$/.test(existingCookie)) {
    return existingCookie;
  }

  const acceptLang = request.headers.get("accept-language") ?? "";
  return /(?:^|,)\s*ko(?:-KR)?\b/i.test(acceptLang) ? "KR" : "US";
}

function attachCountryCookie(
  request: NextRequest,
  response: NextResponse,
  countryCode: string
) {
  if (request.cookies.get(COUNTRY_COOKIE_NAME)?.value !== countryCode) {
    response.cookies.set(COUNTRY_COOKIE_NAME, countryCode, {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24,
      path: "/",
    });
  }
}

/**
 * Next.js 16 Proxy for IP country detection and keeping Supabase Auth session cookies refreshed.
 * Safely passes requests through when Supabase env vars are not configured.
 */
export async function proxy(request: NextRequest) {
  const countryCode = detectCountryCode(request);

  if (!hasSupabaseEnv()) {
    const response = NextResponse.next({ request });
    attachCountryCookie(request, response, countryCode);
    return response;
  }

  let response = NextResponse.next({ request });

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
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  await supabase.auth.getUser();
  attachCountryCookie(request, response, countryCode);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest|sw.js|icons/.*).*)",
  ],
};
