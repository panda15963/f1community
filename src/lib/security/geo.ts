import type { NextRequest } from "next/server";

/**
 * Authoritative httpOnly HMAC-SHA256 signed geolocation cookie.
 * Bound to a hashed client IP so it cannot be forged or replayed from another network.
 */
export const GEO_SIGNED_COOKIE_NAME = "f1-geo";

/**
 * Non-authoritative UI hint cookie (always overwritten by proxy.ts from verified geo).
 */
export const COUNTRY_COOKIE_NAME = "f1-country";

/**
 * Internal request header injected strictly by proxy.ts (any inbound value is stripped first).
 */
export const VERIFIED_COUNTRY_HEADER = "x-f1-verified-country";

const GEO_TOKEN_TTL_SECONDS = 60 * 60 * 6; // 6 hours

export type GeoDetectionSource =
  | "cloudflare"
  | "vercel"
  | "cloudfront"
  | "signed-cookie"
  | "dev-query"
  | "dev-fallback"
  | "unknown";

export interface VerifiedGeo {
  countryCode: string;
  isKorea: boolean;
  isTor: boolean;
  verified: boolean;
  source: GeoDetectionSource;
  clientIpHash: string;
}

interface SignedGeoPayload {
  /** ISO-3166-1 alpha-2 country code (or "XX" if unknown) */
  c: string;
  /** Detection source */
  s: GeoDetectionSource;
  /** Truncated SHA-256 hash of client IP to prevent cross-IP cookie replay */
  ip: string;
  /** Tor exit node flag */
  tor?: boolean;
  /** Unix timestamp (seconds) when token expires */
  exp: number;
}

const VALID_COUNTRY_RE = /^[A-Z]{2}$/;
const textEncoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
    const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
    const binary = atob(normalized + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

let ephemeralProdSecret: string | null = null;

function getSigningSecret(): string {
  const dedicated = process.env.GEO_SIGNING_SECRET?.trim();
  if (dedicated && dedicated.length >= 16) return dedicated;

  // Fallback chain derived strictly from server-only secrets (never NEXT_PUBLIC_*)
  const fallback =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SPOTIFY_CLIENT_SECRET?.trim();

  if (fallback) {
    return `f1-geo-v1:${fallback}`;
  }

  if (process.env.NODE_ENV === "production") {
    if (!ephemeralProdSecret) {
      const bytes = new Uint8Array(32);
      crypto.getRandomValues(bytes);
      ephemeralProdSecret = toBase64Url(bytes);
    }
    return ephemeralProdSecret;
  }

  return "f1-geo-local-dev-secret-change-in-production";
}

async function importHmacKey(): Promise<CryptoKey> {
  const secretBytes = textEncoder.encode(getSigningSecret());
  return crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function getTrustedProxyProvider(): "cloudflare" | "vercel" | "cloudfront" | "auto" {
  const configured = process.env.TRUSTED_PROXY_PROVIDER?.trim().toLowerCase();
  if (
    configured === "cloudflare" ||
    configured === "vercel" ||
    configured === "cloudfront"
  ) {
    return configured;
  }
  return process.env.VERCEL ? "vercel" : "auto";
}

/**
 * Extracts the client IP from platform-trusted proxy headers.
 * Prevents clients on direct Vercel deployments from spoofing cf-connecting-ip.
 */
export function extractClientIp(headers: Headers): string {
  const provider = getTrustedProxyProvider();

  if (provider === "cloudflare" || (provider === "auto" && headers.get("cf-ray"))) {
    const cfIp = headers.get("cf-connecting-ip")?.trim();
    if (cfIp) return cfIp;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;

  return "unknown";
}

/**
 * Produces a short, privacy-preserving salted hash of the client IP (never stores raw IP in cookies).
 */
export async function hashClientIp(ip: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    textEncoder.encode(`${getSigningSecret()}:ip:${ip}`)
  );
  return toBase64Url(new Uint8Array(digest).slice(0, 12));
}

export async function signGeoToken(geo: VerifiedGeo): Promise<string> {
  const payload: SignedGeoPayload = {
    c: geo.countryCode,
    s: geo.source,
    ip: geo.clientIpHash,
    ...(geo.isTor ? { tor: true } : {}),
    exp: Math.floor(Date.now() / 1000) + GEO_TOKEN_TTL_SECONDS,
  };

  const encodedPayload = toBase64Url(
    textEncoder.encode(JSON.stringify(payload))
  );
  const key = await importHmacKey();
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(encodedPayload)
  );
  const encodedSig = toBase64Url(new Uint8Array(signatureBuffer));
  return `${encodedPayload}.${encodedSig}`;
}

export async function verifyGeoToken(
  token: string | undefined | null,
  expectedClientIpHash: string
): Promise<VerifiedGeo | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, encodedSig] = parts;
  const providedSig = fromBase64Url(encodedSig);
  const payloadBytes = fromBase64Url(encodedPayload);
  if (!providedSig || !payloadBytes) return null;

  try {
    const key = await importHmacKey();
    const expectedSigBuffer = await crypto.subtle.sign(
      "HMAC",
      key,
      textEncoder.encode(encodedPayload)
    );
    const expectedSig = new Uint8Array(expectedSigBuffer);
    if (!timingSafeEqual(providedSig, expectedSig)) {
      return null;
    }

    const parsed = JSON.parse(
      new TextDecoder().decode(payloadBytes)
    ) as Partial<SignedGeoPayload>;

    if (
      typeof parsed.c !== "string" ||
      !VALID_COUNTRY_RE.test(parsed.c) ||
      typeof parsed.exp !== "number" ||
      typeof parsed.ip !== "string"
    ) {
      return null;
    }

    // Reject expired tokens
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    // Prevent cross-IP cookie replay (strictly require same client IP hash)
    if (parsed.ip !== expectedClientIpHash) {
      return null;
    }

    const isTor = Boolean(parsed.tor);
    return {
      countryCode: parsed.c,
      isKorea: !isTor && parsed.c === "KR",
      isTor,
      verified:
        parsed.s === "cloudflare" ||
        parsed.s === "vercel" ||
        parsed.s === "cloudfront",
      source: "signed-cookie",
      clientIpHash: parsed.ip,
    };
  } catch {
    return null;
  }
}

/**
 * Reads ONLY platform-injected edge geolocation headers matching the active hosting provider.
 * On direct Vercel deployments, ignores spoofable cf-ipcountry unless TRUSTED_PROXY_PROVIDER=cloudflare.
 */
function readTrustedEdgeCountry(headers: Headers): {
  countryCode: string;
  source: GeoDetectionSource;
  isTor: boolean;
} | null {
  const provider = getTrustedProxyProvider();

  const readCloudflare = () => {
    const cfCountry = headers.get("cf-ipcountry")?.trim().toUpperCase();
    if (!cfCountry) return null;
    if (cfCountry === "T1") {
      return { countryCode: "XX", source: "cloudflare" as const, isTor: true };
    }
    if (cfCountry !== "XX" && VALID_COUNTRY_RE.test(cfCountry)) {
      return { countryCode: cfCountry, source: "cloudflare" as const, isTor: false };
    }
    return null;
  };

  const readVercel = () => {
    const vercelCountry = headers.get("x-vercel-ip-country")?.trim().toUpperCase();
    if (vercelCountry && vercelCountry !== "XX" && VALID_COUNTRY_RE.test(vercelCountry)) {
      return { countryCode: vercelCountry, source: "vercel" as const, isTor: false };
    }
    return null;
  };

  const readCloudFront = () => {
    const cfViewerCountry = headers.get("cloudfront-viewer-country")?.trim().toUpperCase();
    if (cfViewerCountry && cfViewerCountry !== "XX" && VALID_COUNTRY_RE.test(cfViewerCountry)) {
      return { countryCode: cfViewerCountry, source: "cloudfront" as const, isTor: false };
    }
    return null;
  };

  if (provider === "vercel") return readVercel();
  if (provider === "cloudflare") return readCloudflare();
  if (provider === "cloudfront") return readCloudFront();

  // Auto-detect when not pinned to a single provider
  return (
    (headers.get("cf-ray") ? readCloudflare() : null) ??
    readVercel() ??
    readCloudFront()
  );
}

/**
 * Authoritative region resolution for Proxy & API Route Handlers.
 *
 * Security guarantees:
 * 1. Ignores spoofable client headers (x-country-code) and unsigned client cookies (f1-country).
 * 2. In production, ONLY trusts platform-injected CDN/Edge headers (Cloudflare, Vercel, CloudFront)
 *    or an unexpired, IP-bound HMAC-SHA256 signed httpOnly cookie (f1-geo).
 * 3. Explicitly blocks Tor exit nodes (cf-ipcountry=T1) from being classified as KR.
 * 4. In local development only, allows ?country=KR/US testing and Accept-Language fallback.
 */
export async function resolveTrustedGeoFromRequest(
  request: NextRequest
): Promise<VerifiedGeo> {
  const isProd = process.env.NODE_ENV === "production";
  const clientIp = extractClientIp(request.headers);
  const clientIpHash = await hashClientIp(clientIp);

  // 1. Local development test override (?country=KR or ?country=US)
  if (!isProd) {
    const queryCountry = request.nextUrl.searchParams
      .get("country")
      ?.trim()
      .toUpperCase();
    if (queryCountry && VALID_COUNTRY_RE.test(queryCountry)) {
      return {
        countryCode: queryCountry,
        isKorea: queryCountry === "KR",
        isTor: false,
        verified: false,
        source: "dev-query",
        clientIpHash,
      };
    }
  }

  // 2. Platform-injected edge geolocation headers (highest trust)
  const edgeGeo = readTrustedEdgeCountry(request.headers);
  if (edgeGeo) {
    return {
      countryCode: edgeGeo.countryCode,
      isKorea: !edgeGeo.isTor && edgeGeo.countryCode === "KR",
      isTor: edgeGeo.isTor,
      verified: true,
      source: edgeGeo.source,
      clientIpHash,
    };
  }

  // 3. Previously signed, unexpired, IP-bound httpOnly cookie (f1-geo)
  const signedCookie = request.cookies.get(GEO_SIGNED_COOKIE_NAME)?.value;
  const fromSignedCookie = await verifyGeoToken(signedCookie, clientIpHash);
  if (fromSignedCookie) {
    return fromSignedCookie;
  }

  // 4. Local development fallback only (never trusted in production)
  if (!isProd) {
    const acceptLang = request.headers.get("accept-language") ?? "";
    const devCountry = /(?:^|,)\s*ko(?:-KR)?\b/i.test(acceptLang) ? "KR" : "US";
    return {
      countryCode: devCountry,
      isKorea: devCountry === "KR",
      isTor: false,
      verified: false,
      source: "dev-fallback",
      clientIpHash,
    };
  }

  // 5. Production fail-closed default when no trusted CDN header exists
  return {
    countryCode: "XX",
    isKorea: false,
    isTor: false,
    verified: false,
    source: "unknown",
    clientIpHash,
  };
}
