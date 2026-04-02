import { describe, it, expect } from "vitest";
import { validateCharacter } from "@/schemas/character-schema";
import { Ability } from "@/domain/constants/abilities";
import type { Character } from "@/domain/models/character";
import { buildTestCharacter } from "./test-helpers";

function makeCharacter(
  overrides: Partial<Character> = {}
): Character {
  return {
    id: "test-id",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...buildTestCharacter(overrides),
  } as Character;
}

describe("validateCharacter", () => {
  it("accepts a valid character", () => {
    const result = validateCharacter(makeCharacter());
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects ability score below 1", () => {
    const char = makeCharacter({
      abilityScores: {
        [Ability.Strength]: 0,
        [Ability.Dexterity]: 10,
        [Ability.Constitution]: 10,
        [Ability.Intelligence]: 10,
        [Ability.Wisdom]: 10,
        [Ability.Charisma]: 10,
      },
    });
    const result = validateCharacter(char);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field.includes("strength"))).toBe(true);
  });

  it("rejects ability score above 30", () => {
    const char = makeCharacter({
      abilityScores: {
        [Ability.Strength]: 31,
        [Ability.Dexterity]: 10,
        [Ability.Constitution]: 10,
        [Ability.Intelligence]: 10,
        [Ability.Wisdom]: 10,
        [Ability.Charisma]: 10,
      },
    });
    const result = validateCharacter(char);
    expect(result.valid).toBe(false);
  });

  it("rejects class level outside 1-20", () => {
    const char = makeCharacter({
      classes: [{ name: "Wizard", level: 0, hitDieSize: 6 }],
    });
    const result = validateCharacter(char);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field.includes("classes"))).toBe(true);
  });

  it("rejects total level above 20", () => {
    const char = makeCharacter({
      classes: [
        { name: "Fighter", level: 15, hitDieSize: 10 },
        { name: "Wizard", level: 10, hitDieSize: 6 },
      ],
    });
    const result = validateCharacter(char);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.message.includes("Total"))).toBe(true);
  });

  it("rejects empty name", () => {
    const char = makeCharacter({ name: "  " });
    const result = validateCharacter(char);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === "name")).toBe(true);
  });

  it("rejects character with no classes", () => {
    const char = makeCharacter({ classes: [] });
    const result = validateCharacter(char);
    expect(result.valid).toBe(false);
  });

  it("rejects negative speed", () => {
    const char = makeCharacter({ speed: -5 });
    const result = validateCharacter(char);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === "speed")).toBe(true);
  });
});
