import { NextResponse, type NextRequest } from "next/server";
import { hasSpotifyEnv } from "@/config/env";
import { enforceSameOrigin } from "@/lib/security/guards";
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
  NextResponse.json(
    {
      configured,
      connected: false,
      profile: null,
      accessToken: null,
    },
    { headers: { "Cache-Control": "no-store, private" } }
  );

export async function GET() {
  if (!hasSpotifyEnv()) return DISCONNECTED(false);

  const { res, accessToken, refreshed } = await fetchSpotifyUserApi(
    "https://api.spotify.com/v1/me"
  );
  if (!res?.ok || !accessToken) return DISCONNECTED(true);

  const profile = (await res.json()) as SpotifyProfile;
  const response = NextResponse.json(
    {
      configured: true,
      connected: true,
      profile: {
        id: profile.id,
        displayName: profile.display_name ?? profile.id,
        isPremium: profile.product === "premium",
      },
      accessToken,
    },
    { headers: { "Cache-Control": "no-store, private" } }
  );

  if (refreshed) applySpotifySessionCookies(response, refreshed);
  return response;
}

export async function DELETE(request: NextRequest) {
  const originError = enforceSameOrigin(request);
  if (originError) return originError;

  const response = NextResponse.json(
    { disconnected: true },
    { headers: { "Cache-Control": "no-store, private" } }
  );
  response.cookies.delete("f1_spotify_access");
  response.cookies.delete("f1_spotify_refresh");
  response.cookies.delete("f1_spotify_oauth_state");
  return response;
}
