"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

interface BrandVisualBadgeProps {
  name: string;
  imageUrl?: string | null;
  fallbackDomain?: string;
  accentHex?: string;
  isPerson?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function buildMonogram(name: string): string {
  const cleaned = name
    .replace(/\([^)]*\)/g, "")
    .replace(/[^A-Za-z0-9\s]/g, " ")
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "F1";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function BrandVisualBadge(props: BrandVisualBadgeProps) {
  const resetKey = `${props.imageUrl ?? ""}|${props.fallbackDomain ?? ""}`;
  return <BrandVisualBadgeInner key={resetKey} {...props} />;
}

function BrandVisualBadgeInner({
  name,
  imageUrl,
  fallbackDomain,
  accentHex = "#E10600",
  isPerson = false,
  size = "md",
  className,
}: BrandVisualBadgeProps) {
  const primarySrc =
    imageUrl ||
    (fallbackDomain
      ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(fallbackDomain)}&sz=128`
      : null);
  const secondarySrc =
    imageUrl && fallbackDomain
      ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(fallbackDomain)}&sz=128`
      : null;

  const [stage, setStage] = useState<0 | 1 | 2>(primarySrc ? 0 : 2);
  const activeSrc =
    stage === 0 ? primarySrc : stage === 1 ? secondarySrc : null;

  const sizeClass =
    size === "lg"
      ? "h-12 w-12"
      : size === "sm"
        ? "h-8 w-8"
        : "h-10 w-10";

  const radiusClass = isPerson ? "rounded-full" : "rounded-lg";

  if (!activeSrc) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center border font-mono text-xs font-black text-white shadow-xs select-none",
          sizeClass,
          radiusClass,
          className
        )}
        style={{
          backgroundColor: `${accentHex}24`,
          borderColor: `${accentHex}66`,
          color: accentHex,
        }}
      >
        {buildMonogram(name)}
      </div>
    );
  }

  const isUsingPortrait = isPerson && stage === 0 && Boolean(imageUrl);

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden border border-f1-border shadow-xs",
        isUsingPortrait ? "bg-f1-carbon" : "bg-white p-1.5",
        sizeClass,
        radiusClass,
        className
      )}
    >
      <Image
        src={activeSrc}
        alt={name}
        fill
        unoptimized
        sizes="48px"
        onError={() => {
          if (stage === 0 && secondarySrc) {
            setStage(1);
          } else {
            setStage(2);
          }
        }}
        className={cn(
          isUsingPortrait
            ? "object-cover object-top"
            : "object-contain p-1"
        )}
      />
    </div>
  );
}
