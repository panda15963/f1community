import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type CardVariant = "default" | "bracket" | "red" | "team";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  teamColor?: string;
}

const variantClasses: Record<CardVariant, string> = {
  default: "rounded-tr-2xl rounded-bl-md rounded-br-md rounded-tl-sm border border-f1-border",
  bracket: "f1-bracket",
  red: "f1-bracket-red",
  team: "f1-bracket-team",
};

export function Card({
  variant = "bracket",
  teamColor,
  className,
  style,
  ...props
}: CardProps) {
  const mergedStyle: CSSProperties | undefined = teamColor
    ? ({ ...style, "--team-color": teamColor } as CSSProperties)
    : style;

  return (
    <div
      className={cn("bg-f1-surface p-5 shadow-xs", variantClasses[variant], className)}
      style={mergedStyle}
      {...props}
    />
  );
}
