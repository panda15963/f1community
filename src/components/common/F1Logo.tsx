import { cn } from "@/lib/utils/cn";

interface F1LogoProps {
  className?: string;
  /** "onDark" keeps the "1" slash crisp white (for Carbon Black header); "adaptive" switches with theme text color */
  variant?: "onDark" | "adaptive";
}

/**
 * Geometrically aligned F1-inspired speed ribbon emblem.
 * All diagonal cuts follow an exact 45-degree angle with uniform negative-space gaps.
 */
export function F1Logo({ className, variant = "onDark" }: F1LogoProps) {
  const hasHeight = Boolean(className && /\bh-/.test(className));
  const hasWidth = Boolean(className && /\bw-/.test(className));

  return (
    <svg
      viewBox="0 0 120 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn(
        "shrink-0",
        !hasHeight && "h-6",
        !hasWidth && "w-auto",
        className
      )}
    >
      {/* Upper sweeping F ribbon */}
      <path
        d="M4 28L24 8C28 4 33 2 41 2H96L88 10H42C37 10 34 11.5 31 14.5L17.5 28H4Z"
        fill="#E10600"
      />
      {/* Parallel inner F speed ribbon (uniform gap, aligned 45deg cut x+y=98) */}
      <path
        d="M23 28L34 17C36.5 14.5 39.5 13.5 44 13.5H84.5L77 21H44.5C42 21 40.5 21.8 39 23.3L34.3 28H23Z"
        fill="#E10600"
      />
      {/* Crisp "1" diagonal slash (aligned parallel gap x+y=105) */}
      <path
        d="M103 2H116L90 28H77L103 2Z"
        className={variant === "onDark" ? "fill-white" : "fill-f1-text"}
      />
    </svg>
  );
}
