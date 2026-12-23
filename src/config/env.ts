export const env = {
  supabaseUrl:
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "",
  supabasePublishableKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.SUPABASE_PUBLISHABLE_KEY ??
    "",
  vapidPublicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "",
  spotifyClientId: process.env.SPOTIFY_CLIENT_ID ?? "",
  spotifyClientSecret: process.env.SPOTIFY_CLIENT_SECRET ?? "",
  spotifyRedirectUri: process.env.SPOTIFY_REDIRECT_URI ?? "",
  tossClientKey: process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY ?? "",
  tossSecretKey: process.env.TOSS_SECRET_KEY ?? "",
  googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
  youtubeApiKey: process.env.YOUTUBE_API_KEY ?? "",
} as const;

export function hasSupabaseEnv(): boolean {
  return Boolean(env.supabaseUrl && env.supabasePublishableKey);
}

export function hasSpotifyEnv(): boolean {
  return Boolean(env.spotifyClientId && env.spotifyClientSecret);
}

export function hasTossClientEnv(): boolean {
  return Boolean(env.tossClientKey);
}

export function hasTossServerEnv(): boolean {
  return Boolean(env.tossClientKey && env.tossSecretKey);
}

export function hasYouTubeEnv(): boolean {
  return Boolean(env.youtubeApiKey);
}

export function assertSupabaseEnv(): { url: string; key: string } {
  const { supabaseUrl, supabasePublishableKey } = env;
  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error(
      "Missing Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)."
    );
  }
  return { url: supabaseUrl, key: supabasePublishableKey };
}
