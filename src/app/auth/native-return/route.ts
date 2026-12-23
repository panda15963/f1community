import {
  NATIVE_OAUTH_COOKIE,
  NATIVE_OAUTH_NEXT_COOKIE,
  sanitizeRelativeRedirect,
} from "@/lib/security/guards";
import { createNativeAppReturnResponse } from "@/lib/security/nativeReturnHtml";

/**
 * Dedicated HTTPS endpoint under /auth/* (bypassed by Service Worker) that serves
 * the native app return HTML page after OAuth redirects via Site URL fallback.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const flow = searchParams.get("flow") || "oauth";
  const oauthError = searchParams.get("error");
  const oauthErrorDescription = searchParams.get("error_description");
  const safeNext = sanitizeRelativeRedirect(
    searchParams.get("next"),
    origin,
    "/"
  );

  const deepLinkParams = new URLSearchParams({ flow, next: safeNext });
  if (code) deepLinkParams.set("code", code);
  if (oauthError) deepLinkParams.set("error", oauthError);
  if (oauthErrorDescription) {
    deepLinkParams.set("error_description", oauthErrorDescription);
  }

  return createNativeAppReturnResponse({
    path: "/callback",
    params: deepLinkParams,
    clearCookies: [NATIVE_OAUTH_COOKIE, NATIVE_OAUTH_NEXT_COOKIE],
  });
}
