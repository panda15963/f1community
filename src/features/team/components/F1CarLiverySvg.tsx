import { cn } from "@/lib/utils/cn";

interface F1CarLiverySvgProps {
  teamId: string;
  primaryColor: string;
  className?: string;
}

interface LiveryPalette {
  body: string;
  secondary: string;
  stripe: string;
  wing: string;
  tyreRing: string;
  helmet: string;
}

const TEAM_LIVERY_PALETTES: Record<string, LiveryPalette> = {
  mclaren: {
    body: "#FF8000",
    secondary: "#181820",
    stripe: "#47C7FC",
    wing: "#14141C",
    tyreRing: "#FF8000",
    helmet: "#D2FF00",
  },
  ferrari: {
    body: "#E8002D",
    secondary: "#1A1A22",
    stripe: "#FFF200",
    wing: "#1A1A22",
    tyreRing: "#E8002D",
    helmet: "#FFFFFF",
  },
  "red-bull": {
    body: "#1E3A6E",
    secondary: "#121A32",
    stripe: "#FCD700",
    wing: "#E10600",
    tyreRing: "#E10600",
    helmet: "#FCD700",
  },
  mercedes: {
    body: "#20242C",
    secondary: "#A6ADB8",
    stripe: "#27F4D2",
    wing: "#15181F",
    tyreRing: "#27F4D2",
    helmet: "#27F4D2",
  },
  "aston-martin": {
    body: "#0F6B51",
    secondary: "#0A3F30",
    stripe: "#CEDC00",
    wing: "#0D241E",
    tyreRing: "#CEDC00",
    helmet: "#00B2FF",
  },
  williams: {
    body: "#1868DB",
    secondary: "#0C2D6B",
    stripe: "#00D2FF",
    wing: "#0A1E46",
    tyreRing: "#00D2FF",
    helmet: "#FFFFFF",
  },
  alpine: {
    body: "#1A3D8F",
    secondary: "#151926",
    stripe: "#FF87BC",
    wing: "#FF87BC",
    tyreRing: "#FF87BC",
    helmet: "#FF87BC",
  },
  "racing-bulls": {
    body: "#EEF2F8",
    secondary: "#2B56C6",
    stripe: "#E10600",
    wing: "#1F3F9E",
    tyreRing: "#6692FF",
    helmet: "#E10600",
  },
  haas: {
    body: "#E8EAEE",
    secondary: "#18181F",
    stripe: "#E10600",
    wing: "#18181F",
    tyreRing: "#E10600",
    helmet: "#18181F",
  },
  audi: {
    body: "#C6CBD4",
    secondary: "#191920",
    stripe: "#F50537",
    wing: "#F50537",
    tyreRing: "#F50537",
    helmet: "#F50537",
  },
  cadillac: {
    body: "#1C1E26",
    secondary: "#2E313D",
    stripe: "#C9A44C",
    wing: "#C9A44C",
    tyreRing: "#C9A44C",
    helmet: "#C9A44C",
  },
};

function getPalette(teamId: string, primaryColor: string): LiveryPalette {
  return (
    TEAM_LIVERY_PALETTES[teamId] ?? {
      body: primaryColor,
      secondary: "#1B1B24",
      stripe: "#FFFFFF",
      wing: "#15151E",
      tyreRing: primaryColor,
      helmet: "#FFFFFF",
    }
  );
}

/**
 * Sleek side-profile 2026 Formula 1 car SVG rendered with each constructor's authentic livery palette.
 */
export function F1CarLiverySvg({
  teamId,
  primaryColor,
  className,
}: F1CarLiverySvgProps) {
  const palette = getPalette(teamId, primaryColor);
  const safeId = teamId.replace(/[^a-zA-Z0-9_-]/g, "");
  const bodyGradId = `f1-car-body-${safeId}`;
  const shadowGradId = `f1-car-shadow-${safeId}`;

  return (
    <svg
      viewBox="0 0 460 118"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("h-auto w-full select-none", className)}
    >
      <defs>
        <linearGradient id={bodyGradId} x1="40" y1="30" x2="420" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.secondary} />
          <stop offset="32%" stopColor={palette.body} />
          <stop offset="82%" stopColor={palette.body} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
        <linearGradient id={shadowGradId} x1="28" y1="104" x2="438" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="18%" stopColor="#000000" stopOpacity="0.45" />
          <stop offset="82%" stopColor="#000000" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Ground contact shadow */}
      <ellipse cx="236" cy="103" rx="202" ry="6.5" fill={`url(#${shadowGradId})`} />

      {/* Rear wing assembly & DRS flap */}
      <path
        d="M30 33 L64 31 L71 58 L46 61 L30 33 Z"
        fill={palette.wing}
      />
      <path
        d="M32 34 L63 32 L65 37 L35 39 Z"
        fill={palette.stripe}
      />
      {/* Rear wing pillar & beam wing */}
      <path d="M58 56 L77 68 L62 72 L49 60 Z" fill="#181820" />

      {/* Shark fin & engine cover */}
      <path
        d="M66 56 L108 38 L168 29 C181 27 192 27 202 31 L209 36 L210 53 L66 66 Z"
        fill={`url(#${bodyGradId})`}
      />
      {/* Engine cover dorsal stripe */}
      <path
        d="M110 38 L194 29 L197 34 L112 43 Z"
        fill={palette.stripe}
        opacity="0.92"
      />
      {/* Airbox intake */}
      <ellipse cx="195" cy="36" rx="7" ry="5.5" fill="#111118" />

      {/* Driver helmet inside cockpit */}
      <circle cx="222" cy="46" r="7.5" fill={palette.helmet} />
      <path d="M223 43.5 L229 44.5 L228.5 47.5 L222 46.5 Z" fill="#111118" />

      {/* Halo safety structure */}
      <path
        d="M206 43 C218 35 239 36 254 49"
        stroke="#181822"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M207 43 C219 36 238 37 252 48.5"
        stroke={palette.stripe}
        strokeWidth="1"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />

      {/* Main monocoque, sidepod & sculpted nose cone */}
      <path
        d="M68 68 L136 53 L204 51 L252 51 L312 58 L384 68 L422 76 C431 78 433 83 424 85 L376 86 L342 84 L126 86 L68 82 Z"
        fill={`url(#${bodyGradId})`}
      />

      {/* Sidepod undercut & dark carbon floor */}
      <path
        d="M126 78 L292 78 L314 86 L122 87 Z"
        fill="#14141B"
      />
      {/* Sculpted sidepod shadow & aero louver */}
      <path
        d="M150 61 L248 59 C257 59 262 64 256 71 L148 75 C139 75 138 64 150 61 Z"
        fill={palette.secondary}
        fillOpacity="0.48"
      />
      {/* Dynamic livery speed stripe along flank & nose */}
      <path
        d="M138 67 L256 63 L334 69 L408 78 L398 81 L328 73 L252 68 L136 72 Z"
        fill={palette.stripe}
        opacity="0.92"
      />

      {/* Front wing multi-element assembly */}
      <path
        d="M388 81 L436 78 C444 78 446 86 438 88 L384 89 Z"
        fill={palette.wing}
      />
      <path
        d="M394 82 L436 80 L437 83.5 L393 85 Z"
        fill={palette.stripe}
      />

      {/* Rear Tyre (Left) */}
      <g>
        <circle cx="102" cy="79" r="24" fill="#17171F" />
        <circle cx="102" cy="79" r="22.5" stroke="#2D2D3A" strokeWidth="1.5" />
        <circle cx="102" cy="79" r="17.5" stroke={palette.tyreRing} strokeWidth="2.4" strokeDasharray="38 14 26 14" />
        <circle cx="102" cy="79" r="13" fill="#23232E" />
        <circle cx="102" cy="79" r="9.5" stroke="#3F3F52" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="102" cy="79" r="4" fill={palette.stripe} />
      </g>

      {/* Front Tyre (Right) */}
      <g>
        <circle cx="352" cy="80" r="23" fill="#17171F" />
        <circle cx="352" cy="80" r="21.5" stroke="#2D2D3A" strokeWidth="1.5" />
        <circle cx="352" cy="80" r="16.8" stroke={palette.tyreRing} strokeWidth="2.4" strokeDasharray="36 14 24 14" />
        <circle cx="352" cy="80" r="12.4" fill="#23232E" />
        <circle cx="352" cy="80" r="9" stroke="#3F3F52" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="352" cy="80" r="3.8" fill={palette.stripe} />
      </g>

      {/* Suspension wishbone accents */}
      <line x1="330" y1="68" x2="352" y2="79" stroke="#2A2A36" strokeWidth="2.2" />
      <line x1="322" y1="76" x2="352" y2="80" stroke="#2A2A36" strokeWidth="2" />
      <line x1="102" y1="79" x2="128" y2="69" stroke="#2A2A36" strokeWidth="2.2" />
    </svg>
  );
}
