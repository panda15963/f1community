import type { MembershipPlanId } from "@/features/auth/types/auth";
import { cn } from "@/lib/utils/cn";

interface PlanBadgeProps {
  plan?: MembershipPlanId | null;
  compact?: boolean;
  showFree?: boolean;
  className?: string;
}

export function PlanBadge({
  plan,
  compact = false,
  showFree = false,
  className,
}: PlanBadgeProps) {
  if (!plan || (plan === "free" && !showFree)) return null;

  if (plan === "vip") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-sm border border-amber-400/60 bg-amber-500/15 font-mono font-black tracking-wider text-amber-500 uppercase dark:text-amber-300",
          compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]",
          className
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        VIP
      </span>
    );
  }

  if (plan === "pro") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-sm border border-f1-red/60 bg-f1-red/15 font-mono font-black tracking-wider text-f1-red uppercase",
          compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]",
          className
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-f1-red" />
        PRO
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-sm border border-f1-border bg-f1-chip font-mono font-bold tracking-wider text-f1-text-secondary uppercase",
        compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]",
        className
      )}
    >
      FREE
    </span>
  );
}
