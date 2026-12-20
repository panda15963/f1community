"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { F1CarLiverySvg } from "./F1CarLiverySvg";

interface TeamCarPhotoProps {
  teamId: string;
  teamName: string;
  primaryColor: string;
  className?: string;
  priority?: boolean;
}

export function TeamCarPhoto({
  teamId,
  teamName,
  primaryColor,
  className,
  priority = false,
}: TeamCarPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={cn("mx-auto max-w-[390px] py-3", className)}>
        <F1CarLiverySvg teamId={teamId} primaryColor={primaryColor} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative aspect-[16/7.6] w-full overflow-hidden rounded-lg bg-[#15151E]",
        className
      )}
    >
      <Image
        src={`/images/teams/${teamId}.jpg`}
        alt={`${teamName} Formula 1 Car`}
        fill
        sizes="(max-width: 1024px) 100vw, 50vw"
        priority={priority}
        onError={() => setFailed(true)}
        className="object-cover object-[50%_56%] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      />
      {/* Subtle bottom vignette to blend seamlessly into card surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/50 to-transparent"
      />
    </div>
  );
}
