"use client";

import { useSessionStore } from "@/store/session-store";
import { useCharacterStore } from "@/store/character-store";
import { useDiceStore } from "@/store/dice-store";
import { useDerivedStatsStore } from "@/store/derived-stats-store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ability } from "@/domain/constants/abilities";
import { Focus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function ConcentrationTracker() {
  const session = useSessionStore((s) => s.session);
  const setConcentration = useSessionStore((s) => s.setConcentration);
  const character = useCharacterStore((s) => s.getActiveCharacter());
  const stats = useDerivedStatsStore((s) => s.stats);
  const diceRoll = useDiceStore((s) => s.roll);

  if (!session || !session.concentrationSpellId || !character) return null;

  const spell = character.spells.find((s) => s.id === session.concentrationSpellId);
  const spellName = spell?.name ?? "Unknown Spell";
  const conSaveBonus = stats?.saveBonuses[Ability.Constitution]?.value ?? 0;

  const handleConSave = (damageTaken?: number) => {
    const dc = damageTaken ? Math.max(10, Math.floor(damageTaken / 2)) : 10;
    const result = diceRoll({
      sides: 20,
      modifier: conSaveBonus,
      label: `CON Save (DC ${dc})`,
    });
    // The UI shows the result — DM decides if concentration drops
    return result;
  };

  return (
    <Card className="p-3 flex items-center gap-3 border-purple-500/30 bg-purple-500/5">
      <Focus className="h-4 w-4 text-purple-400 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{spellName}</p>
        <p className="text-xs text-muted-foreground">Concentrating</p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground shrink-0"
        onClick={() => handleConSave()}
      >
        CON Save
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground shrink-0"
        onClick={() => setConcentration(null)}
      >
        <X className="h-3.5 w-3.5" />
      </Button>
    </Card>
  );
}
