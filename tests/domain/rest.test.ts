import { describe, it, expect, vi } from "vitest";
import {
  getShortRestRecharges,
  getLongRestRecharges,
  getAvailableHitDice,
  rollHitDice,
} from "@/domain/rules/rest";
import type { Feature } from "@/domain/models/character";

function makeFeature(overrides: Partial<Feature> = {}): Feature {
  return {
    id: "f1",
    name: "Test Feature",
    source: "Fighter 1",
    description: "",
    favorite: false,
    ...overrides,
  };
}

describe("getShortRestRecharges", () => {
  it("returns IDs of short-rest features with uses", () => {
    const features: Feature[] = [
      makeFeature({ id: "a", rechargeOn: "shortRest", usesMax: 2 }),
      makeFeature({ id: "b", rechargeOn: "longRest", usesMax: 1 }),
      makeFeature({ id: "c", rechargeOn: "shortRest", usesMax: 0 }), // no uses, excluded
      makeFeature({ id: "d" }), // no recharge, excluded
    ];
    expect(getShortRestRecharges(features)).toEqual(["a"]);
  });

  it("returns empty array when no short-rest features", () => {
    const features: Feature[] = [
      makeFeature({ id: "a", rechargeOn: "longRest", usesMax: 2 }),
    ];
    expect(getShortRestRecharges(features)).toEqual([]);
  });
});

describe("getLongRestRecharges", () => {
  it("includes long rest, short rest, and dawn features", () => {
    const features: Feature[] = [
      makeFeature({ id: "a", rechargeOn: "longRest", usesMax: 1 }),
      makeFeature({ id: "b", rechargeOn: "shortRest", usesMax: 1 }),
      makeFeature({ id: "c", rechargeOn: "dawn", usesMax: 1 }),
      makeFeature({ id: "d" }), // no recharge, excluded
    ];
    const result = getLongRestRecharges(features);
    expect(result).toContain("a");
    expect(result).toContain("b");
    expect(result).toContain("c");
    expect(result).not.toContain("d");
  });

  it("excludes features with 0 usesMax", () => {
    const features: Feature[] = [
      makeFeature({ id: "a", rechargeOn: "longRest", usesMax: 0 }),
    ];
    expect(getLongRestRecharges(features)).toEqual([]);
  });
});

describe("getAvailableHitDice", () => {
  it("returns total dice when none used", () => {
    const classes = [{ hitDieSize: 10, level: 5 }];
    const result = getAvailableHitDice(classes, {});
    expect(result[10]).toBe(5);
  });

  it("subtracts used dice", () => {
    const classes = [{ hitDieSize: 10, level: 5 }];
    const result = getAvailableHitDice(classes, { 10: 2 });
    expect(result[10]).toBe(3);
  });

  it("omits die sizes with 0 available", () => {
    const classes = [{ hitDieSize: 8, level: 3 }];
    const result = getAvailableHitDice(classes, { 8: 3 });
    expect(result[8]).toBeUndefined();
  });

  it("aggregates multiclass dice of the same size", () => {
    const classes = [
      { hitDieSize: 10, level: 3 },
      { hitDieSize: 10, level: 2 },
    ];
    const result = getAvailableHitDice(classes, {});
    expect(result[10]).toBe(5);
  });

  it("handles multiple die sizes", () => {
    const classes = [
      { hitDieSize: 10, level: 3 },
      { hitDieSize: 8, level: 2 },
    ];
    const result = getAvailableHitDice(classes, { 10: 1 });
    expect(result[10]).toBe(2);
    expect(result[8]).toBe(2);
  });
});

describe("rollHitDice", () => {
  it("returns one roll per die", () => {
    const result = rollHitDice({ 10: 2 }, 2, 20, 44);
    expect(result.rolls).toHaveLength(2);
    expect(result.rolls.every((r) => r.size === 10)).toBe(true);
  });

  it("caps healing at remaining HP", () => {
    // currentHp=40, maxHp=44 => max healing=4
    // Force rolls to be high by mocking Math.random
    vi.spyOn(Math, "random").mockReturnValue(1); // always max
    const result = rollHitDice({ 10: 3 }, 3, 40, 44);
    expect(result.healing).toBe(4); // capped
    vi.restoreAllMocks();
  });

  it("adds CON modifier to each die", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5); // natural = ceil(0.5 * 10) = 5
    const result = rollHitDice({ 10: 1 }, 3, 0, 100);
    expect(result.rolls[0].natural).toBe(5);
    expect(result.rolls[0].total).toBe(8); // 5 + 3
    vi.restoreAllMocks();
  });

  it("floors each die total at 1 (negative CON mod)", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1); // natural = 1
    const result = rollHitDice({ 6: 1 }, -5, 0, 100);
    expect(result.rolls[0].total).toBe(1); // max(1, 1 + -5) = 1
    vi.restoreAllMocks();
  });

  it("returns 0 healing when already at max HP", () => {
    const result = rollHitDice({ 10: 1 }, 2, 44, 44);
    expect(result.healing).toBe(0);
  });
});
