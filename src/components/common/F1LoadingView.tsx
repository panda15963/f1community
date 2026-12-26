interface F1LoadingViewProps {
  label?: string;
  sublabel?: string;
  variant?: "page" | "admin" | "fullscreen";
}

function StartingLights() {
  return (
    <div
      className="inline-flex items-center gap-2 rounded-full border border-f1-border bg-f1-carbon px-4 py-2 shadow-md"
      aria-hidden="true"
    >
      {[0, 1, 2, 3, 4].map((idx) => (
        <span
          key={idx}
          className="h-3 w-3 rounded-full bg-f1-red shadow-[0_0_10px_rgba(225,6,0,0.85)] animate-pulse"
          style={{ animationDelay: `${idx * 140}ms` }}
        />
      ))}
    </div>
  );
}

export function F1LoadingView({
  label = "LOADING TELEMETRY...",
  sublabel = "데이터를 불러오는 중입니다",
  variant = "page",
}: F1LoadingViewProps) {
  if (variant === "fullscreen") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[75dvh] w-full flex-col items-center justify-center gap-4 px-4 py-16 text-center"
      >
        <StartingLights />
        <div className="space-y-1">
          <p className="font-mono text-xs font-black tracking-[0.22em] text-f1-red uppercase">
            {label}
          </p>
          <p className="text-xs text-f1-text-secondary">{sublabel}</p>
        </div>
      </div>
    );
  }

  if (variant === "admin") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[75dvh] w-full flex-col gap-6 px-4 py-8 sm:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-f1-border pb-4">
          <div className="space-y-2">
            <div className="h-3 w-36 animate-pulse rounded bg-f1-red/30" />
            <div className="h-7 w-56 animate-pulse rounded bg-f1-border" />
          </div>
          <StartingLights />
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-f1-border bg-f1-surface p-4"
            >
              <div className="h-2.5 w-20 rounded bg-f1-border" />
              <div className="mt-4 h-7 w-24 rounded bg-f1-bg-alt" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-xl border border-f1-border bg-f1-surface" />
          <div className="h-64 animate-pulse rounded-xl border border-f1-border bg-f1-surface" />
        </div>

        <span className="sr-only">
          {label} {sublabel}
        </span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-6 py-4"
    >
      {/* F1 Starting Lights Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-f1-border bg-f1-surface p-5">
        <div className="space-y-2">
          <p className="font-mono text-[10px] font-black tracking-[0.2em] text-f1-red uppercase">
            {label}
          </p>
          <div className="h-7 w-52 animate-pulse rounded bg-f1-border sm:w-72" />
          <p className="text-xs text-f1-text-muted">{sublabel}</p>
        </div>
        <StartingLights />
      </div>

      {/* Main Hero / Content Skeleton */}
      <div className="h-56 w-full animate-pulse rounded-xl border border-f1-border bg-f1-surface sm:h-64" />

      {/* Card Grid Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-xl border border-f1-border bg-f1-surface p-4"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-20 animate-pulse rounded bg-f1-red/25" />
              <div className="h-3 w-12 animate-pulse rounded bg-f1-border" />
            </div>
            <div className="h-5 w-3/4 animate-pulse rounded bg-f1-border" />
            <div className="h-24 w-full animate-pulse rounded-lg bg-f1-bg-alt" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-f1-border" />
          </div>
        ))}
      </div>
    </div>
  );
}
