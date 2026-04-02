"use client";

import { useState } from "react";
import { useDiceStore } from "@/store/dice-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dices } from "lucide-react";

interface InitiativeTrackerProps {
  initiativeBonus: number;
}

export function InitiativeTracker({ initiativeBonus }: InitiativeTrackerProps) {
  const roll = useDiceStore((s) => s.roll);
  const [initiative, setInitiative] = useState<number | null>(null);

  const handleRoll = () => {
    const result = roll({ sides: 20, modifier: initiativeBonus, label: "Initiative" });
    setInitiative(result.total);
  };

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 flex items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground shrink-0">Init</span>
        <Input
          type="number"
          value={initiative ?? ""}
          onChange={(e) => setInitiative(e.target.value ? parseInt(e.target.value) : null)}
          placeholder="—"
          className="w-16 text-center text-lg font-bold"
        />
      </div>
      <Button variant="outline" size="sm" onClick={handleRoll}>
        <Dices className="h-3.5 w-3.5 mr-1" />
        Roll (+{initiativeBonus})
      </Button>
    </div>
  );
}
