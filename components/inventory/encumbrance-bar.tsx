"use client";

import { cn } from "@/lib/utils";

interface EncumbranceBarProps {
  currentWeight: number;
  capacity: number;
}

export function EncumbranceBar({ currentWeight, capacity }: EncumbranceBarProps) {
  const ratio = capacity > 0 ? currentWeight / capacity : 0;
  const pct = Math.min(ratio * 100, 100);

  // Encumbrance thresholds (5e: STR*5 encumbered, STR*10 heavily encumbered, STR*15 max)
  const encumberedAt = capacity / 3;      // 1/3 of capacity ≈ STR*5
  const heavilyEncumberedAt = capacity * 2 / 3; // 2/3 ≈ STR*10

  const isOverloaded = currentWeight > capacity;
  const isHeavilyEncumbered = !isOverloaded && currentWeight > heavilyEncumberedAt;
  const isEncumbered = !isHeavilyEncumbered && !isOverloaded && currentWeight > encumberedAt;

  const barColor = isOverloaded
    ? "bg-red-500"
    : isHeavilyEncumbered
    ? "bg-orange-400"
    : isEncumbered
    ? "bg-yellow-400"
    : "bg-green-500";

  const label = isOverloaded
    ? "Overloaded"
    : isHeavilyEncumbered
    ? "Heavily Encumbered"
    : isEncumbered
    ? "Encumbered"
    : null;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {currentWeight.toFixed(1)} / {capacity} lb
        </span>
        {label && (
          <span
            className={cn(
              "font-medium",
              isOverloaded
                ? "text-red-400"
                : isHeavilyEncumbered
                ? "text-orange-400"
                : "text-yellow-400"
            )}
          >
            {label}
          </span>
        )}
      </div>
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", barColor)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
