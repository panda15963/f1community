import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { env, hasSpotifyEnv } from "@/config/env";

interface SpotifyTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error || !code || !state || !hasSpotifyEnv()) {
    return NextResponse.redirect(`${origin}/?spotify=error`);
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get("f1_spotify_oauth_state")?.value;
  if (!savedState || savedState !== state) {
    return NextResponse.redirect(`${origin}/?spotify=state_mismatch`);
  }

  const basicAuth = Buffer.from(
    `${env.spotifyClientId}:${env.spotifyClientSecret}`
  ).toString("base64");

  const redirectUri =
    env.spotifyRedirectUri || `${origin}/api/spotify/callback`;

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
    return NextResponse.redirect(`${origin}/?spotify=token_error`);
  }

  const tokenData = (await tokenResponse.json()) as SpotifyTokenResponse;
  if (!tokenData.access_token) {
    return NextResponse.redirect(`${origin}/?spotify=token_error`);
  }

  const response = NextResponse.redirect(`${origin}/?spotify=connected`);
  const secure = process.env.NODE_ENV === "production";

  response.cookies.delete("f1_spotify_oauth_state");
  response.cookies.set("f1_spotify_access", tokenData.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    maxAge: Math.max((tokenData.expires_in ?? 3600) - 60, 300),
    path: "/",
  });

  if (tokenData.refresh_token) {
    response.cookies.set("f1_spotify_refresh", tokenData.refresh_token, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
  }

  return response;
}
