export enum Ability {
  Strength = "strength",
  Dexterity = "dexterity",
  Constitution = "constitution",
  Intelligence = "intelligence",
  Wisdom = "wisdom",
  Charisma = "charisma",
}

export const ABILITIES = Object.values(Ability);

export const ABILITY_LABELS: Record<Ability, string> = {
  [Ability.Strength]: "Strength",
  [Ability.Dexterity]: "Dexterity",
  [Ability.Constitution]: "Constitution",
  [Ability.Intelligence]: "Intelligence",
  [Ability.Wisdom]: "Wisdom",
  [Ability.Charisma]: "Charisma",
};

export const ABILITY_ABBREVIATIONS: Record<Ability, string> = {
  [Ability.Strength]: "STR",
  [Ability.Dexterity]: "DEX",
  [Ability.Constitution]: "CON",
  [Ability.Intelligence]: "INT",
  [Ability.Wisdom]: "WIS",
  [Ability.Charisma]: "CHA",
};

/** Proficiency bonus by character level (index 0 = level 1). */
export const PROFICIENCY_BONUS_TABLE: readonly number[] = [
  2, 2, 2, 2, // Levels 1-4
  3, 3, 3, 3, // Levels 5-8
  4, 4, 4, 4, // Levels 9-12
  5, 5, 5, 5, // Levels 13-16
  6, 6, 6, 6, // Levels 17-20
];

/** Calculate ability modifier from an ability score. */
export function calculateModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

/** Get proficiency bonus for a given character level (1-20). */
export function getProficiencyBonus(level: number): number {
  const clamped = Math.max(1, Math.min(20, level));
  return PROFICIENCY_BONUS_TABLE[clamped - 1];
}
