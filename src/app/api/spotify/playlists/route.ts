import { NextResponse } from "next/server";
import { hasSpotifyEnv } from "@/config/env";
import {
  applySpotifySessionCookies,
  fetchSpotifyUserApi,
} from "@/lib/spotify/oauthState";

interface SpotifyPlaylistApiItem {
  id: string;
  name: string;
  tracks?: { total?: number };
  owner?: { display_name?: string };
}

export async function GET() {
  if (!hasSpotifyEnv()) {
    return NextResponse.json({ playlists: [], error: "unconfigured" });
  }

  const { res, refreshed } = await fetchSpotifyUserApi(
    "https://api.spotify.com/v1/me/playlists?limit=20"
  );
  if (!res) {
    return NextResponse.json(
      { playlists: [], error: "unauthorized" },
      { status: 401 }
    );
  }
  if (!res.ok) {
    return NextResponse.json(
      { playlists: [], error: "spotify_api_error" },
      { status: res.status }
    );
  }

  const data = (await res.json()) as {
    items?: Array<SpotifyPlaylistApiItem | null>;
  };
  const playlists = (data.items ?? [])
    .filter((item): item is SpotifyPlaylistApiItem => Boolean(item?.id))
    .map((item) => ({
      id: item.id,
      type: "playlist" as const,
      title: item.name,
      subtitle: `${item.owner?.display_name ?? "Spotify"} · ${item.tracks?.total ?? 0} tracks`,
      uri: `spotify:playlist:${item.id}`,
    }));

  const response = NextResponse.json({ playlists });
  if (refreshed) applySpotifySessionCookies(response, refreshed);
  return response;
}
