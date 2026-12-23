import { NextResponse } from "next/server";
import { env, hasSpotifyEnv } from "@/config/env";
import {
  createSignedSpotifyState,
  getRequestOrigin,
} from "@/lib/spotify/oauthState";

const SPOTIFY_SCOPES = [
  "user-read-private",
  "user-read-email",
  "playlist-read-private",
  "playlist-read-collaborative",
  "streaming",
  "user-read-playback-state",
  "user-modify-playback-state",
].join(" ");

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = getRequestOrigin(request);
  const isNative = searchParams.get("native") === "1";
  const wantsJson = searchParams.get("format") === "json";

  if (!hasSpotifyEnv()) {
    if (wantsJson) {
      return NextResponse.json(
        { error: "unconfigured" },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.redirect(`${origin}/?spotify=unconfigured`);
  }

  const redirectUri =
    env.spotifyRedirectUri || `${origin}/api/spotify/callback`;

  const { state, nonce } = createSignedSpotifyState(
    origin,
    env.spotifyClientSecret,
    { native: isNative }
  );

  const params = new URLSearchParams({
    response_type: "code",
    client_id: env.spotifyClientId,
    scope: SPOTIFY_SCOPES,
    redirect_uri: redirectUri,
    state,
    show_dialog: "true",
  });

  const authorizeUrl = `https://accounts.spotify.com/authorize?${params.toString()}`;
  const response = wantsJson
    ? NextResponse.json(
        { authorizeUrl },
        { headers: { "Cache-Control": "no-store" } }
      )
    : NextResponse.redirect(authorizeUrl);

  response.cookies.set("f1_spotify_oauth_state", nonce, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 600,
    path: "/",
  });

  return response;
}
