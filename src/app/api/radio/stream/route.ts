import type { NextRequest } from "next/server";
import { enforceRateLimit } from "@/lib/security/guards";
import { validatePublicOutboundUrl } from "@/lib/security/ssrf";

const ALLOWED_CONTENT_TYPE_PREFIXES = [
  "audio/",
  "application/ogg",
  "application/octet-stream",
  "application/vnd.apple.mpegurl",
  "application/x-mpegurl",
];

const MAX_REDIRECT_HOPS = 3;

async function fetchVerifiedUpstream(
  initialUrl: URL,
  signal: AbortSignal
): Promise<Response | null> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop += 1) {
    const res = await fetch(currentUrl.toString(), {
      method: "GET",
      redirect: "manual",
      headers: {
        "User-Agent": "F1CommunityWebRadio/1.0",
        Accept: "audio/*;q=0.9, */*;q=0.5",
      },
      signal,
    });

    if (res.status >= 300 && res.status < 400) {
      res.body?.cancel().catch(() => undefined);
      const location = res.headers.get("location");
      if (!location || hop === MAX_REDIRECT_HOPS) {
        return null;
      }

      let nextCandidate: string;
      try {
        nextCandidate = new URL(location, currentUrl).toString();
      } catch {
        return null;
      }

      // Re-validate every redirect target (DNS + private IP + port + scheme)
      const verifiedNext = await validatePublicOutboundUrl(nextCandidate);
      if (!verifiedNext) {
        return null;
      }
      currentUrl = verifiedNext;
      continue;
    }

    return res;
  }

  return null;
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "radio-stream", 30, 60_000);
  if (rateLimited) return rateLimited;

  const rawUrl = request.nextUrl.searchParams.get("url")?.trim();
  if (!rawUrl || rawUrl.length > 2048) {
    return new Response("Missing or invalid stream url", { status: 400 });
  }

  const target = await validatePublicOutboundUrl(rawUrl);
  if (!target) {
    return new Response("Blocked stream url", { status: 400 });
  }

  const controller = new AbortController();
  const connectTimeout = setTimeout(() => controller.abort(), 8000);

  // Abort upstream stream when client disconnects
  request.signal.addEventListener("abort", () => controller.abort(), {
    once: true,
  });

  try {
    const upstream = await fetchVerifiedUpstream(target, controller.signal);
    clearTimeout(connectTimeout);

    if (!upstream || !upstream.ok || !upstream.body) {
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
