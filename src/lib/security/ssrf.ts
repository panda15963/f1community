import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const BLOCKED_PORTS = new Set([
  21, 22, 23, 25, 53, 110, 111, 135, 137, 138, 139, 143, 389, 445, 465, 587,
  636, 993, 995, 1433, 1521, 2375, 2376, 3306, 3389, 5432, 5900, 6379, 6443,
  8086, 9000, 9090, 9200, 9300, 11211, 27017,
]);

export function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split(".").map((segment) => Number(segment));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  return (
    a === 0 || // 0.0.0.0/8 (this network)
    a === 10 || // 10.0.0.0/8 (RFC1918)
    a === 127 || // 127.0.0.0/8 (loopback)
    (a === 100 && b >= 64 && b <= 127) || // 100.64.0.0/10 (CGNAT)
    (a === 169 && b === 254) || // 169.254.0.0/16 (link-local / cloud metadata)
    (a === 172 && b >= 16 && b <= 31) || // 172.16.0.0/12 (RFC1918)
    (a === 192 && b === 0 && parts[2] === 0) || // 192.0.0.0/24
    (a === 192 && b === 0 && parts[2] === 2) || // TEST-NET-1
    (a === 192 && b === 168) || // 192.168.0.0/16 (RFC1918)
    (a === 198 && (b === 18 || b === 19)) || // benchmark
    a >= 224 // multicast & reserved (224.0.0.0/4+)
  );
}

export function isPrivateOrReservedIpv6(ip: string): boolean {
  const lower = ip.toLowerCase();

  // Check IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
  if (lower.startsWith("::ffff:")) {
    const mapped = lower.slice(7);
    if (isIP(mapped) === 4) {
      return isPrivateOrReservedIpv4(mapped);
    }
    // Hex-encoded IPv4-mapped IPv6
    const hexMatch = mapped.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hexMatch) {
      const hi = Number.parseInt(hexMatch[1], 16);
      const lo = Number.parseInt(hexMatch[2], 16);
      const v4 = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
      return isPrivateOrReservedIpv4(v4);
    }
    return true;
  }

  if (lower === "::" || lower === "::1") return true;
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // ULA fc00::/7
  if (
    lower.startsWith("fe8") ||
    lower.startsWith("fe9") ||
    lower.startsWith("fea") ||
    lower.startsWith("feb")
  ) {
    return true; // Link-local fe80::/10
  }
  if (lower.startsWith("ff")) return true; // Multicast
  return false;
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 4) return isPrivateOrReservedIpv4(ip);
  if (kind === 6) return isPrivateOrReservedIpv6(ip);
  return true;
}

/**
 * Performs strict SSRF validation on an outbound URL:
 * 1. Only http:/https:, no embedded credentials, no internal/reserved hostnames or blocked ports.
 * 2. Resolves DNS records via OS resolver and verifies EVERY resolved IPv4/IPv6 is public.
 */
export async function validatePublicOutboundUrl(rawUrl: string): Promise<URL | null> {
  let target: URL;
  try {
    target = new URL(rawUrl);
  } catch {
    return null;
  }

  if (target.protocol !== "https:" && target.protocol !== "http:") {
    return null;
  }

  if (target.username || target.password) {
    return null;
  }

  if (target.port) {
    const portNum = Number(target.port);
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535 || BLOCKED_PORTS.has(portNum)) {
      return null;
    }
  }

  const rawHost = target.hostname.toLowerCase();
  const host =
    rawHost.startsWith("[") && rawHost.endsWith("]")
      ? rawHost.slice(1, -1)
      : rawHost;

  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".home.arpa")
  ) {
    return null;
  }

  // Direct IP literal check
  if (isIP(host) !== 0) {
    return isPrivateOrReservedIp(host) ? null : target;
  }

  // DNS resolution check to defeat DNS rebinding / nip.io / internal DNS names
  try {
    const records = await lookup(host, { all: true, verbatim: true });
    if (!records || records.length === 0) return null;
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        return null;
      }
    }
    return target;
  } catch {
    return null;
  }
}
