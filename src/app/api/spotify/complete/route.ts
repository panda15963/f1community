import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { env, hasSpotifyEnv } from "@/config/env";
import {
  applySpotifySessionCookies,
  consumeSpotifyHandoff,
  getRequestOrigin,
  isLoopbackOrigin,
} from "@/lib/spotify/oauthState";

/**
 * Encrypted Spotify OAuth handoff endpoint:
 * - Native Capacitor app: allows Custom Tab callback to hand off encrypted tokens
 *   back to the app WebView with end-to-end httpOnly CSRF nonce verification.
 * - Local dev loopback bridge: allows http://127.0.0.1:3000 callback to issue
 *   httpOnly session cookies on http://localhost:3000.
 */
export async function GET(request: Request) {
  const origin = getRequestOrigin(request);
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  const wantsJson = searchParams.get("format") === "json";

  const fail = (reason: string, status = 400) =>
    wantsJson
      ? NextResponse.json(
          { connected: false, error: reason },
          { status, headers: { "Cache-Control": "no-store" } }
        )
      : NextResponse.redirect(`${origin}/?spotify=${reason}`);

  if (!token || !hasSpotifyEnv()) {
    return fail("error");
  }

  const payload = consumeSpotifyHandoff(token, env.spotifyClientSecret);
  if (!payload) {
    return fail("state_mismatch", 403);
  }

  const isAllowedLoopback =
    process.env.NODE_ENV !== "production" && isLoopbackOrigin(origin);
  if (!payload.native && !isAllowedLoopback) {
    return fail("error", 403);
  }

  const cookieStore = await cookies();
  const savedNonce = cookieStore.get("f1_spotify_oauth_state")?.value;
  if (!savedNonce || savedNonce !== payload.nonce) {
    return fail("state_mismatch", 403);
  }

  const response = wantsJson
    ? NextResponse.json(
        { connected: true },
        { headers: { "Cache-Control": "no-store" } }
      )
    : NextResponse.redirect(`${origin}/?spotify=connected`);
  applySpotifySessionCookies(response, {
    accessToken: payload.accessToken,
    refreshToken: payload.refreshToken,
    expiresIn: payload.expiresIn,
  });

  return response;
}
