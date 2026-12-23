import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { env } from "@/config/env";

const STATE_TTL_MS = 10 * 60 * 1000;
const HANDOFF_TTL_MS = 60 * 1000;

export interface SpotifyStatePayload {
  nonce: string;
  returnOrigin: string;
  native?: boolean;
  exp: number;
}

export interface SpotifyHandoffPayload {
  nonce: string;
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
  native?: boolean;
  exp: number;
}

declare global {
  var __spotifyConsumedHandoffs: Map<string, number> | undefined;
}

function getConsumedMap(): Map<string, number> {
  if (!globalThis.__spotifyConsumedHandoffs) {
    globalThis.__spotifyConsumedHandoffs = new Map();
  }
  const now = Date.now();
  for (const [k, exp] of globalThis.__spotifyConsumedHandoffs) {
    if (exp < now) globalThis.__spotifyConsumedHandoffs.delete(k);
  }
  return globalThis.__spotifyConsumedHandoffs;
}

export function getRequestOrigin(request: Request): string {
  const url = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const host = forwardedHost ?? request.headers.get("host");
  const proto =
    request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return host ? `${proto}://${host}` : url.origin;
}

export function isLoopbackOrigin(origin: string): boolean {
  try {
    const parsed = new URL(origin);
    return (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

export function createSignedSpotifyState(
  returnOrigin: string,
  secret: string,
  options?: { native?: boolean }
): { state: string; nonce: string } {
  const nonce = randomBytes(16).toString("hex");
  const payload: SpotifyStatePayload = {
    nonce,
    returnOrigin,
    ...(options?.native ? { native: true } : {}),
    exp: Date.now() + STATE_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = createHmac("sha256", secret).update(encoded).digest("base64url");
  return { state: `${encoded}.${sig}`, nonce };
}

export function verifySignedSpotifyState(
  state: string,
  secret: string
): SpotifyStatePayload | null {
  const parts = state.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<SpotifyStatePayload>;
    if (
      typeof parsed.nonce !== "string" ||
      typeof parsed.returnOrigin !== "string" ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return {
      nonce: parsed.nonce,
      returnOrigin: parsed.returnOrigin,
      native: Boolean(parsed.native),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

function deriveAesKey(secret: string): Buffer {
  return createHash("sha256").update(`f1-spotify-handoff:${secret}`).digest();
}

export function encryptSpotifyHandoff(
  data: Omit<SpotifyHandoffPayload, "exp">,
  secret: string
): string {
  const payload: SpotifyHandoffPayload = {
    ...data,
    exp: Date.now() + HANDOFF_TTL_MS,
  };
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", deriveAesKey(secret), iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    iv.toString("base64url"),
    tag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function consumeSpotifyHandoff(
  token: string,
  secret: string
): SpotifyHandoffPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [ivB64, tagB64, encB64] = parts;
  if (!ivB64 || !tagB64 || !encB64) return null;

  try {
    const iv = Buffer.from(ivB64, "base64url");
    const tag = Buffer.from(tagB64, "base64url");
    const encrypted = Buffer.from(encB64, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", deriveAesKey(secret), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]).toString("utf8");

    const parsed = JSON.parse(decrypted) as Partial<SpotifyHandoffPayload>;
    if (
      typeof parsed.nonce !== "string" ||
      typeof parsed.accessToken !== "string" ||
      typeof parsed.expiresIn !== "number" ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return null;
    }

    const consumed = getConsumedMap();
    if (consumed.has(parsed.nonce)) return null;
    consumed.set(parsed.nonce, parsed.exp);

    return {
      nonce: parsed.nonce,
      accessToken: parsed.accessToken,
      refreshToken:
        typeof parsed.refreshToken === "string"
          ? parsed.refreshToken
          : undefined,
      expiresIn: parsed.expiresIn,
      native: Boolean(parsed.native),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export interface SpotifyRefreshedTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

export async function refreshSpotifyAccessToken(
  refreshToken: string,
  clientId = env.spotifyClientId,
  clientSecret = env.spotifyClientSecret
): Promise<SpotifyRefreshedTokens | null> {
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  );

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
    cache: "no-store",
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) return null;
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in ?? 3600,
  };
}

/**
 * Calls a Spotify Web API endpoint with the user's access cookie,
 * transparently refreshing via refresh_token on missing cookie or 401.
 */
export async function fetchSpotifyUserApi(url: string): Promise<{
  res: Response | null;
  accessToken: string | null;
  refreshed: SpotifyRefreshedTokens | null;
}> {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get("f1_spotify_access")?.value ?? null;
  const refreshToken = cookieStore.get("f1_spotify_refresh")?.value ?? null;
  let refreshed: SpotifyRefreshedTokens | null = null;

  if (!accessToken && refreshToken) {
    refreshed = await refreshSpotifyAccessToken(refreshToken);
    accessToken = refreshed?.accessToken ?? null;
  }
  if (!accessToken) {
    return { res: null, accessToken: null, refreshed: null };
  }

  const doFetch = (token: string) =>
    fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

  let res = await doFetch(accessToken);
  if (res.status === 401 && refreshToken && !refreshed) {
    refreshed = await refreshSpotifyAccessToken(refreshToken);
    if (refreshed) {
      accessToken = refreshed.accessToken;
      res = await doFetch(accessToken);
    }
  }

  return { res, accessToken, refreshed };
}

export function applySpotifySessionCookies(
  response: NextResponse,
  tokens: { accessToken: string; refreshToken?: string; expiresIn: number }
) {
  const secure = process.env.NODE_ENV === "production";
  response.cookies.delete("f1_spotify_oauth_state");
  response.cookies.set("f1_spotify_access", tokens.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    maxAge: Math.max((tokens.expiresIn ?? 3600) - 60, 300),
    path: "/",
  });

  if (tokens.refreshToken) {
    response.cookies.set("f1_spotify_refresh", tokens.refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
  }
}
