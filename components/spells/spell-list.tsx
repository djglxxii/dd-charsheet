"use client";

import { useState } from "react";
import type { Spell } from "@/domain/models/character";
import type { SpellSlots } from "@/domain/constants/spell-slots";
import { useSessionStore } from "@/store/session-store";
import { useCharacterStore } from "@/store/character-store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  Focus,
  RefreshCw,
  Star,
  ChevronDown,
  ChevronUp,
  Clock,
  Crosshair,
  Timer,
  Zap,
} from "lucide-react";

type FilterMode = "all" | "prepared" | "favorites" | "cantrips";

interface SpellListProps {
  spells: Spell[];
  spellSlots: SpellSlots;
  characterId: string;
}

const LEVEL_LABELS = [
  "Cantrips",
  "1st Level",
  "2nd Level",
  "3rd Level",
  "4th Level",
  "5th Level",
  "6th Level",
  "7th Level",
  "8th Level",
  "9th Level",
];

const FILTER_LABELS: Record<FilterMode, string> = {
  all: "All",
  prepared: "Prepared",
  favorites: "Favorites",
  cantrips: "Cantrips",
};

export function SpellList({ spells, spellSlots, characterId }: SpellListProps) {
  const session = useSessionStore((s) => s.session);
  const useSpellSlot = useSessionStore((s) => s.useSpellSlot);
  const setConcentration = useSessionStore((s) => s.setConcentration);
  const updateCharacter = useCharacterStore((s) => s.updateCharacter);

  const [filter, setFilter] = useState<FilterMode>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [castingSpell, setCastingSpell] = useState<Spell | null>(null);
  const [concentrationPending, setConcentrationPending] = useState<{
    spell: Spell;
    slotLevel: number;
    isRitual: boolean;
  } | null>(null);

  if (!session) return null;

  const getAvailableSlots = (level: number): number => {
    const max = spellSlots.slots[level - 1] ?? 0;
    const used = session.usedSpellSlots[level - 1] ?? 0;
    return Math.max(0, max - used);
  };

  const getAvailableSlotLevels = (minLevel: number): number[] => {
    return spellSlots.slots
      .map((max, i) => {
        const level = i + 1;
        const used = session.usedSpellSlots[i] ?? 0;
        const available = max - used;
        return available > 0 && level >= minLevel ? level : 0;
      })
      .filter((l) => l > 0);
  };

  const executeCast = (spell: Spell, slotLevel: number, asRitual = false) => {
    if (!asRitual && spell.level > 0) {
      useSpellSlot(slotLevel);
    }
    if (spell.concentration) {
      setConcentration(spell.id);
    }
  };

  const handleCastClick = (spell: Spell) => {
    if (spell.level === 0) {
      // Cantrip — no slot needed, just handle concentration
      if (spell.concentration && session.concentrationSpellId) {
        setConcentrationPending({ spell, slotLevel: 0, isRitual: false });
      } else {
        executeCast(spell, 0);
      }
      return;
    }
    // Open upcast dialog
    setCastingSpell(spell);
  };

  const handleSlotSelected = (slotLevel: number) => {
    if (!castingSpell) return;
    setCastingSpell(null);
    if (castingSpell.concentration && session.concentrationSpellId) {
      setConcentrationPending({ spell: castingSpell, slotLevel, isRitual: false });
    } else {
      executeCast(castingSpell, slotLevel);
    }
  };

  const handleRitualCast = (spell: Spell) => {
    if (spell.concentration && session.concentrationSpellId) {
      setConcentrationPending({ spell, slotLevel: spell.level, isRitual: true });
    } else {
      executeCast(spell, spell.level, true);
    }
  };

  const handleConcentrationConfirm = () => {
    if (!concentrationPending) return;
    const { spell, slotLevel, isRitual } = concentrationPending;
    setConcentrationPending(null);
    executeCast(spell, slotLevel, isRitual);
  };

  const togglePrepared = async (spell: Spell) => {
    const updated = spells.map((s) =>
      s.id === spell.id ? { ...s, prepared: !s.prepared } : s
    );
    await updateCharacter(characterId, { spells: updated });
  };

  const toggleFavorite = async (spell: Spell) => {
    const updated = spells.map((s) =>
      s.id === spell.id ? { ...s, favorite: !s.favorite } : s
    );
    await updateCharacter(characterId, { spells: updated });
  };

  // Filter spells
  const filtered = spells.filter((s) => {
    switch (filter) {
      case "prepared":
        return s.prepared || s.level === 0;
      case "favorites":
        return s.favorite;
      case "cantrips":
        return s.level === 0;
      default:
        return true;
    }
  });

  // Group by level
  const byLevel = new Map<number, Spell[]>();
  for (const spell of filtered) {
    const group = byLevel.get(spell.level) ?? [];
    group.push(spell);
    byLevel.set(spell.level, group);
  }

  // Sort each group: favorites first, then alphabetically
  for (const [level, group] of byLevel) {
    byLevel.set(
      level,
      group.sort((a, b) => {
        if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
    );
  }

  const sortedLevels = Array.from(byLevel.keys()).sort((a, b) => a - b);

  const preparedCount = spells.filter(
    (s) => s.level > 0 && s.prepared
  ).length;
  const cantripCount = spells.filter((s) => s.level === 0).length;

  const concentratingSpell = session.concentrationSpellId
    ? spells.find((s) => s.id === session.concentrationSpellId)
    : null;

  return (
    <>
      {/* Prepared count summary */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-0.5">
        <span>
          {preparedCount} prepared · {cantripCount} cantrips
        </span>
        {concentratingSpell && (
          <span className="flex items-center gap-1 text-purple-400">
            <Focus className="h-3 w-3" />
            {concentratingSpell.name}
          </span>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5">
        {(Object.keys(FILTER_LABELS) as FilterMode[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "px-2.5 py-1 rounded-full text-xs font-medium transition-colors",
              filter === f
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {FILTER_LABELS[f]}
          </button>
        ))}
      </div>

      {/* Spell groups */}
      {sortedLevels.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No spells
        </p>
      ) : (
        <div className="space-y-4">
          {sortedLevels.map((level) => {
            const levelSpells = byLevel.get(level)!;
            const availableSlots =
              level > 0 ? getAvailableSlots(level) : null;

            return (
              <div key={level} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {LEVEL_LABELS[level]}
                  </h4>
                  {availableSlots !== null && (
                    <span
                      className={cn(
                        "text-xs tabular-nums",
                        availableSlots > 0
                          ? "text-purple-400"
                          : "text-muted-foreground/50"
                      )}
                    >
                      {availableSlots}/{spellSlots.slots[level - 1]} slots
                    </span>
                  )}
                </div>

                {levelSpells.map((spell) => (
                  <SpellCard
                    key={spell.id}
                    spell={spell}
                    availableSlots={
                      spell.level > 0 ? getAvailableSlots(spell.level) : null
                    }
                    isExpanded={expandedId === spell.id}
                    onToggleExpand={() =>
                      setExpandedId(
                        expandedId === spell.id ? null : spell.id
                      )
                    }
                    onCast={() => handleCastClick(spell)}
                    onRitual={() => handleRitualCast(spell)}
                    onTogglePrepared={() => togglePrepared(spell)}
                    onToggleFavorite={() => toggleFavorite(spell)}
                  />
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Upcast dialog */}
      {castingSpell && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
          <div className="w-full max-w-sm bg-background rounded-t-2xl p-4 space-y-3 pb-safe">
            <div>
              <h3 className="font-semibold">{castingSpell.name}</h3>
              <p className="text-sm text-muted-foreground">
                Choose slot level to cast at
              </p>
            </div>
            <div className="space-y-1.5">
              {getAvailableSlotLevels(castingSpell.level).map((level) => (
                <button
                  key={level}
                  onClick={() => handleSlotSelected(level)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-muted hover:bg-muted/70 active:scale-98 transition-all"
                >
                  <span className="text-sm font-medium">
                    {LEVEL_LABELS[level]}
                    {level > castingSpell.level && (
                      <span className="ml-2 text-xs text-amber-400 font-normal">
                        Upcast
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {getAvailableSlots(level)} remaining
                  </span>
                </button>
              ))}
              {getAvailableSlotLevels(castingSpell.level).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-2">
                  No slots available
                </p>
              )}
            </div>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setCastingSpell(null)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Concentration drop confirmation */}
      {concentrationPending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm bg-background rounded-2xl p-4 space-y-3">
            <div>
              <h3 className="font-semibold">End Concentration?</h3>
              <p className="text-sm text-muted-foreground mt-1">
                You are concentrating on{" "}
                <span className="text-foreground font-medium">
                  {concentratingSpell?.name ?? "a spell"}
                </span>
                . Casting{" "}
                <span className="text-foreground font-medium">
                  {concentrationPending.spell.name}
                </span>{" "}
                will end it.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setConcentrationPending(null)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleConcentrationConfirm}
              >
                Cast Anyway
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

interface SpellCardProps {
  spell: Spell;
  availableSlots: number | null;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onCast: () => void;
  onRitual: () => void;
  onTogglePrepared: () => void;
  onToggleFavorite: () => void;
}

function SpellCard({
  spell,
  availableSlots,
  isExpanded,
  onToggleExpand,
  onCast,
  onRitual,
  onTogglePrepared,
  onToggleFavorite,
}: SpellCardProps) {
  const canCast = spell.level === 0 || (availableSlots !== null && availableSlots > 0);
  const isCantrip = spell.level === 0;
  const isPreparedOrCantrip = spell.prepared || isCantrip;

  return (
    <Card
      className={cn(
        "overflow-hidden transition-opacity",
        !isPreparedOrCantrip && "opacity-50"
      )}
    >
      {/* Header row */}
      <div
        className="flex items-center gap-2 p-2.5 cursor-pointer"
        onClick={onToggleExpand}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-sm font-medium">{spell.name}</span>
            {spell.concentration && (
              <Focus className="h-3 w-3 text-purple-400 shrink-0" />
            )}
            {spell.ritual && (
              <RefreshCw className="h-3 w-3 text-blue-400 shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-xs text-muted-foreground capitalize">
              {spell.school}
            </span>
            <span className="text-muted-foreground/30">·</span>
            <span className="text-xs text-muted-foreground">
              {spell.castingTime}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            className={cn(
              "p-1 rounded transition-colors",
              spell.favorite
                ? "text-yellow-400"
                : "text-muted-foreground/30 hover:text-yellow-400/60"
            )}
            aria-label={spell.favorite ? "Unfavorite" : "Favorite"}
          >
            <Star className="h-3.5 w-3.5" fill={spell.favorite ? "currentColor" : "none"} />
          </button>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </div>

      {/* Expanded detail */}
      {isExpanded && (
        <div className="px-2.5 pb-2.5 space-y-2.5 border-t border-border/50">
          {/* Key stats */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-2">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3 w-3 text-muted-foreground shrink-0" />
              <span className="text-xs text-muted-foreground">
                {spell.castingTime}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Crosshair className="h-3 w-3 text-muted-foreground shrink-0" />
              <span className="text-xs text-muted-foreground">
                {spell.range}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="h-3 w-3 text-muted-foreground shrink-0" />
              <span className="text-xs text-muted-foreground">
                {spell.components}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Timer className="h-3 w-3 text-muted-foreground shrink-0" />
              <span className="text-xs text-muted-foreground">
                {spell.duration}
              </span>
            </div>
          </div>

          {/* Description */}
          {spell.description && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {spell.description}
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            <Button
              size="sm"
              variant={canCast ? "default" : "outline"}
              disabled={!canCast}
              onClick={(e) => {
                e.stopPropagation();
                onCast();
              }}
              className="text-xs"
            >
              {isCantrip ? "Cast" : `Cast (${availableSlots ?? 0} left)`}
            </Button>

            {spell.ritual && (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onRitual();
                }}
                className="text-xs text-blue-400 border-blue-400/30"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Ritual (+10 min)
              </Button>
            )}

            {!isCantrip && (
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePrepared();
                }}
                className={cn(
                  "text-xs",
                  spell.prepared
                    ? "text-green-400 hover:text-green-300"
                    : "text-muted-foreground"
                )}
              >
                {spell.prepared ? "Prepared" : "Unprepared"}
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
