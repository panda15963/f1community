import crypto from "crypto";
import { validatePublicOutboundUrl } from "@/lib/security/ssrf";

export interface StoredPushSubscription {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface WebPushPayload {
  title: string;
  body: string;
  url?: string;
}

export interface WebPushSendResult {
  endpoint: string;
  ok: boolean;
  status: number;
  gone: boolean;
  error?: string;
}

function toBase64Url(buf: Buffer | Uint8Array): string {
  return Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(input: string): Buffer {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(normalized + "=".repeat(padLen), "base64");
}

function buildVapidAuthHeader(
  endpointOrigin: string,
  subject: string,
  vapidPublicKey: string,
  vapidPrivateKey: string
): string {
  const pubRaw = fromBase64Url(vapidPublicKey);
  if (pubRaw.length !== 65 || pubRaw[0] !== 0x04) {
    throw new Error("Invalid VAPID public key (expected 65-byte uncompressed P-256 key).");
  }

  const x = toBase64Url(pubRaw.subarray(1, 33));
  const y = toBase64Url(pubRaw.subarray(33, 65));
  const d = toBase64Url(fromBase64Url(vapidPrivateKey));

  const privateKey = crypto.createPrivateKey({
    key: { kty: "EC", crv: "P-256", x, y, d },
    format: "jwk",
  });

  const header = toBase64Url(
    Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" }))
  );
  const exp = Math.floor(Date.now() / 1000) + 12 * 60 * 60;
  const claims = toBase64Url(
    Buffer.from(JSON.stringify({ aud: endpointOrigin, exp, sub: subject }))
  );

  const unsigned = `${header}.${claims}`;
  const signature = crypto.sign("sha256", Buffer.from(unsigned), {
    key: privateKey,
    dsaEncoding: "ieee-p1363",
  });

  const jwt = `${unsigned}.${toBase64Url(signature)}`;
  return `vapid t=${jwt}, k=${toBase64Url(pubRaw)}`;
}

/**
 * Encrypts Web Push payload using RFC 8291 (`aes128gcm`) with P-256 ECDH + HKDF-SHA256.
 */
function encryptWebPushPayload(
  userPublicKeyB64: string,
  userAuthB64: string,
  plaintext: Buffer
): Buffer {
  const uaPublic = fromBase64Url(userPublicKeyB64);
  const authSecret = fromBase64Url(userAuthB64);

  if (uaPublic.length !== 65 || uaPublic[0] !== 0x04) {
    throw new Error("Invalid subscriber p256dh key.");
  }
  if (authSecret.length < 16) {
    throw new Error("Invalid subscriber auth secret.");
  }

  const ecdh = crypto.createECDH("prime256v1");
  ecdh.generateKeys();
  const asPublic = ecdh.getPublicKey();
  const sharedSecret = ecdh.computeSecret(uaPublic);

  const salt = crypto.randomBytes(16);
  const keyInfo = Buffer.concat([
    Buffer.from("WebPush: info\0", "utf8"),
    uaPublic,
    asPublic,
  ]);
  const ikm = Buffer.from(
    crypto.hkdfSync("sha256", sharedSecret, authSecret, keyInfo, 32)
  );

  const cek = Buffer.from(
    crypto.hkdfSync(
      "sha256",
      ikm,
      salt,
      Buffer.from("Content-Encoding: aes128gcm\0", "utf8"),
      16
    )
  );
  const nonce = Buffer.from(
    crypto.hkdfSync(
      "sha256",
      ikm,
      salt,
      Buffer.from("Content-Encoding: nonce\0", "utf8"),
      12
    )
  );

  const padded = Buffer.concat([plaintext, Buffer.from([0x02])]);
  const cipher = crypto.createCipheriv("aes-128-gcm", cek, nonce);
  const ciphertext = Buffer.concat([cipher.update(padded), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const rs = Buffer.alloc(4);
  rs.writeUInt32BE(4096, 0);
  const idlen = Buffer.from([asPublic.length]);

  return Buffer.concat([salt, rs, idlen, asPublic, ciphertext, authTag]);
}

export function hasVapidServerEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() &&
      process.env.VAPID_PRIVATE_KEY?.trim()
  );
}

export async function sendWebPushNotification(
  sub: StoredPushSubscription,
  payload: WebPushPayload
): Promise<WebPushSendResult> {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() ?? "";
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim() ?? "";
  const subject =
    process.env.VAPID_SUBJECT?.trim() || "mailto:admin@f1community.app";

  if (!publicKey || !privateKey) {
    return {
      endpoint: sub.endpoint,
      ok: false,
      status: 0,
      gone: false,
      error: "VAPID keys not configured.",
    };
  }

  const verifiedUrl = await validatePublicOutboundUrl(sub.endpoint);
  if (!verifiedUrl || verifiedUrl.protocol !== "https:") {
    return {
      endpoint: sub.endpoint,
      ok: false,
      status: 400,
      gone: true,
      error: "Blocked invalid push endpoint.",
    };
  }

  try {
    const authHeader = buildVapidAuthHeader(
      verifiedUrl.origin,
      subject,
      publicKey,
      privateKey
    );
    const encryptedBody = encryptWebPushPayload(
      sub.p256dh,
      sub.auth,
      Buffer.from(JSON.stringify(payload), "utf8")
    );

    const res = await fetch(verifiedUrl.toString(), {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        "Content-Length": String(encryptedBody.length),
        TTL: "86400",
        Urgency: "high",
      },
      body: new Uint8Array(encryptedBody),
      signal: AbortSignal.timeout(8_000),
    });

    const gone = res.status === 404 || res.status === 410;
    return {
      endpoint: sub.endpoint,
      ok: res.ok,
      status: res.status,
      gone,
      error: res.ok ? undefined : `HTTP ${res.status}`,
    };
  } catch (err) {
    return {
      endpoint: sub.endpoint,
      ok: false,
      status: 0,
      gone: false,
      error: err instanceof Error ? err.message : "Push delivery failed",
    };
  }
}
