import { Ability, calculateModifier, getProficiencyBonus } from "../constants/abilities";
import { Skill, SKILL_ABILITY_MAP } from "../constants/skills";
import { Character } from "../models/character";

export interface DerivedValueSource {
  label: string;
  value: number;
}

export interface DerivedValue {
  value: number;
  sources: DerivedValueSource[];
  overridden: boolean;
}

/** Total character level (sum of all class levels). */
export function getCharacterLevel(character: Character): number {
  return character.classes.reduce((sum, cls) => sum + cls.level, 0);
}

/** Proficiency bonus based on total character level. */
export function getDerivedProficiencyBonus(character: Character): DerivedValue {
  if (character.overrides.proficiencyBonus != null) {
    return {
      value: character.overrides.proficiencyBonus,
      sources: [{ label: "Manual override", value: character.overrides.proficiencyBonus }],
      overridden: true,
    };
  }
  const level = getCharacterLevel(character);
  const bonus = getProficiencyBonus(level);
  return {
    value: bonus,
    sources: [{ label: `Level ${level}`, value: bonus }],
    overridden: false,
  };
}

/** Ability modifier for a given ability. */
export function getAbilityModifier(character: Character, ability: Ability): DerivedValue {
  if (character.overrides.abilityModifiers?.[ability] != null) {
    const val = character.overrides.abilityModifiers[ability]!;
    return {
      value: val,
      sources: [{ label: "Manual override", value: val }],
      overridden: true,
    };
  }
  const score = character.abilityScores[ability];
  const mod = calculateModifier(score);
  return {
    value: mod,
    sources: [{ label: `${ability} ${score}`, value: mod }],
    overridden: false,
  };
}

/** Skill bonus for a given skill. */
export function getSkillBonus(character: Character, skill: Skill): DerivedValue {
  if (character.overrides.skillBonuses?.[skill] != null) {
    const val = character.overrides.skillBonuses[skill]!;
    return {
      value: val,
      sources: [{ label: "Manual override", value: val }],
      overridden: true,
    };
  }

  const ability = SKILL_ABILITY_MAP[skill];
  const mod = getAbilityModifier(character, ability);
  const sources: DerivedValueSource[] = [{ label: `${ability} mod`, value: mod.value }];
  let total = mod.value;

  const proficiency = character.skillProficiencies.find((p) => p.skill === skill);
  if (proficiency && proficiency.level !== "none") {
    const profBonus = getDerivedProficiencyBonus(character);
    const multiplier = proficiency.level === "expertise" ? 2 : 1;
    const profValue = profBonus.value * multiplier;
    sources.push({
      label: proficiency.level === "expertise" ? "Expertise" : "Proficiency",
      value: profValue,
    });
    total += profValue;
  }

  return { value: total, sources, overridden: false };
}

/** Saving throw bonus for a given ability. */
export function getSaveBonus(character: Character, ability: Ability): DerivedValue {
  if (character.overrides.saveBonuses?.[ability] != null) {
    const val = character.overrides.saveBonuses[ability]!;
    return {
      value: val,
      sources: [{ label: "Manual override", value: val }],
      overridden: true,
    };
  }

  const mod = getAbilityModifier(character, ability);
  const sources: DerivedValueSource[] = [{ label: `${ability} mod`, value: mod.value }];
  let total = mod.value;

  const proficiency = character.savingThrowProficiencies.find((p) => p.ability === ability);
  if (proficiency?.proficient) {
    const profBonus = getDerivedProficiencyBonus(character);
    sources.push({ label: "Proficiency", value: profBonus.value });
    total += profBonus.value;
  }

  return { value: total, sources, overridden: false };
}

/** Armor Class calculation. Simplified: uses override or 10 + DEX mod + equipped armor/shield. */
export function getArmorClass(character: Character): DerivedValue {
  if (character.overrides.ac != null) {
    return {
      value: character.overrides.ac,
      sources: [{ label: "Manual override", value: character.overrides.ac }],
      overridden: true,
    };
  }

  const dexMod = getAbilityModifier(character, Ability.Dexterity);
  const sources: DerivedValueSource[] = [];

  const equippedArmor = character.equipment.find(
    (e) => e.equipped && e.category === "armor" && e.armorClass != null
  );
  const equippedShield = character.equipment.find(
    (e) => e.equipped && e.category === "shield"
  );

  let ac: number;

  if (equippedArmor) {
    const baseAc = equippedArmor.armorClass!;
    sources.push({ label: equippedArmor.name, value: baseAc });

    // Determine max DEX bonus based on armor type
    const isHeavy = equippedArmor.properties?.includes("heavy");
    const isMedium = equippedArmor.properties?.includes("medium");

    if (isHeavy) {
      ac = baseAc;
    } else if (isMedium) {
      const cappedDex = Math.min(dexMod.value, 2);
      sources.push({ label: "DEX mod (max 2)", value: cappedDex });
      ac = baseAc + cappedDex;
    } else {
      sources.push({ label: "DEX mod", value: dexMod.value });
      ac = baseAc + dexMod.value;
    }
  } else {
    // Unarmored: 10 + DEX
    sources.push({ label: "Base", value: 10 });
    sources.push({ label: "DEX mod", value: dexMod.value });
    ac = 10 + dexMod.value;
  }

  if (equippedShield) {
    sources.push({ label: equippedShield.name, value: 2 });
    ac += 2;
  }

  return { value: ac, sources, overridden: false };
}

/** Initiative modifier. */
export function getInitiative(character: Character): DerivedValue {
  if (character.overrides.initiative != null) {
    return {
      value: character.overrides.initiative,
      sources: [{ label: "Manual override", value: character.overrides.initiative }],
      overridden: true,
    };
  }

  const dexMod = getAbilityModifier(character, Ability.Dexterity);
  return {
    value: dexMod.value,
    sources: [{ label: "DEX mod", value: dexMod.value }],
    overridden: false,
  };
}

/** Maximum HP. Sum of (hit die average or max at level 1) + CON mod per level. */
export function getMaxHp(character: Character): DerivedValue {
  if (character.overrides.maxHp != null) {
    return {
      value: character.overrides.maxHp,
      sources: [{ label: "Manual override", value: character.overrides.maxHp }],
      overridden: true,
    };
  }

  const conMod = getAbilityModifier(character, Ability.Constitution);
  const sources: DerivedValueSource[] = [];
  let total = 0;
  let isFirstClass = true;

  for (const cls of character.classes) {
    for (let lvl = 1; lvl <= cls.level; lvl++) {
      if (isFirstClass && lvl === 1) {
        // First level of first class: max hit die + CON
        const hitDieMax = cls.hitDieSize;
        const levelHp = hitDieMax + conMod.value;
        sources.push({ label: `${cls.name} Lv1 (max die)`, value: hitDieMax });
        sources.push({ label: "CON mod", value: conMod.value });
        total += levelHp;
      } else {
        // Subsequent levels: average hit die + CON
        const avgDie = Math.floor(cls.hitDieSize / 2) + 1;
        const levelHp = avgDie + conMod.value;
        sources.push({ label: `${cls.name} Lv${lvl}`, value: avgDie });
        sources.push({ label: "CON mod", value: conMod.value });
        total += levelHp;
      }
    }
    isFirstClass = false;
  }

  // HP can't go below 1 per level
  const minHp = getCharacterLevel(character);
  const finalHp = Math.max(total, minHp);

  return { value: finalHp, sources, overridden: false };
}

/** Spell save DC: 8 + proficiency + casting ability modifier. */
export function getSpellSaveDc(character: Character, castingAbility: Ability): DerivedValue {
  if (character.overrides.spellSaveDc != null) {
    return {
      value: character.overrides.spellSaveDc,
      sources: [{ label: "Manual override", value: character.overrides.spellSaveDc }],
      overridden: true,
    };
  }

  const profBonus = getDerivedProficiencyBonus(character);
  const abilityMod = getAbilityModifier(character, castingAbility);
  const dc = 8 + profBonus.value + abilityMod.value;

  return {
    value: dc,
    sources: [
      { label: "Base", value: 8 },
      { label: "Proficiency", value: profBonus.value },
      { label: `${castingAbility} mod`, value: abilityMod.value },
    ],
    overridden: false,
  };
}

/** Spell attack bonus: proficiency + casting ability modifier. */
export function getSpellAttackBonus(character: Character, castingAbility: Ability): DerivedValue {
  if (character.overrides.spellAttackBonus != null) {
    return {
      value: character.overrides.spellAttackBonus,
      sources: [{ label: "Manual override", value: character.overrides.spellAttackBonus }],
      overridden: true,
    };
  }

  const profBonus = getDerivedProficiencyBonus(character);
  const abilityMod = getAbilityModifier(character, castingAbility);
  const bonus = profBonus.value + abilityMod.value;

  return {
    value: bonus,
    sources: [
      { label: "Proficiency", value: profBonus.value },
      { label: `${castingAbility} mod`, value: abilityMod.value },
    ],
    overridden: false,
  };
}

/** Passive Perception: 10 + Perception skill bonus. */
export function getPassivePerception(character: Character): DerivedValue {
  if (character.overrides.passivePerception != null) {
    return {
      value: character.overrides.passivePerception,
      sources: [{ label: "Manual override", value: character.overrides.passivePerception }],
      overridden: true,
    };
  }

  const perceptionBonus = getSkillBonus(character, Skill.Perception);
  const passive = 10 + perceptionBonus.value;

  return {
    value: passive,
    sources: [
      { label: "Base", value: 10 },
      { label: "Perception bonus", value: perceptionBonus.value },
    ],
    overridden: false,
  };
}

/** Carrying capacity: Strength score x 15. */
export function getCarryingCapacity(character: Character): DerivedValue {
  const strScore = character.abilityScores[Ability.Strength];
  const capacity = strScore * 15;

  return {
    value: capacity,
    sources: [{ label: `STR ${strScore} x 15`, value: capacity }],
    overridden: false,
  };
}
