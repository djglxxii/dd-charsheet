"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useCharacterStore } from "@/store/character-store";
import { useSessionStore } from "@/store/session-store";
import { useDerivedStatsStore } from "@/store/derived-stats-store";
import { Ability, ABILITIES, ABILITY_LABELS, calculateModifier } from "@/domain/constants/abilities";
import { Skill, SKILLS, SKILL_LABELS, SKILL_ABILITY_MAP } from "@/domain/constants/skills";
import { ABILITY_ABBREVIATIONS } from "@/domain/constants/abilities";
import type { Character, AbilityScores, SkillProficiency, SavingThrowProficiency } from "@/domain/models/character";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 5;

const DEFAULT_SCORES: AbilityScores = {
  [Ability.Strength]: 10,
  [Ability.Dexterity]: 10,
  [Ability.Constitution]: 10,
  [Ability.Intelligence]: 10,
  [Ability.Wisdom]: 10,
  [Ability.Charisma]: 10,
};

const CLASS_HIT_DICE: Record<string, number> = {
  Barbarian: 12,
  Fighter: 10,
  Paladin: 10,
  Ranger: 10,
  Bard: 8,
  Cleric: 8,
  Druid: 8,
  Monk: 8,
  Rogue: 8,
  Warlock: 8,
  Sorcerer: 6,
  Wizard: 6,
  Artificer: 8,
};

const CLASS_NAMES = Object.keys(CLASS_HIT_DICE);

const CLASS_SAVE_PROFICIENCIES: Record<string, Ability[]> = {
  Barbarian: [Ability.Strength, Ability.Constitution],
  Bard: [Ability.Dexterity, Ability.Charisma],
  Cleric: [Ability.Wisdom, Ability.Charisma],
  Druid: [Ability.Intelligence, Ability.Wisdom],
  Fighter: [Ability.Strength, Ability.Constitution],
  Monk: [Ability.Strength, Ability.Dexterity],
  Paladin: [Ability.Wisdom, Ability.Charisma],
  Ranger: [Ability.Strength, Ability.Dexterity],
  Rogue: [Ability.Dexterity, Ability.Intelligence],
  Sorcerer: [Ability.Constitution, Ability.Charisma],
  Warlock: [Ability.Wisdom, Ability.Charisma],
  Wizard: [Ability.Intelligence, Ability.Wisdom],
  Artificer: [Ability.Constitution, Ability.Intelligence],
};

function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export default function NewCharacterPage() {
  const router = useRouter();
  const createCharacter = useCharacterStore((s) => s.createCharacter);
  const loadSession = useSessionStore((s) => s.loadSession);
  const recompute = useDerivedStatsStore((s) => s.recompute);
  const [step, setStep] = useState(1);

  // Form state
  const [name, setName] = useState("");
  const [species, setSpecies] = useState("");
  const [background, setBackground] = useState("");
  const [alignment, setAlignment] = useState("");
  const [className, setClassName] = useState("Fighter");
  const [level, setLevel] = useState(1);
  const [abilityScores, setAbilityScores] = useState<AbilityScores>(DEFAULT_SCORES);
  const [skillProficiencies, setSkillProficiencies] = useState<Set<Skill>>(new Set());
  const [saveProficiencies, setSaveProficiencies] = useState<Set<Ability>>(new Set());

  // Auto-set save proficiencies when class changes
  const classSaves = CLASS_SAVE_PROFICIENCIES[className] ?? [];

  const updateScore = (ability: Ability, value: number) => {
    const clamped = Math.max(1, Math.min(30, value));
    setAbilityScores((prev) => ({ ...prev, [ability]: clamped }));
  };

  const toggleSkill = (skill: Skill) => {
    setSkillProficiencies((prev) => {
      const next = new Set(prev);
      if (next.has(skill)) next.delete(skill);
      else next.add(skill);
      return next;
    });
  };

  const toggleSave = (ability: Ability) => {
    setSaveProficiencies((prev) => {
      const next = new Set(prev);
      if (next.has(ability)) next.delete(ability);
      else next.add(ability);
      return next;
    });
  };

  const handleCreate = async () => {
    const allSaves = new Set([...classSaves, ...saveProficiencies]);

    const data: Omit<Character, "id" | "createdAt" | "updatedAt"> = {
      name: name.trim() || "Unnamed Hero",
      species: species.trim() || "Human",
      background: background.trim() || "Folk Hero",
      alignment: alignment.trim() || "Neutral",
      classes: [{ name: className, level, hitDieSize: CLASS_HIT_DICE[className] ?? 8 }],
      abilityScores,
      skillProficiencies: Array.from(skillProficiencies).map((skill) => ({
        skill,
        level: "proficient" as const,
      })),
      savingThrowProficiencies: Array.from(allSaves).map((ability) => ({
        ability,
        proficient: true,
      })),
      spells: [],
      features: [],
      equipment: [],
      notes: [],
      overrides: {},
      speed: 30,
      armorClassFormula: "unarmored",
      senses: [],
      languages: ["Common"],
      currency: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 },
    };

    const character = await createCharacter(data);
    recompute(character);
    await loadSession(character.id, 0); // maxHp will be computed by derived stats
    router.push(`/characters/${character.id}`);
  };

  const canProceed = () => {
    if (step === 1) return name.trim().length > 0;
    return true;
  };

  return (
    <>
      <PageHeader title="New Character" subtitle={`Step ${step} of ${TOTAL_STEPS}`} showBack />

      {/* Progress bar */}
      <div className="h-1 bg-muted">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
        />
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Character Name *</Label>
              <Input
                id="name"
                placeholder="Enter character name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="species">Species</Label>
              <Input
                id="species"
                placeholder="e.g. Human, Elf, Dwarf"
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="background">Background</Label>
              <Input
                id="background"
                placeholder="e.g. Soldier, Sage, Criminal"
                value={background}
                onChange={(e) => setBackground(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="alignment">Alignment</Label>
              <Input
                id="alignment"
                placeholder="e.g. Neutral Good"
                value={alignment}
                onChange={(e) => setAlignment(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 2: Class and Level */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Class</Label>
              <div className="grid grid-cols-3 gap-2">
                {CLASS_NAMES.map((cls) => (
                  <Button
                    key={cls}
                    variant={className === cls ? "default" : "outline"}
                    size="sm"
                    onClick={() => setClassName(cls)}
                    className="text-xs"
                  >
                    {cls}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="level">Level</Label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setLevel(Math.max(1, level - 1))}
                  disabled={level <= 1}
                >
                  -
                </Button>
                <Input
                  id="level"
                  type="number"
                  min={1}
                  max={20}
                  value={level}
                  onChange={(e) => setLevel(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                  className="w-20 text-center"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setLevel(Math.min(20, level + 1))}
                  disabled={level >= 20}
                >
                  +
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Hit Die: d{CLASS_HIT_DICE[className] ?? 8}
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Ability Scores */}
        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Set your ability scores (1-30). Modifiers are shown below each score.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {ABILITIES.map((ability) => {
                const score = abilityScores[ability];
                const mod = calculateModifier(score);
                return (
                  <Card key={ability} className="p-3 space-y-2">
                    <Label className="text-xs uppercase tracking-wider">
                      {ABILITY_LABELS[ability]}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon-sm"
                        onClick={() => updateScore(ability, score - 1)}
                        disabled={score <= 1}
                      >
                        -
                      </Button>
                      <Input
                        type="number"
                        min={1}
                        max={30}
                        value={score}
                        onChange={(e) => updateScore(ability, parseInt(e.target.value) || 10)}
                        className="w-16 text-center"
                      />
                      <Button
                        variant="outline"
                        size="icon-sm"
                        onClick={() => updateScore(ability, score + 1)}
                        disabled={score >= 30}
                      >
                        +
                      </Button>
                    </div>
                    <p className="text-center text-sm font-medium text-muted-foreground">
                      Modifier: {formatModifier(mod)}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 4: Proficiencies */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <Label className="text-sm">Saving Throw Proficiencies</Label>
              <p className="text-xs text-muted-foreground">
                Class saves ({className}) are auto-selected. Toggle additional saves as needed.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {ABILITIES.map((ability) => {
                  const isClassSave = classSaves.includes(ability);
                  const isManual = saveProficiencies.has(ability);
                  const isActive = isClassSave || isManual;
                  return (
                    <Button
                      key={ability}
                      variant={isActive ? "default" : "outline"}
                      size="sm"
                      onClick={() => !isClassSave && toggleSave(ability)}
                      className={cn("text-xs", isClassSave && "opacity-80")}
                    >
                      {ABILITY_ABBREVIATIONS[ability]}
                      {isClassSave && " *"}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm">Skill Proficiencies</Label>
              <p className="text-xs text-muted-foreground">
                Tap to toggle proficiency.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {SKILLS.map((skill) => (
                  <Button
                    key={skill}
                    variant={skillProficiencies.has(skill) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleSkill(skill)}
                    className="text-xs justify-start"
                  >
                    <span className="truncate">{SKILL_LABELS[skill]}</span>
                    <span className="ml-auto text-muted-foreground text-[10px]">
                      {ABILITY_ABBREVIATIONS[SKILL_ABILITY_MAP[skill]]}
                    </span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Review */}
        {step === 5 && (
          <div className="space-y-4">
            <Card className="p-4 space-y-3">
              <h3 className="font-semibold">Review Your Character</h3>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{name || "Unnamed Hero"}</span>
                <span className="text-muted-foreground">Species</span>
                <span>{species || "Human"}</span>
                <span className="text-muted-foreground">Background</span>
                <span>{background || "Folk Hero"}</span>
                <span className="text-muted-foreground">Alignment</span>
                <span>{alignment || "Neutral"}</span>
                <span className="text-muted-foreground">Class</span>
                <span>{className} {level}</span>
              </div>
            </Card>

            <Card className="p-4 space-y-3">
              <h3 className="font-semibold text-sm">Ability Scores</h3>
              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                {ABILITIES.map((ability) => (
                  <div key={ability}>
                    <span className="text-xs text-muted-foreground">{ABILITY_ABBREVIATIONS[ability]}</span>
                    <p className="font-mono font-bold">
                      {abilityScores[ability]} ({formatModifier(calculateModifier(abilityScores[ability]))})
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            {skillProficiencies.size > 0 && (
              <Card className="p-4 space-y-2">
                <h3 className="font-semibold text-sm">Skill Proficiencies</h3>
                <p className="text-sm text-muted-foreground">
                  {Array.from(skillProficiencies).map((s) => SKILL_LABELS[s]).join(", ")}
                </p>
              </Card>
            )}
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex gap-3 pt-2">
          {step > 1 && (
            <Button
              variant="outline"
              className="flex-1 h-12"
              onClick={() => setStep(step - 1)}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          )}
          {step < TOTAL_STEPS ? (
            <Button
              className="flex-1 h-12"
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button className="flex-1 h-12" onClick={handleCreate}>
              <Check className="h-4 w-4 mr-1" />
              Create Character
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
