import { describe, it, expect } from "vitest";
import { applyDamage, applyHealing, setTempHp, isBloodied, isDying } from "@/domain/rules/hp";
import { SessionState } from "@/domain/models/session";

function makeSession(overrides: Partial<SessionState> = {}): SessionState {
  return {
    characterId: "test-1",
    currentHp: 30,
    tempHp: 0,
    usedSpellSlots: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    usedPactSlots: 0,
    usedHitDice: {},
    usedFeatures: {},
    conditions: [],
    exhaustionLevel: 0,
    concentrationSpellId: null,
    deathSaves: { successes: 0, failures: 0 },
    actionEconomy: { actionUsed: false, bonusActionUsed: false, reactionUsed: false },
    inspiration: false,
    updatedAt: 0,
    ...overrides,
  };
}

describe("applyDamage", () => {
  it("reduces current HP", () => {
    const session = makeSession({ currentHp: 30 });
    const result = applyDamage(session, 44, 10);
    expect(result.currentHp).toBe(20);
    expect(result.hpLost).toBe(10);
  });

  it("absorbs temp HP first", () => {
    const session = makeSession({ currentHp: 30, tempHp: 10 });
    const result = applyDamage(session, 44, 15);
    expect(result.tempHp).toBe(0);
    expect(result.tempHpAbsorbed).toBe(10);
    expect(result.currentHp).toBe(25);
    expect(result.hpLost).toBe(5);
  });

  it("floors HP at 0", () => {
    const session = makeSession({ currentHp: 5 });
    const result = applyDamage(session, 44, 100);
    expect(result.currentHp).toBe(0);
  });

  it("handles 0 damage", () => {
    const session = makeSession({ currentHp: 30 });
    const result = applyDamage(session, 44, 0);
    expect(result.currentHp).toBe(30);
  });

  it("handles negative damage as 0", () => {
    const session = makeSession({ currentHp: 30 });
    const result = applyDamage(session, 44, -5);
    expect(result.currentHp).toBe(30);
  });
});

describe("applyHealing", () => {
  it("increases current HP", () => {
    const session = makeSession({ currentHp: 20 });
    const result = applyHealing(session, 44, 10);
    expect(result.currentHp).toBe(30);
  });

  it("caps at max HP", () => {
    const session = makeSession({ currentHp: 40 });
    const result = applyHealing(session, 44, 10);
    expect(result.currentHp).toBe(44);
  });
});

describe("setTempHp", () => {
  it("sets temp HP when higher", () => {
    const session = makeSession({ tempHp: 5 });
    const result = setTempHp(session, 10);
    expect(result.tempHp).toBe(10);
  });

  it("keeps existing when higher", () => {
    const session = makeSession({ tempHp: 15 });
    const result = setTempHp(session, 10);
    expect(result.tempHp).toBe(15);
  });
});

describe("isBloodied", () => {
  it("returns true at half HP", () => {
    expect(isBloodied(22, 44)).toBe(true);
  });

  it("returns false above half", () => {
    expect(isBloodied(23, 44)).toBe(false);
  });

  it("returns false at 0 HP", () => {
    expect(isBloodied(0, 44)).toBe(false);
  });
});

describe("isDying", () => {
  it("returns true at 0 HP", () => {
    expect(isDying(0)).toBe(true);
  });

  it("returns false above 0", () => {
    expect(isDying(1)).toBe(false);
  });
});
