import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { env, hasSpotifyEnv } from "@/config/env";

interface SpotifyProfile {
  id: string;
  display_name?: string;
  email?: string;
  product?: string;
}

async function refreshAccessToken(refreshToken: string): Promise<{
  accessToken: string;
  expiresIn: number;
} | null> {
  const basicAuth = Buffer.from(
    `${env.spotifyClientId}:${env.spotifyClientSecret}`
  ).toString("base64");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) return null;
  return {
    accessToken: data.access_token,
    expiresIn: data.expires_in ?? 3600,
  };
}

export async function GET() {
  const cookieStore = await cookies();
  const configured = hasSpotifyEnv();
  if (!configured) {
    return NextResponse.json({
      configured: false,
      connected: false,
      profile: null,
      accessToken: null,
    });
  }

  let accessToken = cookieStore.get("f1_spotify_access")?.value ?? null;
  const refreshToken = cookieStore.get("f1_spotify_refresh")?.value ?? null;
  let refreshedExpiry: number | null = null;

  if (!accessToken && refreshToken) {
    const refreshed = await refreshAccessToken(refreshToken);
    if (refreshed) {
      accessToken = refreshed.accessToken;
      refreshedExpiry = refreshed.expiresIn;
    }
  }

  if (!accessToken) {
    return NextResponse.json({
      configured: true,
      connected: false,
      profile: null,
      accessToken: null,
    });
  }

  const profileRes = await fetch("https://api.spotify.com/v1/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!profileRes.ok) {
    return NextResponse.json({
      configured: true,
      connected: false,
      profile: null,
      accessToken: null,
    });
  }

  const profile = (await profileRes.json()) as SpotifyProfile;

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

  if (refreshedExpiry) {
    response.cookies.set("f1_spotify_access", accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: Math.max(refreshedExpiry - 60, 300),
      path: "/",
    });
  }

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ disconnected: true });
  response.cookies.delete("f1_spotify_access");
  response.cookies.delete("f1_spotify_refresh");
  response.cookies.delete("f1_spotify_oauth_state");
  return response;
}
