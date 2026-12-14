export type SpotifyResourceType =
  | "track"
  | "album"
  | "playlist"
  | "episode"
  | "show";

export interface SpotifyEmbedItem {
  id: string;
  type: SpotifyResourceType;
  title: string;
  subtitle?: string;
  uri: string;
}

export const F1_CURATED_SPOTIFY_PRESETS: SpotifyEmbedItem[] = [
  {
    id: "6vZxdK8F5VqytnXgNrjHRM",
    type: "album",
    title: "Formula 1 Theme",
    subtitle: "Brian Tyler · Official F1 Anthem",
    uri: "spotify:album:6vZxdK8F5VqytnXgNrjHRM",
  },
  {
    id: "0zJisb1zHmdtKzQ5TYbPEo",
    type: "playlist",
    title: "Formula 1 Official Playlist",
    subtitle: "Race Weekend & Driving Mix",
    uri: "spotify:playlist:0zJisb1zHmdtKzQ5TYbPEo",
  },
  {
    id: "44YvwJyqsCEEhNZBxuXZQ9",
    type: "show",
    title: "F1: Beyond The Grid",
    subtitle: "Official Formula 1 Podcast",
    uri: "spotify:show:44YvwJyqsCEEhNZBxuXZQ9",
  },
];

const SPOTIFY_URL_REGEX =
  /https?:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]{10,32})/i;
const SPOTIFY_URI_REGEX =
  /spotify:(track|album|playlist|episode|show):([a-zA-Z0-9]{10,32})/i;
const SPOTIFY_GLOBAL_URL_REGEX =
  /https?:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]{10,32})/gi;

export function parseSpotifyInput(
  raw: string,
  customTitle?: string
): SpotifyEmbedItem | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(SPOTIFY_URL_REGEX);
  const uriMatch = trimmed.match(SPOTIFY_URI_REGEX);
  const match = urlMatch ?? uriMatch;
  if (!match) return null;

  const type = match[1].toLowerCase() as SpotifyResourceType;
  const id = match[2];

  return {
    id,
    type,
    title: customTitle?.trim() || `Spotify ${type.toUpperCase()}`,
    subtitle: `open.spotify.com/${type}/${id}`,
    uri: `spotify:${type}:${id}`,
  };
}

export function extractSpotifyEmbedsFromText(text: string): SpotifyEmbedItem[] {
  const seen = new Set<string>();
  const results: SpotifyEmbedItem[] = [];

  for (const match of text.matchAll(SPOTIFY_GLOBAL_URL_REGEX)) {
    const type = match[1].toLowerCase() as SpotifyResourceType;
    const id = match[2];
    const key = `${type}:${id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    results.push({
      id,
      type,
      title: `Spotify ${type.toUpperCase()}`,
      uri: `spotify:${type}:${id}`,
    });
  }

  return results;
}

export function buildSpotifyEmbedUrl(
  type: SpotifyResourceType,
  id: string,
  resolvedTheme: "light" | "dark"
): string {
  // theme=0 is dark embed, theme=1 is light embed
  const themeParam = resolvedTheme === "dark" ? "0" : "1";
  return `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=${themeParam}`;
}
