"use client";

import type { Character } from "@/domain/models/character";
import type { SessionState } from "@/domain/models/session";
import { useSessionStore } from "@/store/session-store";
import { Button } from "@/components/ui/button";
import { RestSummary, type SummaryItem } from "@/components/rest/rest-summary";
import { Moon } from "lucide-react";

interface LongRestFlowProps {
  character: Character;
  session: SessionState;
  maxHp: number;
  spellSlotMax: number[]; // max slots per level (index 0 = 1st)
  onDone: () => void;
}

export function LongRestFlow({ character, session, maxHp, spellSlotMax, onDone }: LongRestFlowProps) {
  const { longRest } = useSessionStore();

  // Compute total hit dice by size
  const totalHitDice: Record<number, number> = {};
  for (const cls of character.classes) {
    totalHitDice[cls.hitDieSize] = (totalHitDice[cls.hitDieSize] ?? 0) + cls.level;
  }

  // Compute hit dice restored (half, rounded down, min 1 per size)
  const hitDiceRestored: Record<number, number> = {};
  for (const [sizeStr, total] of Object.entries(totalHitDice)) {
    const size = Number(sizeStr);
    const used = session.usedHitDice[size] ?? 0;
    const restore = Math.min(used, Math.max(1, Math.floor(total / 2)));
    if (restore > 0) hitDiceRestored[size] = restore;
  }

  const summaryItems: SummaryItem[] = [
    { label: "HP", before: session.currentHp, after: maxHp },
    { label: "Temp HP", before: session.tempHp, after: 0 },
  ];

  // Spell slot restoration
  spellSlotMax.forEach((max, i) => {
    if (max > 0) {
      const used = session.usedSpellSlots[i] ?? 0;
      if (used > 0) {
        summaryItems.push({
          label: `Spell Slots (${i + 1}${ordinal(i + 1)})`,
          before: max - used,
          after: max,
        });
      }
    }
  });

  // Hit dice recovered
  for (const [sizeStr, restored] of Object.entries(hitDiceRestored)) {
    const size = Number(sizeStr);
    const total = totalHitDice[size] ?? 0;
    const used = session.usedHitDice[size] ?? 0;
    summaryItems.push({
      label: `d${size} hit dice`,
      before: total - used,
      after: Math.min(total, total - used + restored),
    });
  }

  // Exhaustion
  if (session.exhaustionLevel > 0) {
    summaryItems.push({
      label: "Exhaustion",
      before: session.exhaustionLevel,
      after: Math.max(0, session.exhaustionLevel - 1),
    });
  }

  const handleApply = () => {
    longRest(maxHp, totalHitDice);
    onDone();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center py-3 text-center">
        <Moon className="h-8 w-8 text-primary mb-2" />
        <p className="text-sm text-muted-foreground">
          Taking a long rest restores HP, spell slots, and recharges most features.
        </p>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">What changes</h3>
        <RestSummary items={summaryItems.filter(i => String(i.before) !== String(i.after))} />
        {summaryItems.filter(i => String(i.before) !== String(i.after)).length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-2">
            Everything is already at full.
          </p>
        )}
      </div>

      <Button className="w-full" onClick={handleApply}>
        Take Long Rest
      </Button>
      <Button variant="ghost" className="w-full" onClick={onDone}>
        Cancel
      </Button>
    </div>
  );
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] ?? s[v] ?? s[0];
}
