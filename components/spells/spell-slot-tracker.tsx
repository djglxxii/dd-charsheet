"use client";

import { useSessionStore } from "@/store/session-store";
import type { SpellSlots } from "@/domain/constants/spell-slots";
import { cn } from "@/lib/utils";

const LEVEL_LABELS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"];

interface SpellSlotTrackerProps {
  spellSlots: SpellSlots;
}

export function SpellSlotTracker({ spellSlots }: SpellSlotTrackerProps) {
  const session = useSessionStore((s) => s.session);
  const useSpellSlot = useSessionStore((s) => s.useSpellSlot);
  const restoreSpellSlot = useSessionStore((s) => s.restoreSpellSlot);
  const usePactSlot = useSessionStore((s) => s.usePactSlot);
  const restorePactSlot = useSessionStore((s) => s.restorePactSlot);

  if (!session) return null;

  const hasAnySlots =
    spellSlots.slots.some((s) => s > 0) || !!spellSlots.pactSlots;

  if (!hasAnySlots) {
    return (
      <p className="text-sm text-muted-foreground text-center py-2">
        No spell slots
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {spellSlots.slots.map((max, i) => {
        if (max === 0) return null;
        const level = i + 1;
        const used = session.usedSpellSlots[i] ?? 0;
        const available = Math.max(0, max - used);

        return (
          <div key={level} className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground w-7 shrink-0 text-right">
              {LEVEL_LABELS[i]}
            </span>
            <div className="flex gap-1.5 flex-1 flex-wrap">
              {Array.from({ length: max }, (_, j) => {
                const isAvailable = j < available;
                return (
                  <button
                    key={j}
                    onClick={() =>
                      isAvailable ? useSpellSlot(level) : restoreSpellSlot(level)
                    }
                    className={cn(
                      "h-5 w-5 rounded-full border-2 transition-all active:scale-90",
                      isAvailable
                        ? "border-purple-400 bg-purple-400 hover:bg-purple-300 hover:border-purple-300"
                        : "border-muted-foreground/30 bg-transparent hover:border-purple-400/60"
                    )}
                    aria-label={
                      isAvailable
                        ? `Use ${LEVEL_LABELS[i]} slot`
                        : `Restore ${LEVEL_LABELS[i]} slot`
                    }
                  />
                );
              })}
            </div>
            <span className="text-xs tabular-nums text-muted-foreground w-8 text-right shrink-0">
              {available}/{max}
            </span>
          </div>
        );
      })}

      {spellSlots.pactSlots && (
        <div className="flex items-center gap-2 pt-1.5 border-t border-border/50">
          <span className="text-xs text-muted-foreground w-7 shrink-0 text-right">
            Pact
          </span>
          <div className="flex gap-1.5 flex-1 flex-wrap">
            {Array.from({ length: spellSlots.pactSlots.count }, (_, j) => {
              const used = session.usedPactSlots ?? 0;
              const available = Math.max(0, spellSlots.pactSlots!.count - used);
              const isAvailable = j < available;
              return (
                <button
                  key={j}
                  onClick={() => (isAvailable ? usePactSlot() : restorePactSlot())}
                  className={cn(
                    "h-5 w-5 rounded-full border-2 transition-all active:scale-90",
                    isAvailable
                      ? "border-amber-400 bg-amber-400 hover:bg-amber-300 hover:border-amber-300"
                      : "border-muted-foreground/30 bg-transparent hover:border-amber-400/60"
                  )}
                  aria-label={
                    isAvailable ? "Use pact slot" : "Restore pact slot"
                  }
                />
              );
            })}
          </div>
          <span className="text-xs tabular-nums text-muted-foreground w-8 text-right shrink-0">
            Lv{spellSlots.pactSlots.level}
          </span>
        </div>
      )}
    </div>
  );
}
