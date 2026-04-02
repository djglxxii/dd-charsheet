"use client";

import { useState } from "react";
import { useSessionStore } from "@/store/session-store";
import { getExhaustionEffects } from "@/domain/rules/exhaustion";
import { Button } from "@/components/ui/button";
import { Footprints, RotateCcw } from "lucide-react";

interface MovementTrackerProps {
  baseSpeed: number;
}

export function MovementTracker({ baseSpeed }: MovementTrackerProps) {
  const session = useSessionStore((s) => s.session);
  const [usedMovement, setUsedMovement] = useState(0);

  if (!session) return null;

  const exhaustionEffects = getExhaustionEffects(session.exhaustionLevel);
  const totalSpeed = Math.max(0, baseSpeed + exhaustionEffects.speedPenalty);
  const remaining = Math.max(0, totalSpeed - usedMovement);
  const percentage = totalSpeed > 0 ? (remaining / totalSpeed) * 100 : 0;

  const move = (feet: number) => {
    setUsedMovement((prev) => Math.min(totalSpeed, prev + feet));
  };

  const reset = () => setUsedMovement(0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Footprints className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Movement</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold tabular-nums">{remaining}</span>
          <span className="text-sm text-muted-foreground">/ {totalSpeed} ft</span>
        </div>
      </div>

      {exhaustionEffects.speedPenalty < 0 && (
        <p className="text-xs text-orange-400">
          Exhaustion: {exhaustionEffects.speedPenalty} ft
        </p>
      )}

      {/* Movement bar */}
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-blue-500 transition-all duration-200"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Movement buttons */}
      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="flex-1" onClick={() => move(5)} disabled={remaining < 5}>
          5 ft
        </Button>
        <Button variant="outline" size="sm" className="flex-1" onClick={() => move(10)} disabled={remaining < 10}>
          10 ft
        </Button>
        <Button variant="outline" size="sm" className="flex-1" onClick={() => move(15)} disabled={remaining < 15}>
          15 ft
        </Button>
        <Button variant="outline" size="sm" className="flex-1" onClick={() => move(30)} disabled={remaining < 30}>
          30 ft
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={reset} className="shrink-0">
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
