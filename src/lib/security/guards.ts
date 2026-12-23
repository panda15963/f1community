import { NextResponse, type NextRequest } from "next/server";
import { extractClientIp } from "./geo";

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();
const MAX_BUCKETS = 5000;

function pruneExpiredBuckets(now: number) {
  if (rateBuckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of rateBuckets.entries()) {
    if (bucket.resetAt <= now) {
      rateBuckets.delete(key);
    }
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

/**
 * Per-IP / per-key fixed-window rate limiter for API routes.
 */
export function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneExpiredBuckets(now);

  const existing = rateBuckets.get(bucketKey);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSec: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, limit - existing.count);
  const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  return {
    allowed: existing.count <= limit,
    remaining,
    retryAfterSec,
  };
}

/**
 * Convenience guard returning a 429 NextResponse if the caller exceeds the route limit.
 */
export function enforceRateLimit(
  request: NextRequest | Request,
  scope: string,
  limit: number,
  windowMs: number
): NextResponse | null {
  const ip = extractClientIp(request.headers);
  const result = checkRateLimit(`${scope}:${ip}`, limit, windowMs);
  if (result.allowed) return null;

  return NextResponse.json(
    { error: "Too many requests. Please try again shortly." },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSec),
        "X-RateLimit-Remaining": "0",
        "Cache-Control": "no-store",
      },
    }
  );
}

function verifyHeaderHost(
  headerValue: string,
  expectedHost: string,
  label: "Origin" | "Referer"
): NextResponse | null {
  try {
    if (new URL(headerValue).host.toLowerCase() !== expectedHost) {
      return NextResponse.json(
        { error: `Forbidden: cross-origin ${label.toLowerCase()} rejected.` },
        { status: 403 }
      );
    }
    return null;
  } catch {
    return NextResponse.json(
      { error: `Forbidden: malformed ${label} header.` },
      { status: 403 }
    );
  }
}

/**
 * CSRF defense-in-depth for state-changing POST/PUT/PATCH/DELETE API routes.
 * Validates that browser-supplied Origin (or Referer) matches the request host.
 */
export function enforceSameOrigin(request: NextRequest | Request): NextResponse | null {
  const hostHeader =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();
  if (!hostHeader) return null;

  const expectedHost = hostHeader.toLowerCase();
  const originHeader = request.headers.get("origin");
  if (originHeader) return verifyHeaderHost(originHeader, expectedHost, "Origin");

  const refererHeader = request.headers.get("referer");
  if (refererHeader) return verifyHeaderHost(refererHeader, expectedHost, "Referer");

  // Reject cross-site Fetch Metadata requests even if Origin was stripped
  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return NextResponse.json(
      { error: "Forbidden: cross-site request rejected." },
      { status: 403 }
    );
  }

  return null;
}

/**
 * Validates that a post-auth redirect path stays strictly on the same origin.
 * Defeats protocol-relative ("//evil.com"), backslash ("/\evil.com"), and control-char open redirects.
 */
export function sanitizeRelativeRedirect(
  rawNext: string | null | undefined,
  origin: string,
  fallback = "/"
): string {
  if (!rawNext) return fallback;
  const trimmed = rawNext.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const resolved = new URL(trimmed, origin);
    if (resolved.origin !== origin) {
      return fallback;
    }
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return fallback;
  }
}

export const NATIVE_OAUTH_COOKIE = "f1_native_oauth";
export const NATIVE_OAUTH_NEXT_COOKIE = "f1_native_next";
