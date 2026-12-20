"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

interface DriverPortraitProps {
  name: string;
  code: string;
  number: number;
  teamColor: string;
  imageUrl?: string;
  className?: string;
}

export function DriverPortrait({
  name,
  code,
  number,
  teamColor,
  imageUrl,
  className,
}: DriverPortraitProps) {
  const [failed, setFailed] = useState(false);
  const src = !failed && imageUrl ? imageUrl : null;

  if (!src) {
    // Sleek racing helmet silhouette fallback when offline or portrait unavailable
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-end pb-3 select-none",
          className
        )}
      >
        <svg
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
          className="h-24 w-24 opacity-90 sm:h-28 sm:w-28"
        >
          <circle
            cx="60"
            cy="52"
            r="34"
            fill={teamColor}
            fillOpacity="0.22"
            stroke={teamColor}
            strokeWidth="2.5"
          />
          {/* Helmet visor */}
          <path
            d="M36 48 C48 42 74 42 88 50 L84 61 C72 57 48 57 38 60 Z"
            fill="#15151E"
            stroke={teamColor}
            strokeWidth="1.5"
          />
          {/* Shoulders / Racing suit */}
          <path
            d="M22 114 C24 90 40 82 60 82 C80 82 96 90 98 114 Z"
            fill={teamColor}
            fillOpacity="0.32"
          />
          <text
            x="60"
            y="106"
            textAnchor="middle"
            fontSize="16"
            fontWeight="900"
            fill="currentColor"
            className="font-mono text-f1-text"
          >
            {code} · {number}
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <Image
        src={src}
        alt={name}
        fill
        unoptimized
        sizes="(max-width: 640px) 50vw, 240px"
        onError={() => setFailed(true)}
        className="object-cover object-top transition-transform duration-300 ease-out origin-top group-hover:scale-105"
      />
    </div>
  );
}
