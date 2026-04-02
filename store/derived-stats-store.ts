import { create } from "zustand";
import type { Character } from "@/domain/models/character";
import type { DerivedValue } from "@/domain/rules/derived-stats";
import type { SpellSlots } from "@/domain/constants/spell-slots";
import { Ability, ABILITIES } from "@/domain/constants/abilities";
import { Skill } from "@/domain/constants/skills";
import { SKILL_ABILITY_MAP } from "@/domain/constants/skills";
import {
  getCharacterLevel,
  getDerivedProficiencyBonus,
  getAbilityModifier,
  getSkillBonus,
  getSaveBonus,
  getArmorClass,
  getInitiative,
  getMaxHp,
  getSpellSaveDc,
  getSpellAttackBonus,
  getPassivePerception,
  getCarryingCapacity,
} from "@/domain/rules/derived-stats";
import { getSpellSlots } from "@/domain/constants/spell-slots";

interface DerivedStats {
  level: number;
  proficiencyBonus: DerivedValue;
  abilityModifiers: Record<Ability, DerivedValue>;
  skillBonuses: Record<Skill, DerivedValue>;
  saveBonuses: Record<Ability, DerivedValue>;
  ac: DerivedValue;
  initiative: DerivedValue;
  maxHp: DerivedValue;
  spellSaveDc: DerivedValue;
  spellAttackBonus: DerivedValue;
  passivePerception: DerivedValue;
  carryingCapacity: DerivedValue;
  spellSlots: SpellSlots;
}

interface DerivedStatsStore {
  stats: DerivedStats | null;
  recompute: (character: Character) => void;
  clear: () => void;
}

const ALL_SKILLS = Object.values(Skill);

/** Determine the primary casting ability for a character. */
function getPrimaryCastingAbility(character: Character): Ability {
  // Map class names to their casting abilities
  const castingAbilities: Record<string, Ability> = {
    wizard: Ability.Intelligence,
    artificer: Ability.Intelligence,
    cleric: Ability.Wisdom,
    druid: Ability.Wisdom,
    ranger: Ability.Wisdom,
    bard: Ability.Charisma,
    paladin: Ability.Charisma,
    sorcerer: Ability.Charisma,
    warlock: Ability.Charisma,
  };

  for (const cls of character.classes) {
    const ability = castingAbilities[cls.name.toLowerCase()];
    if (ability) return ability;
  }
  // Default to Intelligence if no spellcasting class found
  return Ability.Intelligence;
}

export const useDerivedStatsStore = create<DerivedStatsStore>((set) => ({
  stats: null,

  recompute: (character) => {
    const castingAbility = getPrimaryCastingAbility(character);

    const abilityModifiers = {} as Record<Ability, DerivedValue>;
    for (const ability of ABILITIES) {
      abilityModifiers[ability] = getAbilityModifier(character, ability);
    }

    const skillBonuses = {} as Record<Skill, DerivedValue>;
    for (const skill of ALL_SKILLS) {
      skillBonuses[skill] = getSkillBonus(character, skill);
    }

    const saveBonuses = {} as Record<Ability, DerivedValue>;
    for (const ability of ABILITIES) {
      saveBonuses[ability] = getSaveBonus(character, ability);
    }

    set({
      stats: {
        level: getCharacterLevel(character),
        proficiencyBonus: getDerivedProficiencyBonus(character),
        abilityModifiers,
        skillBonuses,
        saveBonuses,
        ac: getArmorClass(character),
        initiative: getInitiative(character),
        maxHp: getMaxHp(character),
        spellSaveDc: getSpellSaveDc(character, castingAbility),
        spellAttackBonus: getSpellAttackBonus(character, castingAbility),
        passivePerception: getPassivePerception(character),
        carryingCapacity: getCarryingCapacity(character),
        spellSlots: getSpellSlots(character.classes),
      },
    });
  },

  clear: () => {
    set({ stats: null });
  },
}));
