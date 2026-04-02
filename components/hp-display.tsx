import { cn } from "@/lib/utils";

interface HpDisplayProps {
  current: number;
  max: number;
  temp?: number;
  className?: string;
}

export function HpDisplay({ current, max, temp = 0, className }: HpDisplayProps) {
  const percentage = max > 0 ? (current / max) * 100 : 0;
  const isBloodied = current > 0 && current <= Math.floor(max / 2);
  const isDying = current <= 0;

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-muted-foreground">Hit Points</span>
        <div className="flex items-baseline gap-1">
          <span
            className={cn(
              "text-2xl font-bold tabular-nums",
              isDying && "text-destructive",
              isBloodied && "text-orange-500",
              !isDying && !isBloodied && "text-foreground"
            )}
          >
            {current}
          </span>
          <span className="text-sm text-muted-foreground">/ {max}</span>
          {temp > 0 && (
            <span className="text-sm font-medium text-blue-400 ml-1">+{temp}</span>
          )}
        </div>
      </div>
      <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            isDying && "bg-destructive",
            isBloodied && "bg-orange-500",
            !isDying && !isBloodied && "bg-emerald-500"
          )}
          style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}
        />
      </div>
    </div>
  );
}
