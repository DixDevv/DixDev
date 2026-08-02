import { Check, Clock, Package, Truck, PartyPopper, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// The fulfilment path a healthy order walks through. "cancelled" is handled
// separately since it short-circuits the flow.
const STEPS = [
  { key: "new", label: "Order placed", icon: Clock },
  { key: "processing", label: "Processing", icon: Package },
  { key: "shipping", label: "On its way", icon: Truck },
  { key: "completed", label: "Delivered", icon: PartyPopper },
] as const;

export function OrderStatusTimeline({ status }: { status: string }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-destructive">
        <XCircle className="h-5 w-5 shrink-0" />
        <div>
          <p className="font-medium">Order cancelled</p>
          <p className="text-sm opacity-80">
            This order has been cancelled. Contact support if you have questions.
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.key === status)
  );

  return (
    <ol className="relative flex flex-col gap-0">
      {STEPS.map((step, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        const Icon = done ? Check : step.icon;
        const isLast = i === STEPS.length - 1;

        return (
          <li key={step.key} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors",
                  done && "border-gold-500 bg-gold-500 text-white",
                  active &&
                    "border-gold-500 bg-gold-500/10 text-gold-700 dark:text-gold-300",
                  !done &&
                    !active &&
                    "border-border bg-card text-muted-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              {!isLast && (
                <span
                  className={cn(
                    "my-1 w-px flex-1",
                    i < currentIndex ? "bg-gold-500" : "bg-border"
                  )}
                />
              )}
            </div>
            <div className={cn("pb-8", isLast && "pb-0")}>
              <p
                className={cn(
                  "font-medium",
                  done || active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {step.label}
              </p>
              {active && (
                <p className="mt-0.5 text-sm text-gold-700 dark:text-gold-300">
                  Current status
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
