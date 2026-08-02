import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "gold" | "outline" | "success" | "warning" | "danger";

const variants: Record<Variant, string> = {
  default: "bg-muted text-foreground",
  gold: "bg-gold-500/15 text-gold-700 dark:text-gold-300 border border-gold-500/30",
  outline: "border border-border text-foreground",
  success: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  warning: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  danger: "bg-destructive/15 text-destructive",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
