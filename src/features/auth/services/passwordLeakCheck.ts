export interface PasswordLeakCheckResult {
  leaked: boolean;
  count: number;
}

async function sha1UpperHex(input: string): Promise<string | null> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    return null;
  }
  const encoded = new TextEncoder().encode(input);
  const hashBuffer = await window.crypto.subtle.digest("SHA-1", encoded);
  const bytes = new Uint8Array(hashBuffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

/**
 * Checks whether a password appears in HaveIBeenPwned breach datasets
 * using k-Anonymity (only the first 5 SHA-1 hex chars leave the browser).
 * Fails open on network errors so users are never locked out.
 */
export async function checkLeakedPassword(
  password: string
): Promise<PasswordLeakCheckResult> {
  if (!password) return { leaked: false, count: 0 };

  try {
    const fullHash = await sha1UpperHex(password);
    if (!fullHash) return { leaked: false, count: 0 };

    const prefix = fullHash.slice(0, 5);
    const suffix = fullHash.slice(5);

    const res = await fetch(`/api/auth/pwned?prefix=${prefix}`, {
      method: "GET",
    });
    if (!res.ok) return { leaked: false, count: 0 };

    const text = await res.text();
    if (!text) return { leaked: false, count: 0 };

    for (const line of text.split(/\r?\n/)) {
      const [hashSuffix, countStr] = line.split(":");
      if (hashSuffix?.trim().toUpperCase() === suffix) {
        const count = Number.parseInt(countStr?.trim() ?? "0", 10);
        if (Number.isFinite(count) && count > 0) {
          return { leaked: true, count };
        }
      }
    }

    return { leaked: false, count: 0 };
  } catch {
    return { leaked: false, count: 0 };
  }
}
