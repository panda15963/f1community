import dns from "node:dns/promises";

const FALLBACK_RADIO_BROWSER_MIRRORS = [
  "https://de1.api.radio-browser.info",
  "https://de2.api.radio-browser.info",
  "https://at1.api.radio-browser.info",
  "https://fi1.api.radio-browser.info",
  "https://nl1.api.radio-browser.info",
];

let cachedMirrors: { urls: string[]; expiresAt: number } | null = null;

export async function getRadioBrowserMirrors(): Promise<string[]> {
  if (cachedMirrors && Date.now() < cachedMirrors.expiresAt) {
    return cachedMirrors.urls;
  }

  try {
    const records = await dns.resolveSrv("_api._tcp.radio-browser.info");
    const discovered = records
      .map((r) => r.name.replace(/\.$/, ""))
      .filter(Boolean)
      .map((host) => `https://${host}`);

    if (discovered.length > 0) {
      const merged = Array.from(
        new Set([...discovered, ...FALLBACK_RADIO_BROWSER_MIRRORS])
      );
      cachedMirrors = { urls: merged, expiresAt: Date.now() + 10 * 60 * 1000 };
      return merged;
    }
  } catch {
    // Fallback to static mirrors if SRV lookup is unavailable
  }

  return FALLBACK_RADIO_BROWSER_MIRRORS;
}

export async function fetchRadioBrowserJson<T>(
  pathAndQuery: string,
  timeoutMs = 5500,
  revalidateSeconds = 300
): Promise<T | null> {
  const mirrors = await getRadioBrowserMirrors();

  for (const baseUrl of mirrors.slice(0, 4)) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${baseUrl}${pathAndQuery}`, {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          "User-Agent": "F1CommunityWebRadio/1.1",
        },
        next: { revalidate: revalidateSeconds },
      });

      if (!response.ok) continue;
      const data = (await response.json()) as T;
      return data;
    } catch {
      // Try next Radio Browser mirror
    } finally {
      clearTimeout(timer);
    }
  }

  return null;
}
