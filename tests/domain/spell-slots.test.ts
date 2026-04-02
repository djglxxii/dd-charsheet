import { describe, it, expect } from "vitest";
import { getSpellSlots, CharacterClass } from "@/domain/constants/spell-slots";

describe("getSpellSlots", () => {
  it("returns correct slots for a level 1 wizard", () => {
    const classes: CharacterClass[] = [{ name: "Wizard", level: 1 }];
    const result = getSpellSlots(classes);
    expect(result.slots[0]).toBe(2); // 2 first-level slots
    expect(result.slots[1]).toBe(0);
  });

  it("returns correct slots for a level 5 cleric", () => {
    const classes: CharacterClass[] = [{ name: "Cleric", level: 5 }];
    const result = getSpellSlots(classes);
    expect(result.slots).toEqual([4, 3, 2, 0, 0, 0, 0, 0, 0]);
  });

  it("returns correct slots for a level 5 paladin (half caster)", () => {
    const classes: CharacterClass[] = [{ name: "Paladin", level: 5 }];
    const result = getSpellSlots(classes);
    // Effective level 2: 3 first-level slots
    expect(result.slots[0]).toBe(3);
    expect(result.slots[1]).toBe(0);
  });

  it("handles multiclass caster level correctly", () => {
    const classes: CharacterClass[] = [
      { name: "Wizard", level: 3 },
      { name: "Cleric", level: 3 },
    ];
    const result = getSpellSlots(classes);
    // Combined caster level 6: full caster table
    expect(result.slots).toEqual([4, 3, 3, 0, 0, 0, 0, 0, 0]);
  });

  it("handles warlock pact magic separately", () => {
    const classes: CharacterClass[] = [{ name: "Warlock", level: 5 }];
    const result = getSpellSlots(classes);
    expect(result.pactSlots).toEqual({ count: 2, level: 3 });
    expect(result.slots).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it("handles warlock + wizard multiclass", () => {
    const classes: CharacterClass[] = [
      { name: "Warlock", level: 3 },
      { name: "Wizard", level: 5 },
    ];
    const result = getSpellSlots(classes);
    expect(result.pactSlots).toEqual({ count: 2, level: 2 });
    // Wizard alone at level 5
    expect(result.slots).toEqual([4, 3, 2, 0, 0, 0, 0, 0, 0]);
  });

  it("returns no slots for non-caster", () => {
    const classes: CharacterClass[] = [{ name: "Fighter", level: 10 }];
    const result = getSpellSlots(classes);
    expect(result.slots).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(result.pactSlots).toBeUndefined();
  });

  it("handles eldritch knight subclass", () => {
    const classes: CharacterClass[] = [
      { name: "Fighter", subclass: "Eldritch Knight", level: 9 },
    ];
    const result = getSpellSlots(classes);
    // Third caster level 3: effective caster level 3
    expect(result.slots).toEqual([4, 2, 0, 0, 0, 0, 0, 0, 0]);
  });
});
