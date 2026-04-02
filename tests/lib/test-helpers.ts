import { Ability } from "@/domain/constants/abilities";
import type { Character } from "@/domain/models/character";

/** Builds a minimal valid character for testing. Override any fields as needed. */
export function buildTestCharacter(
  overrides: Partial<Character> = {}
): Omit<Character, "id" | "createdAt" | "updatedAt"> {
  return {
    name: "Test Character",
    species: "Human",
    background: "Soldier",
    alignment: "Neutral Good",
    classes: [{ name: "Fighter", level: 5, hitDieSize: 10 }],
    abilityScores: {
      [Ability.Strength]: 16,
      [Ability.Dexterity]: 12,
      [Ability.Constitution]: 14,
      [Ability.Intelligence]: 10,
      [Ability.Wisdom]: 10,
      [Ability.Charisma]: 8,
    },
    skillProficiencies: [],
    savingThrowProficiencies: [],
    spells: [],
    features: [],
    equipment: [],
    notes: [],
    overrides: {},
    speed: 30,
    armorClassFormula: "armor",
    senses: [],
    languages: ["Common"],
    currency: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 },
    ...overrides,
  };
}
