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
 * Local-dev loopback handoff endpoint:
 * Allows Spotify OAuth callback on http://127.0.0.1:3000 to issue httpOnly
 * session cookies directly on http://localhost:3000 with full CSRF verification.
 */
export async function GET(request: Request) {
  const origin = getRequestOrigin(request);
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (
    process.env.NODE_ENV === "production" ||
    !isLoopbackOrigin(origin) ||
    !token ||
    !hasSpotifyEnv()
  ) {
    return NextResponse.redirect(`${origin}/?spotify=error`);
  }

  const payload = consumeSpotifyHandoff(token, env.spotifyClientSecret);
  if (!payload) {
    return NextResponse.redirect(`${origin}/?spotify=state_mismatch`);
  }

  const cookieStore = await cookies();
  const savedNonce = cookieStore.get("f1_spotify_oauth_state")?.value;
  if (!savedNonce || savedNonce !== payload.nonce) {
    return NextResponse.redirect(`${origin}/?spotify=state_mismatch`);
  }

  const response = NextResponse.redirect(`${origin}/?spotify=connected`);
  applySpotifySessionCookies(response, {
    accessToken: payload.accessToken,
    refreshToken: payload.refreshToken,
    expiresIn: payload.expiresIn,
  });

  return response;
}
