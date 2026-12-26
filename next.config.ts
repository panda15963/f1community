import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  // Next.js hydration, theme init script, Spotify Web Playback SDK, Toss Payments SDK, Paddle.js, Google Maps JS API, Vercel Analytics
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"} https://sdk.scdn.co https://js.tosspayments.com https://*.tosspayments.com https://cdn.paddle.com https://maps.googleapis.com https://maps.gstatic.com https://*.googleapis.com https://va.vercel-scripts.com`,
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https:",
  // Audio streams for global radio proxy/direct + Spotify SDK + OpenF1 team radio
  "media-src 'self' blob: https: http:",
  // APIs & WebSockets: Supabase, Spotify (incl. Web Playback SDK), Toss Payments, Paddle Billing, Google Maps, OpenF1, Jolpica, Vercel Analytics
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.spotify.com wss://*.spotify.com https://*.scdn.co https://*.tosspayments.com https://*.toss.im https://*.paddle.com https://maps.googleapis.com https://maps.gstatic.com https://*.googleapis.com https://*.gstatic.com https://api.openf1.org https://api.jolpi.ca https://vitals.vercel-insights.com https://va.vercel-scripts.com",
  // Embedded players & maps: Spotify IFrame, YouTube official F1 embeds, Google Maps, Toss Payments & Paddle checkout
  "frame-src 'self' https://open.spotify.com https://www.youtube.com https://www.youtube-nocookie.com https://maps.google.com https://www.google.com https://*.tosspayments.com https://*.toss.im https://*.paddle.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.spotify.com https://*.supabase.co https://*.tosspayments.com https://*.toss.im",
  "frame-ancestors 'self'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), usb=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/downloads/:path*.apk",
        headers: [
          {
            key: "Content-Type",
            value: "application/vnd.android.package-archive",
          },
          {
            key: "Content-Disposition",
            value: 'attachment; filename="F1Community.apk"',
          },
          {
            key: "Cache-Control",
            value: "public, max-age=3600, must-revalidate",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/(.*)",
        headers: SECURITY_HEADERS,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
