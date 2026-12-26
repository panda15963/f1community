import { cn } from "@/lib/utils/cn";

interface WeatherIconProps {
  weatherCode: number;
  rainMm?: number;
  className?: string;
}

/**
 * Crisp vector weather icons keyed by WMO weather code.
 * Avoids OS/font-dependent Unicode emoji tofu (□) boxes inside monospace UI.
 */
export function WeatherIcon({
  weatherCode,
  rainMm = 0,
  className = "h-4 w-4",
}: WeatherIconProps) {
  // Thunderstorm (95-99)
  if (weatherCode >= 95) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("text-amber-400", className)}
      >
        <path
          d="M6 16h11a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 6.8 4 4 0 0 0 6 16Z"
          className="text-slate-400"
          fill="currentColor"
          fillOpacity="0.2"
        />
        <path d="M13 13l-2.5 4.5h3L11.5 22" className="text-amber-400" />
      </svg>
    );
  }

  // Snow (71-77, 85-86)
  if (
    (weatherCode >= 71 && weatherCode <= 77) ||
    weatherCode === 85 ||
    weatherCode === 86
  ) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("text-sky-300", className)}
      >
        <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    );
  }

  // Rain / Drizzle (51-67, 80-82 or rainMm > 0)
  if (
    rainMm > 0 ||
    (weatherCode >= 51 && weatherCode <= 67) ||
    (weatherCode >= 80 && weatherCode <= 82)
  ) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("text-sky-400", className)}
      >
        <path
          d="M6 15h11a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 5.8 4 4 0 0 0 6 15Z"
          className="text-slate-400"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <path d="M8.5 18.5l-1 2.5M12.5 18.5l-1 2.5M16.5 18.5l-1 2.5" />
      </svg>
    );
  }

  // Fog (45, 48)
  if (weatherCode === 45 || weatherCode === 48) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        className={cn("text-zinc-400", className)}
      >
        <path d="M4 9h16M3 13h18M6 17h12" />
      </svg>
    );
  }

  // Overcast (3)
  if (weatherCode === 3) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("text-slate-400", className)}
      >
        <path
          d="M6.5 18h10.5a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.5 8 4.5 4.5 0 0 0 6.5 18Z"
          fill="currentColor"
          fillOpacity="0.24"
        />
      </svg>
    );
  }

  // Partly Cloudy (1, 2)
  if (weatherCode === 1 || weatherCode === 2) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("text-amber-400", className)}
      >
        <circle cx="9" cy="9" r="3.5" fill="currentColor" fillOpacity="0.3" />
        <path d="M9 3v1.5M3 9h1.5M4.8 4.8l1.1 1.1M13.2 4.8l-1.1 1.1" />
        <path
          d="M9 19h9a3.5 3.5 0 0 0 .6-6.9A4.8 4.8 0 0 0 9.4 11.2 3.4 3.4 0 0 0 9 19Z"
          className="text-slate-300 dark:text-slate-200"
          fill="currentColor"
          fillOpacity="0.35"
        />
      </svg>
    );
  }

  // Clear / Sunny (0)
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("text-amber-400", className)}
    >
      <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity="0.32" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    </svg>
  );
}
