"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

interface TeamLogoConfig {
  f1Slug: string;
  domain: string;
  monogram: string;
  /** True when the official `logo.webp` has dark strokes that blend into dark `#101016` backgrounds. */
  darkOnDark: boolean;
  /** CSS filter turning a pure-white logo (`logowhite.webp`) into the team's bright signature color. */
  colorizeWhiteFilter: string;
}

const TEAM_LOGO_CONFIG: Record<string, TeamLogoConfig> = {
  mclaren: {
    f1Slug: "mclaren",
    domain: "mclaren.com",
    monogram: "MC",
    darkOnDark: false,
    colorizeWhiteFilter:
      "brightness(0.55) sepia(1) saturate(8) hue-rotate(-12deg) brightness(1.25)",
  },
  ferrari: {
    f1Slug: "ferrari",
    domain: "ferrari.com",
    monogram: "SF",
    darkOnDark: false,
    colorizeWhiteFilter:
      "brightness(0.52) sepia(1) saturate(9) hue-rotate(312deg) brightness(1.15)",
  },
  "red-bull": {
    f1Slug: "redbullracing",
    domain: "redbullracing.com",
    monogram: "RB",
    darkOnDark: false,
    colorizeWhiteFilter:
      "brightness(0.55) sepia(1) saturate(7) hue-rotate(175deg) brightness(1.25)",
  },
  mercedes: {
    f1Slug: "mercedes",
    domain: "mercedesamgf1.com",
    monogram: "MB",
    darkOnDark: true,
    colorizeWhiteFilter:
      "brightness(0.62) sepia(1) saturate(6) hue-rotate(122deg) brightness(1.22)",
  },
  "aston-martin": {
    f1Slug: "astonmartin",
    domain: "astonmartinf1.com",
    monogram: "AM",
    darkOnDark: true,
    colorizeWhiteFilter:
      "brightness(0.58) sepia(1) saturate(5.5) hue-rotate(112deg) brightness(1.15)",
  },
  williams: {
    f1Slug: "williams",
    domain: "williamsf1.com",
    monogram: "WR",
    darkOnDark: true,
    colorizeWhiteFilter:
      "brightness(0.55) sepia(1) saturate(7.5) hue-rotate(175deg) brightness(1.22)",
  },
  alpine: {
    f1Slug: "alpine",
    domain: "alpinecars.com",
    monogram: "AL",
    darkOnDark: true,
    colorizeWhiteFilter:
      "brightness(0.65) sepia(1) saturate(5) hue-rotate(288deg) brightness(1.22)",
  },
  "racing-bulls": {
    f1Slug: "racingbulls",
    domain: "visacashapprb.com",
    monogram: "VC",
    darkOnDark: true,
    colorizeWhiteFilter:
      "brightness(0.6) sepia(1) saturate(6) hue-rotate(182deg) brightness(1.25)",
  },
  haas: {
    f1Slug: "haasf1team",
    domain: "haasf1team.com",
    monogram: "HF",
    darkOnDark: true,
    colorizeWhiteFilter:
      "brightness(0.52) sepia(1) saturate(9) hue-rotate(316deg) brightness(1.18)",
  },
  audi: {
    f1Slug: "audi",
    domain: "audi.com",
    monogram: "AU",
    darkOnDark: true,
    colorizeWhiteFilter:
      "brightness(0.52) sepia(1) saturate(9.5) hue-rotate(310deg) brightness(1.18)",
  },
  cadillac: {
    f1Slug: "cadillac",
    domain: "cadillac.com",
    monogram: "CA",
    darkOnDark: true,
    colorizeWhiteFilter:
      "brightness(0.68) sepia(1) saturate(3.5) hue-rotate(4deg) brightness(1.18)",
  },
};

const F1_2026_LOGO_BASE =
  "https://media.formula1.com/image/upload/c_fit,h_96,w_96/q_auto/v1740000000/common/f1/2026";

interface LogoLayerProps {
  cfg: TeamLogoConfig;
  teamName: string;
  colorHex: string;
  preferColorizedWhite: boolean;
  className?: string;
}

function LogoLayer({
  cfg,
  teamName,
  colorHex,
  preferColorizedWhite,
  className,
}: LogoLayerProps) {
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0);

  const colorUrl = `${F1_2026_LOGO_BASE}/${cfg.f1Slug}/2026${cfg.f1Slug}logo.webp`;
  const whiteUrl = `${F1_2026_LOGO_BASE}/${cfg.f1Slug}/2026${cfg.f1Slug}logowhite.webp`;
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(cfg.domain)}&sz=128`;

  const candidates = preferColorizedWhite
    ? [
        { src: whiteUrl, colorize: true, isFavicon: false },
        { src: faviconUrl, colorize: false, isFavicon: true },
        { src: colorUrl, colorize: false, isFavicon: false },
      ]
    : [
        { src: colorUrl, colorize: false, isFavicon: false },
        { src: whiteUrl, colorize: true, isFavicon: false },
        { src: faviconUrl, colorize: false, isFavicon: true },
      ];

  const active = stage < 3 ? candidates[stage] : null;

  if (!active) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "flex h-full w-full items-center justify-center font-mono text-xs font-black select-none",
          className
        )}
        style={{ color: colorHex }}
      >
        {cfg.monogram}
      </div>
    );
  }

  return (
    <div className={cn("relative h-full w-full", className)}>
      <Image
        src={active.src}
        alt={`${teamName} logo`}
        fill
        unoptimized
        sizes="56px"
        onError={() => {
          setStage((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : 3));
        }}
        style={
          active.colorize
            ? { filter: cfg.colorizeWhiteFilter }
            : undefined
        }
        className={cn(
          "object-contain p-1.5",
          !active.colorize && preferColorizedWhite && active.isFavicon
            ? "drop-shadow-[0_0_2px_rgba(255,255,255,0.85)]"
            : "",
          !active.colorize && !preferColorizedWhite
            ? "dark:brightness-110 dark:drop-shadow-[0_0_5px_rgba(255,255,255,0.22)]"
            : ""
        )}
      />
    </div>
  );
}

interface TeamLogoBadgeProps {
  teamId: string;
  teamName: string;
  colorHex: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function TeamLogoBadge({
  teamId,
  teamName,
  colorHex,
  size = "md",
  className,
}: TeamLogoBadgeProps) {
  const cfg = TEAM_LOGO_CONFIG[teamId];

  const sizeClass =
    size === "lg"
      ? "h-12 w-12 sm:h-14 sm:w-14"
      : size === "sm"
        ? "h-8 w-8"
        : "h-10 w-10 sm:h-11 sm:w-11";

  if (!cfg) {
    const fallbackLetters = teamName
      .replace(/[^A-Za-z0-9\s]/g, "")
      .trim()
      .slice(0, 2)
      .toUpperCase();

    return (
      <div
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl border border-f1-border bg-f1-bg font-mono text-xs font-black select-none",
          sizeClass,
          className
        )}
        style={{ color: colorHex }}
      >
        {fallbackLetters || "F1"}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-xl border border-f1-border bg-f1-bg",
        sizeClass,
        className
      )}
    >
      {cfg.darkOnDark ? (
        <>
          <LogoLayer
            key={`${cfg.f1Slug}-light`}
            cfg={cfg}
            teamName={teamName}
            colorHex={colorHex}
            preferColorizedWhite={false}
            className="block dark:hidden"
          />
          <LogoLayer
            key={`${cfg.f1Slug}-dark`}
            cfg={cfg}
            teamName={teamName}
            colorHex={colorHex}
            preferColorizedWhite
            className="hidden dark:block"
          />
        </>
      ) : (
        <LogoLayer
          key={cfg.f1Slug}
          cfg={cfg}
          teamName={teamName}
          colorHex={colorHex}
          preferColorizedWhite={false}
        />
      )}
    </div>
  );
}
