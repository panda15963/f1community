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
  paddleEnv:
    process.env.NEXT_PUBLIC_PADDLE_ENV === "production"
      ? ("production" as const)
      : ("sandbox" as const),
  paddleClientToken: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN ?? "",
  paddleApiKey: process.env.PADDLE_API_KEY ?? "",
  paddleWebhookSecret: process.env.PADDLE_WEBHOOK_SECRET ?? "",
  paddlePriceProMonthly: process.env.PADDLE_PRICE_PRO_MONTHLY ?? "",
  paddlePriceProYearly: process.env.PADDLE_PRICE_PRO_YEARLY ?? "",
  paddlePriceVipMonthly: process.env.PADDLE_PRICE_VIP_MONTHLY ?? "",
  paddlePriceVipYearly: process.env.PADDLE_PRICE_VIP_YEARLY ?? "",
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

export function hasPaddleServerEnv(): boolean {
  return Boolean(
    env.paddleClientToken &&
      env.paddleApiKey &&
      (env.paddlePriceProMonthly ||
        env.paddlePriceProYearly ||
        env.paddlePriceVipMonthly ||
        env.paddlePriceVipYearly)
  );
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
