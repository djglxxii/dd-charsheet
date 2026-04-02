"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useCharacterStore } from "@/store/character-store";
import { useSessionStore } from "@/store/session-store";
import { useDerivedStatsStore } from "@/store/derived-stats-store";
import { useDiceStore } from "@/store/dice-store";
import { PageHeader } from "@/components/page-header";
import { NavBar } from "@/components/nav-bar";
import { StatBlock } from "@/components/stat-block";
import { HpTracker } from "@/components/hp-tracker";
import { ConditionsPanel } from "@/components/conditions-panel";
import { ConcentrationTracker } from "@/components/concentration-tracker";
import { ActionEconomy } from "@/components/action-economy";
import { QuickRollButton } from "@/components/dice-roller";
import { RestDialog } from "@/components/rest/rest-dialog";
import { ExplainValue } from "@/components/explain-value";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ABILITIES, ABILITY_ABBREVIATIONS, ABILITY_LABELS } from "@/domain/constants/abilities";
import { SKILLS, SKILL_LABELS } from "@/domain/constants/skills";
import { Ability } from "@/domain/constants/abilities";
import { Shield, Swords, Footprints, Eye, Moon } from "lucide-react";

export default function PlayScreen() {
  const params = useParams();
  const characterId = params.id as string;

  const { characters, loadCharacters, setActiveCharacter } = useCharacterStore();
  const { session, loadSession } = useSessionStore();
  const { stats, recompute } = useDerivedStatsStore();
  const roll = useDiceStore((s) => s.roll);
  const [ready, setReady] = useState(false);
  const [restOpen, setRestOpen] = useState(false);

  const character = characters.find((c) => c.id === characterId);

  useEffect(() => {
    const init = async () => {
      if (characters.length === 0) {
        await loadCharacters();
      }
    };
    init();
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
          <p className="text-muted-foreground">Loading character...</p>
        </div>
      </>
    );
  }

  const classStr = character.classes.map((c) => `${c.name} ${c.level}`).join(" / ");

  const handleSkillRoll = (skill: string, modifier: number) => {
    roll({ sides: 20, modifier, label: skill });
  };

  const handleSaveRoll = (ability: string, modifier: number) => {
    roll({ sides: 20, modifier, label: `${ability} Save` });
  };

  return (
    <>
      <PageHeader
        title={character.name}
        subtitle={`Level ${stats.level} ${classStr} · ${character.species}`}
        showBack
        actions={
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setRestOpen(true)}>
            <Moon className="h-4 w-4" />
          </Button>
        }
      />

      <div className="px-4 py-4 space-y-4">
        {/* Ability Scores — tap to see breakdown */}
        <div className="grid grid-cols-6 gap-1.5">
          {ABILITIES.map((ability) => (
            <ExplainValue key={ability} derivedValue={stats.abilityModifiers[ability]}>
              <StatBlock
                label={ABILITY_ABBREVIATIONS[ability]}
                score={character.abilityScores[ability]}
                modifier={stats.abilityModifiers[ability].value}
              />
            </ExplainValue>
          ))}
        </div>

        {/* Core Stats — tap to see breakdown */}
        <div className="grid grid-cols-4 gap-2">
          <ExplainValue derivedValue={stats.ac}>
            <Card className="p-3 flex flex-col items-center gap-1 cursor-pointer hover:bg-muted/50">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span className="text-xl font-bold tabular-nums">{stats.ac.value}</span>
              <span className="text-[10px] text-muted-foreground uppercase">AC</span>
            </Card>
          </ExplainValue>
          <ExplainValue derivedValue={stats.initiative}>
            <Card className="p-3 flex flex-col items-center gap-1 cursor-pointer hover:bg-muted/50">
              <Swords className="h-4 w-4 text-muted-foreground" />
              <span className="text-xl font-bold tabular-nums">
                {stats.initiative.value >= 0 ? "+" : ""}{stats.initiative.value}
              </span>
              <span className="text-[10px] text-muted-foreground uppercase">Init</span>
            </Card>
          </ExplainValue>
          <Card className="p-3 flex flex-col items-center gap-1">
            <Footprints className="h-4 w-4 text-muted-foreground" />
            <span className="text-xl font-bold tabular-nums">{character.speed}</span>
            <span className="text-[10px] text-muted-foreground uppercase">Speed</span>
          </Card>
          <ExplainValue derivedValue={stats.passivePerception}>
            <Card className="p-3 flex flex-col items-center gap-1 cursor-pointer hover:bg-muted/50">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span className="text-xl font-bold tabular-nums">{stats.passivePerception.value}</span>
              <span className="text-[10px] text-muted-foreground uppercase">PP</span>
            </Card>
          </ExplainValue>
        </div>

        {/* HP Tracker */}
        {ready && session && <HpTracker maxHp={stats.maxHp.value} />}

        {/* Concentration */}
        {ready && <ConcentrationTracker />}

        {/* Action Economy */}
        {ready && session && <ActionEconomy />}

        <Separator />

        {/* Conditions */}
        {ready && <ConditionsPanel />}

        <Separator />

        {/* Saving Throws — tap to roll */}
        <Card className="p-3 space-y-1">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Saving Throws</h3>
          <div className="grid grid-cols-2 gap-x-2">
            {ABILITIES.map((ability) => {
              const bonus = stats.saveBonuses[ability].value;
              return (
                <QuickRollButton
                  key={ability}
                  label={ABILITY_LABELS[ability]}
                  modifier={bonus}
                  onClick={() => handleSaveRoll(ABILITY_LABELS[ability], bonus)}
                />
              );
            })}
          </div>
        </Card>

        {/* Skills — tap to roll */}
        <Card className="p-3 space-y-1">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Skills</h3>
          <div className="grid grid-cols-2 gap-x-2">
            {SKILLS.map((skill) => {
              const bonus = stats.skillBonuses[skill].value;
              return (
                <QuickRollButton
                  key={skill}
                  label={SKILL_LABELS[skill]}
                  modifier={bonus}
                  onClick={() => handleSkillRoll(SKILL_LABELS[skill], bonus)}
                />
              );
            })}
          </div>
        </Card>
      </div>

      {ready && session && (
        <RestDialog
          open={restOpen}
          onOpenChange={setRestOpen}
          character={character}
          session={session}
          conMod={stats.abilityModifiers[Ability.Constitution].value}
          maxHp={stats.maxHp.value}
          spellSlots={stats.spellSlots}
        />
      )}

      <NavBar characterId={characterId} />
    </>
  );
}
