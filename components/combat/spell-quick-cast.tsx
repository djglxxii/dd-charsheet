"use client";

import { useSessionStore } from "@/store/session-store";
import type { Character, Spell } from "@/domain/models/character";
import type { SpellSlots } from "@/domain/constants/spell-slots";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Sparkles, Focus } from "lucide-react";

interface SpellQuickCastProps {
  character: Character;
  spellSlots: SpellSlots;
}

export function SpellQuickCast({ character, spellSlots }: SpellQuickCastProps) {
  const session = useSessionStore((s) => s.session);
  const useSpellSlot = useSessionStore((s) => s.useSpellSlot);
  const setConcentration = useSessionStore((s) => s.setConcentration);

  if (!session) return null;

  const preparedSpells = character.spells.filter((s) => s.prepared || s.level === 0);
  const cantrips = preparedSpells.filter((s) => s.level === 0);
  const leveledSpells = preparedSpells.filter((s) => s.level > 0);

  // Sort: favorites first, then by level
  const sortedSpells = [...leveledSpells].sort((a, b) => {
    if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
    return a.level - b.level;
  });

  if (preparedSpells.length === 0) {
    return (
      <div className="text-center py-4">
        <Sparkles className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
        <p className="text-sm text-muted-foreground">No spells prepared</p>
      </div>
    );
  }

  const getAvailableSlots = (level: number): number => {
    const maxSlots = spellSlots.slots[level - 1] ?? 0;
    const usedSlots = session.usedSpellSlots[level - 1] ?? 0;
    return Math.max(0, maxSlots - usedSlots);
  };

  const handleCast = (spell: Spell) => {
    if (spell.level > 0) {
      useSpellSlot(spell.level);
    }
    if (spell.concentration) {
      setConcentration(spell.id);
    }
  };

  return (
    <div className="space-y-3">
      {/* Spell slots summary */}
      <div className="flex flex-wrap gap-2">
        {spellSlots.slots.map((max, i) => {
          if (max === 0) return null;
          const level = i + 1;
          const available = getAvailableSlots(level);
          return (
            <div key={level} className="text-center">
              <div className="text-[10px] text-muted-foreground uppercase">Lv{level}</div>
              <div className="flex gap-0.5">
                {Array.from({ length: max }, (_, j) => (
                  <div
                    key={j}
                    className={cn(
                      "h-2 w-2 rounded-full",
                      j < available ? "bg-purple-400" : "bg-muted-foreground/20"
                    )}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cantrips */}
      {cantrips.length > 0 && (
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground font-medium">Cantrips</span>
          <div className="flex flex-wrap gap-1.5">
            {cantrips.map((spell) => (
              <Button
                key={spell.id}
                variant="secondary"
                size="sm"
                className="text-xs"
                onClick={() => handleCast(spell)}
              >
                {spell.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Leveled spells */}
      {sortedSpells.length > 0 && (
        <div className="space-y-1.5">
          {sortedSpells.map((spell) => {
            const available = getAvailableSlots(spell.level);
            const canCast = available > 0;

            return (
              <Card
                key={spell.id}
                className={cn(
                  "p-2.5 flex items-center gap-2",
                  !canCast && "opacity-50"
                )}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium truncate">{spell.name}</span>
                    {spell.concentration && (
                      <Focus className="h-3 w-3 text-purple-400 shrink-0" />
                    )}
                    {spell.favorite && (
                      <span className="text-yellow-500 text-xs shrink-0">★</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Lv{spell.level} · {spell.castingTime}
                  </p>
                </div>
                <Badge variant="outline" className="shrink-0 text-xs tabular-nums">
                  {available}/{spellSlots.slots[spell.level - 1]}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!canCast}
                  onClick={() => handleCast(spell)}
                  className="shrink-0"
                >
                  Cast
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
