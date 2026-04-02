"use client";

import type { Equipment } from "@/domain/models/character";
import { cn } from "@/lib/utils";
import { Gem } from "lucide-react";

const MAX_ATTUNEMENT = 3;

interface AttunementTrackerProps {
  equipment: Equipment[];
}

export function AttunementTracker({ equipment }: AttunementTrackerProps) {
  const attuned = equipment.filter((e) => e.attuned);
  const count = attuned.length;
  const isAtCapacity = count >= MAX_ATTUNEMENT;

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: MAX_ATTUNEMENT }, (_, i) => {
          const item = attuned[i];
          return (
            <div
              key={i}
              className={cn(
                "h-6 w-6 rounded-full border-2 flex items-center justify-center transition-colors",
                item
                  ? "border-cyan-400 bg-cyan-400/20"
                  : "border-muted-foreground/30"
              )}
              title={item?.name}
            >
              {item && <Gem className="h-3 w-3 text-cyan-400" />}
            </div>
          );
        })}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground">
          {count}/{MAX_ATTUNEMENT} attuned
          {isAtCapacity && (
            <span className="ml-1 text-amber-400">· At capacity</span>
          )}
        </p>
        {attuned.length > 0 && (
          <p className="text-xs text-muted-foreground truncate">
            {attuned.map((e) => e.name).join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}
