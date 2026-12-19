import { NextResponse } from "next/server";
import { hasSpotifyEnv } from "@/config/env";
import {
  applySpotifySessionCookies,
  fetchSpotifyUserApi,
} from "@/lib/spotify/oauthState";

interface SpotifyProfile {
  id: string;
  display_name?: string;
  product?: string;
}

const DISCONNECTED = (configured: boolean) =>
  NextResponse.json({
    configured,
    connected: false,
    profile: null,
    accessToken: null,
  });

export async function GET() {
  if (!hasSpotifyEnv()) return DISCONNECTED(false);

  const { res, accessToken, refreshed } = await fetchSpotifyUserApi(
    "https://api.spotify.com/v1/me"
  );
  if (!res?.ok || !accessToken) return DISCONNECTED(true);

  const profile = (await res.json()) as SpotifyProfile;
  const response = NextResponse.json({
    configured: true,
    connected: true,
    profile: {
      id: profile.id,
      displayName: profile.display_name ?? profile.id,
      isPremium: profile.product === "premium",
    },
    accessToken,
  });

  if (refreshed) applySpotifySessionCookies(response, refreshed);
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ disconnected: true });
  response.cookies.delete("f1_spotify_access");
  response.cookies.delete("f1_spotify_refresh");
  response.cookies.delete("f1_spotify_oauth_state");
  return response;
}
