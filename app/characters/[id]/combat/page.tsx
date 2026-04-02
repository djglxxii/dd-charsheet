"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useCharacterStore } from "@/store/character-store";
import { useSessionStore } from "@/store/session-store";
import { useDerivedStatsStore } from "@/store/derived-stats-store";
import { PageHeader } from "@/components/page-header";
import { NavBar } from "@/components/nav-bar";
import { HpTracker } from "@/components/hp-tracker";
import { DeathSaves } from "@/components/death-saves";
import { CombatStatusBar } from "@/components/combat/combat-status-bar";
import { InitiativeTracker } from "@/components/combat/initiative-tracker";
import { CombatActionEconomy } from "@/components/combat/combat-action-economy";
import { MovementTracker } from "@/components/combat/movement-tracker";
import { AttackPanel } from "@/components/combat/attack-panel";
import { SpellQuickCast } from "@/components/combat/spell-quick-cast";
import { ConcentrationTracker } from "@/components/concentration-tracker";
import { Separator } from "@/components/ui/separator";
import { Swords, Sparkles } from "lucide-react";

export default function CombatPage() {
  const params = useParams();
  const characterId = params.id as string;

  const { characters, loadCharacters, setActiveCharacter } = useCharacterStore();
  const { session, loadSession } = useSessionStore();
  const { stats, recompute } = useDerivedStatsStore();
  const [ready, setReady] = useState(false);

  const character = characters.find((c) => c.id === characterId);

  useEffect(() => {
    if (characters.length === 0) {
      loadCharacters();
    }
  }, [characters.length, loadCharacters]);

  useEffect(() => {
    if (character) {
      setActiveCharacter(character.id);
      recompute(character);
    }
  }, [character, setActiveCharacter, recompute]);

  useEffect(() => {
    if (character && stats) {
      loadSession(character.id, stats.maxHp.value).then(() => setReady(true));
    }
  }, [character, stats, loadSession]);

  if (!character || !stats) {
    return (
      <>
        <PageHeader title="Loading..." showBack />
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </>
    );
  }

  const isDying = ready && session && session.currentHp <= 0;
  const concentrationSpell = session?.concentrationSpellId
    ? character.spells.find((s) => s.id === session.concentrationSpellId)?.name
    : undefined;

  return (
    <div className="min-h-screen bg-background">
      {/* Combat-themed header */}
      <PageHeader
        title="Combat"
        subtitle={character.name}
        showBack
      />

      {/* Persistent status bar */}
      {ready && session && (
        <CombatStatusBar
          ac={stats.ac.value}
          maxHp={stats.maxHp.value}
          concentrationSpell={concentrationSpell}
        />
      )}

      <div className="px-4 py-4 space-y-4">
        {/* HP Tracker */}
        {ready && session && <HpTracker maxHp={stats.maxHp.value} />}

        {/* Death saves replace combat panels when dying */}
        {isDying ? (
          <div className="py-4">
            <DeathSaves />
          </div>
        ) : (
          <>
            {/* Initiative */}
            <InitiativeTracker initiativeBonus={stats.initiative.value} />

            <Separator />

            {/* Action Economy */}
            <CombatActionEconomy />

            {/* Movement */}
            <MovementTracker baseSpeed={character.speed} />

            <Separator />

            {/* Concentration */}
            {ready && <ConcentrationTracker />}

            {/* Attacks */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                <Swords className="h-3.5 w-3.5" />
                Attacks
              </h3>
              <AttackPanel
                character={character}
                proficiencyBonus={stats.proficiencyBonus.value}
                abilityModifiers={stats.abilityModifiers}
              />
            </div>

            <Separator />

            {/* Spells */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Spells
              </h3>
              <SpellQuickCast
                character={character}
                spellSlots={stats.spellSlots}
              />
            </div>
          </>
        )}
      </div>

      <NavBar characterId={characterId} />
    </div>
  );
}
