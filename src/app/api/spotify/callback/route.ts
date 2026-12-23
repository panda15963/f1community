import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { env, hasSpotifyEnv } from "@/config/env";
import {
  applySpotifySessionCookies,
  encryptSpotifyHandoff,
  getRequestOrigin,
  isLoopbackOrigin,
  verifySignedSpotifyState,
} from "@/lib/spotify/oauthState";

interface SpotifyTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
}

function getCallbackOrigin(request: Request): string {
  if (env.spotifyRedirectUri) {
    try {
      return new URL(env.spotifyRedirectUri).origin;
    } catch {
      // Fall back to request host
    }
  }
  return getRequestOrigin(request);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const callbackOrigin = getCallbackOrigin(request);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (!state || !hasSpotifyEnv()) {
    return NextResponse.redirect(`${callbackOrigin}/?spotify=error`);
  }

  const verifiedState = verifySignedSpotifyState(
    state,
    env.spotifyClientSecret
  );
  if (!verifiedState) {
    return NextResponse.redirect(`${callbackOrigin}/?spotify=state_mismatch`);
  }

  const isNativeHandoff = Boolean(verifiedState.native);
  const redirectNativeError = (codeStr: string) =>
    new Response(null, {
      status: 302,
      headers: {
        Location: `com.f1community.app://auth/spotify?error=${encodeURIComponent(codeStr)}`,
        "Cache-Control": "no-store",
      },
    });

  if (error || !code) {
    return isNativeHandoff
      ? redirectNativeError(error || "cancelled")
      : NextResponse.redirect(`${callbackOrigin}/?spotify=error`);
  }

  const isDevLoopbackBridge =
    process.env.NODE_ENV !== "production" &&
    verifiedState.returnOrigin !== callbackOrigin &&
    isLoopbackOrigin(callbackOrigin) &&
    isLoopbackOrigin(verifiedState.returnOrigin);

  const safeReturnOrigin = isDevLoopbackBridge
    ? verifiedState.returnOrigin
    : callbackOrigin;

  if (!isDevLoopbackBridge && !isNativeHandoff) {
    const cookieStore = await cookies();
    const savedNonce = cookieStore.get("f1_spotify_oauth_state")?.value;
    if (!savedNonce || savedNonce !== verifiedState.nonce) {
      return NextResponse.redirect(
        `${safeReturnOrigin}/?spotify=state_mismatch`
      );
    }
  }

  const basicAuth = Buffer.from(
    `${env.spotifyClientId}:${env.spotifyClientSecret}`
  ).toString("base64");

  const redirectUri =
    env.spotifyRedirectUri || `${callbackOrigin}/api/spotify/callback`;

  const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenResponse.ok) {
    return isNativeHandoff
      ? redirectNativeError("token_error")
      : NextResponse.redirect(`${safeReturnOrigin}/?spotify=token_error`);
  }

  const tokenData = (await tokenResponse.json()) as SpotifyTokenResponse;
  if (!tokenData.access_token) {
    return isNativeHandoff
      ? redirectNativeError("token_error")
      : NextResponse.redirect(`${safeReturnOrigin}/?spotify=token_error`);
  }

  // Native Capacitor app handoff:
  // Bounce encrypted single-use tokens back to the app WebView via custom URL scheme,
  // where /api/spotify/complete verifies the WebView's httpOnly state cookie.
  if (isNativeHandoff) {
    const handoffToken = encryptSpotifyHandoff(
      {
        nonce: verifiedState.nonce,
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresIn: tokenData.expires_in ?? 3600,
        native: true,
      },
      env.spotifyClientSecret
    );
    return new Response(null, {
      status: 302,
      headers: {
        Location: `com.f1community.app://auth/spotify?token=${encodeURIComponent(handoffToken)}`,
        "Cache-Control": "no-store",
      },
    });
  }

  // In local dev, if user started on http://localhost:3000 while Spotify called back
  // http://127.0.0.1:3000, hand off encrypted tokens to localhost's /api/spotify/complete
  // so cookies are issued directly on http://localhost:3000.
  if (isDevLoopbackBridge) {
    const handoffToken = encryptSpotifyHandoff(
      {
        nonce: verifiedState.nonce,
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresIn: tokenData.expires_in ?? 3600,
      },
      env.spotifyClientSecret
    );
    return NextResponse.redirect(
      `${safeReturnOrigin}/api/spotify/complete?token=${encodeURIComponent(handoffToken)}`
    );
  }

  const response = NextResponse.redirect(
    `${safeReturnOrigin}/?spotify=connected`
  );
  applySpotifySessionCookies(response, {
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token,
    expiresIn: tokenData.expires_in ?? 3600,
  });

  return response;
}
