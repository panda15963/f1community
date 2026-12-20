export type LogLevel = "info" | "warn" | "error";

const SENSITIVE_KEY_PATTERN =
  /secret|token|password|authorization|cookie|apikey|api_key|client_secret/i;

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (depth > 3) return "[truncated]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    return value.length > 300 ? `${value.slice(0, 300)}...` : value;
  }
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) {
    return value.slice(0, 12).map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(k)) {
        out[k] = "[REDACTED]";
      } else if (k.toLowerCase().includes("paymentkey") && typeof v === "string") {
        out[k] = v.length > 10 ? `${v.slice(0, 6)}...${v.slice(-4)}` : "[REDACTED]";
      } else {
        out[k] = sanitizeValue(v, depth + 1);
      }
    }
    return out;
  }
  return String(value);
}

function emit(
  level: LogLevel,
  scope: string,
  event: string,
  meta?: Record<string, unknown>
) {
  const payload = {
    ts: new Date().toISOString(),
    level,
    scope,
    event,
    ...(meta ? { meta: sanitizeValue(meta) } : {}),
  };

  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}

export const logger = {
  info: (scope: string, event: string, meta?: Record<string, unknown>) =>
    emit("info", scope, event, meta),
  warn: (scope: string, event: string, meta?: Record<string, unknown>) =>
    emit("warn", scope, event, meta),
  error: (scope: string, event: string, meta?: Record<string, unknown>) =>
    emit("error", scope, event, meta),
};
