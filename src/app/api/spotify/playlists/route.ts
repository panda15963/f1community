import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { hasSpotifyEnv } from "@/config/env";

interface SpotifyPlaylistApiItem {
  id: string;
  name: string;
  tracks?: { total?: number };
  owner?: { display_name?: string };
}

export async function GET() {
  const cookieStore = await cookies();
  if (!hasSpotifyEnv()) {
    return NextResponse.json({ playlists: [], error: "unconfigured" }, { status: 200 });
  }

  const accessToken = cookieStore.get("f1_spotify_access")?.value;
  if (!accessToken) {
    return NextResponse.json({ playlists: [], error: "unauthorized" }, { status: 401 });
  }

  const res = await fetch("https://api.spotify.com/v1/me/playlists?limit=20", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    return NextResponse.json(
      { playlists: [], error: "spotify_api_error" },
      { status: res.status }
    );
  }

  const data = (await res.json()) as { items?: SpotifyPlaylistApiItem[] };
  const playlists = (data.items ?? []).map((item) => ({
    id: item.id,
    type: "playlist" as const,
    title: item.name,
    subtitle: `${item.owner?.display_name ?? "Spotify"} · ${item.tracks?.total ?? 0} tracks`,
    uri: `spotify:playlist:${item.id}`,
  }));

  return NextResponse.json({ playlists });
}
