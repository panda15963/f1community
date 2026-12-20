import type { NextRequest } from "next/server";

const ALLOWED_CONTENT_TYPE_PREFIXES = [
  "audio/",
  "application/ogg",
  "application/octet-stream",
  "application/vnd.apple.mpegurl",
];

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "::1" ||
    lower === "[::1]" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower.endsWith(".localhost")
  ) {
    return true;
  }

  // Block raw IPv4 private / loopback / link-local ranges
  const ipv4Match = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  }

  // Block IPv6 private/link-local literals
  if (lower.startsWith("[")) {
    const inner = lower.slice(1, -1);
    if (
      inner.startsWith("fc") ||
      inner.startsWith("fd") ||
      inner.startsWith("fe80") ||
      inner === "::1"
    ) {
      return true;
    }
  }

  return false;
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url")?.trim();
  if (!rawUrl) {
    return new Response("Missing stream url", { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(rawUrl);
  } catch {
    return new Response("Invalid stream url", { status: 400 });
  }

  if (
    (target.protocol !== "https:" && target.protocol !== "http:") ||
    isBlockedHostname(target.hostname)
  ) {
    return new Response("Blocked stream url", { status: 400 });
  }

  const controller = new AbortController();
  const connectTimeout = setTimeout(() => controller.abort(), 8000);

  // Abort upstream stream when client disconnects
  request.signal.addEventListener("abort", () => controller.abort(), {
    once: true,
  });

  try {
    const upstream = await fetch(target.toString(), {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": "F1CommunityWebRadio/1.0",
        Accept: "audio/*;q=0.9, */*;q=0.5",
      },
      signal: controller.signal,
    });

    clearTimeout(connectTimeout);

    if (!upstream.ok || !upstream.body) {
      return new Response("Upstream stream unavailable", { status: 502 });
    }

    const contentType = (
      upstream.headers.get("content-type") || "audio/mpeg"
    ).toLowerCase();

    const isAudioLike = ALLOWED_CONTENT_TYPE_PREFIXES.some((prefix) =>
      contentType.startsWith(prefix)
    );
    if (!isAudioLike) {
      upstream.body.cancel().catch(() => undefined);
      return new Response("Upstream is not an audio stream", { status: 415 });
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": contentType.split(";")[0] || "audio/mpeg",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    clearTimeout(connectTimeout);
    return new Response("Failed to connect to upstream stream", { status: 502 });
  }
}
