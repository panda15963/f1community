import type { ReactNode } from "react";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value?: string | null): value is string {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

/**
 * Renders plain text with `@nickname` mentions highlighted cleanly without using dangerouslySetInnerHTML.
 */
export function renderTextWithMentions(text: string): ReactNode[] {
  const regex = /(@[A-Za-z0-9가-힣._-]{2,24})/g;
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    if (part.startsWith("@") && part.length >= 3) {
      return (
        <span
          key={`${part}-${idx}`}
          className="rounded bg-f1-red/12 px-1 py-0.5 font-mono text-[0.92em] font-bold text-f1-red"
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}
