import { describe, it, expect } from "vitest";
import {
  getExhaustionEffects,
  addExhaustion,
  removeExhaustion,
} from "@/domain/rules/exhaustion";

describe("getExhaustionEffects", () => {
  it("returns no effects at level 0", () => {
    const effects = getExhaustionEffects(0);
    expect(effects.d20Penalty).toBe(0);
    expect(effects.speedPenalty).toBe(0);
    expect(effects.isLethal).toBe(false);
  });

  it("returns -2 d20 and -5 speed at level 1", () => {
    const effects = getExhaustionEffects(1);
    expect(effects.d20Penalty).toBe(-2);
    expect(effects.speedPenalty).toBe(-5);
    expect(effects.isLethal).toBe(false);
  });

  it("returns -6 d20 and -15 speed at level 3", () => {
    const effects = getExhaustionEffects(3);
    expect(effects.d20Penalty).toBe(-6);
    expect(effects.speedPenalty).toBe(-15);
    expect(effects.isLethal).toBe(false);
  });

  it("is lethal at level 6", () => {
    const effects = getExhaustionEffects(6);
    expect(effects.isLethal).toBe(true);
  });

  it("clamps above 6", () => {
    const effects = getExhaustionEffects(10);
    expect(effects.isLethal).toBe(true);
  });
});

describe("addExhaustion", () => {
  it("increases by 1", () => {
    expect(addExhaustion(2)).toBe(3);
  });

  it("caps at 6", () => {
    expect(addExhaustion(6)).toBe(6);
  });
});

describe("removeExhaustion", () => {
  it("decreases by 1", () => {
    expect(removeExhaustion(3)).toBe(2);
  });

  it("floors at 0", () => {
    expect(removeExhaustion(0)).toBe(0);
  });
});
