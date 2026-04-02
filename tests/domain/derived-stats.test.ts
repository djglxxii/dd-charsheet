import { describe, it, expect } from "vitest";
import { calculateModifier, getProficiencyBonus } from "@/domain/constants/abilities";
import { Ability } from "@/domain/constants/abilities";
import { Skill } from "@/domain/constants/skills";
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
import { Character } from "@/domain/models/character";

function makeCharacter(overrides: Partial<Character> = {}): Character {
  return {
    id: "test-1",
    name: "Test Character",
    species: "Human",
    background: "Acolyte",
    alignment: "Neutral",
    classes: [{ name: "Fighter", level: 5, hitDieSize: 10 }],
    abilityScores: {
      [Ability.Strength]: 16,
      [Ability.Dexterity]: 14,
      [Ability.Constitution]: 14,
      [Ability.Intelligence]: 10,
      [Ability.Wisdom]: 12,
      [Ability.Charisma]: 8,
    },
    skillProficiencies: [
      { skill: Skill.Athletics, level: "proficient" },
      { skill: Skill.Perception, level: "proficient" },
      { skill: Skill.Stealth, level: "expertise" },
    ],
    savingThrowProficiencies: [
      { ability: Ability.Strength, proficient: true },
      { ability: Ability.Constitution, proficient: true },
    ],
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
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  };
}

describe("calculateModifier", () => {
  it("returns 0 for score 10", () => {
    expect(calculateModifier(10)).toBe(0);
  });

  it("returns 0 for score 11", () => {
    expect(calculateModifier(11)).toBe(0);
  });

  it("returns 5 for score 20", () => {
    expect(calculateModifier(20)).toBe(5);
  });

  it("returns -1 for score 8", () => {
    expect(calculateModifier(8)).toBe(-1);
  });

  it("returns -5 for score 1", () => {
    expect(calculateModifier(1)).toBe(-5);
  });
});

describe("getProficiencyBonus", () => {
  it("returns 2 for level 1", () => {
    expect(getProficiencyBonus(1)).toBe(2);
  });

  it("returns 3 for level 5", () => {
    expect(getProficiencyBonus(5)).toBe(3);
  });

  it("returns 6 for level 20", () => {
    expect(getProficiencyBonus(20)).toBe(6);
  });
});

describe("getCharacterLevel", () => {
  it("sums class levels", () => {
    const char = makeCharacter({
      classes: [
        { name: "Fighter", level: 3, hitDieSize: 10 },
        { name: "Wizard", level: 2, hitDieSize: 6 },
      ],
    });
    expect(getCharacterLevel(char)).toBe(5);
  });
});

describe("getDerivedProficiencyBonus", () => {
  it("returns correct bonus for level", () => {
    const char = makeCharacter();
    const result = getDerivedProficiencyBonus(char);
    expect(result.value).toBe(3); // Level 5
    expect(result.overridden).toBe(false);
  });

  it("respects override", () => {
    const char = makeCharacter({ overrides: { proficiencyBonus: 10 } });
    const result = getDerivedProficiencyBonus(char);
    expect(result.value).toBe(10);
    expect(result.overridden).toBe(true);
  });
});

describe("getAbilityModifier", () => {
  it("calculates correctly", () => {
    const char = makeCharacter();
    expect(getAbilityModifier(char, Ability.Strength).value).toBe(3); // 16
    expect(getAbilityModifier(char, Ability.Dexterity).value).toBe(2); // 14
    expect(getAbilityModifier(char, Ability.Charisma).value).toBe(-1); // 8
  });

  it("respects override", () => {
    const char = makeCharacter({
      overrides: { abilityModifiers: { [Ability.Strength]: 7 } },
    });
    expect(getAbilityModifier(char, Ability.Strength).value).toBe(7);
    expect(getAbilityModifier(char, Ability.Strength).overridden).toBe(true);
  });
});

describe("getSkillBonus", () => {
  it("returns ability mod for non-proficient skill", () => {
    const char = makeCharacter();
    const result = getSkillBonus(char, Skill.Arcana);
    expect(result.value).toBe(0); // INT mod = 0
  });

  it("adds proficiency for proficient skill", () => {
    const char = makeCharacter();
    const result = getSkillBonus(char, Skill.Athletics);
    expect(result.value).toBe(6); // STR 3 + prof 3
  });

  it("doubles proficiency for expertise", () => {
    const char = makeCharacter();
    const result = getSkillBonus(char, Skill.Stealth);
    expect(result.value).toBe(8); // DEX 2 + expertise 6
  });
});

describe("getSaveBonus", () => {
  it("returns just mod for non-proficient save", () => {
    const char = makeCharacter();
    const result = getSaveBonus(char, Ability.Wisdom);
    expect(result.value).toBe(1); // WIS mod = 1
  });

  it("adds proficiency for proficient save", () => {
    const char = makeCharacter();
    const result = getSaveBonus(char, Ability.Strength);
    expect(result.value).toBe(6); // STR 3 + prof 3
  });
});

describe("getArmorClass", () => {
  it("returns 10 + DEX for unarmored", () => {
    const char = makeCharacter();
    const result = getArmorClass(char);
    expect(result.value).toBe(12); // 10 + DEX 2
  });

  it("uses armor AC when equipped", () => {
    const char = makeCharacter({
      equipment: [
        {
          id: "chain-mail",
          name: "Chain Mail",
          description: "",
          weight: 55,
          quantity: 1,
          equipped: true,
          attuned: false,
          requiresAttunement: false,
          category: "armor",
          armorClass: 16,
          properties: ["heavy"],
        },
      ],
    });
    const result = getArmorClass(char);
    expect(result.value).toBe(16);
  });

  it("adds shield bonus", () => {
    const char = makeCharacter({
      equipment: [
        {
          id: "shield",
          name: "Shield",
          description: "",
          weight: 6,
          quantity: 1,
          equipped: true,
          attuned: false,
          requiresAttunement: false,
          category: "shield",
        },
      ],
    });
    const result = getArmorClass(char);
    expect(result.value).toBe(14); // 10 + DEX 2 + shield 2
  });

  it("respects override", () => {
    const char = makeCharacter({ overrides: { ac: 25 } });
    expect(getArmorClass(char).value).toBe(25);
  });
});

describe("getInitiative", () => {
  it("returns DEX mod", () => {
    const char = makeCharacter();
    expect(getInitiative(char).value).toBe(2);
  });
});

describe("getMaxHp", () => {
  it("calculates correctly for a single class", () => {
    const char = makeCharacter();
    // Fighter 5, d10, CON +2
    // Level 1: 10 + 2 = 12
    // Levels 2-5: (6 + 2) * 4 = 32
    // Total: 44
    expect(getMaxHp(char).value).toBe(44);
  });

  it("respects override", () => {
    const char = makeCharacter({ overrides: { maxHp: 100 } });
    expect(getMaxHp(char).value).toBe(100);
  });
});

describe("getSpellSaveDc", () => {
  it("calculates 8 + prof + ability mod", () => {
    const char = makeCharacter();
    const result = getSpellSaveDc(char, Ability.Wisdom);
    expect(result.value).toBe(12); // 8 + 3 + 1
  });
});

describe("getSpellAttackBonus", () => {
  it("calculates prof + ability mod", () => {
    const char = makeCharacter();
    const result = getSpellAttackBonus(char, Ability.Wisdom);
    expect(result.value).toBe(4); // 3 + 1
  });
});

describe("getPassivePerception", () => {
  it("calculates 10 + perception bonus", () => {
    const char = makeCharacter();
    // Perception: WIS 1 + prof 3 = 4
    expect(getPassivePerception(char).value).toBe(14);
  });
});

describe("getCarryingCapacity", () => {
  it("calculates STR * 15", () => {
    const char = makeCharacter();
    expect(getCarryingCapacity(char).value).toBe(240); // 16 * 15
  });
});
