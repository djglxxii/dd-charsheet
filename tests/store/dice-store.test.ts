import { describe, it, expect, beforeEach, vi } from "vitest";
import { useDiceStore } from "@/store/dice-store";

beforeEach(() => {
  useDiceStore.setState({ lastRoll: null, rollHistory: [] });
});

describe("dice-store", () => {
  it("rolls a single die and records it", () => {
    const result = useDiceStore.getState().roll({ sides: 20 });
    expect(result.natural).toBeGreaterThanOrEqual(1);
    expect(result.natural).toBeLessThanOrEqual(20);
    expect(result.total).toBe(result.natural);
    expect(useDiceStore.getState().lastRoll).toBe(result);
    expect(useDiceStore.getState().rollHistory).toHaveLength(1);
  });

  it("applies modifier", () => {
    // Mock Math.random to return a known value
    vi.spyOn(Math, "random").mockReturnValue(0.5); // rolls 11 on d20
    const result = useDiceStore.getState().roll({ sides: 20, modifier: 5 });
    expect(result.natural).toBe(11);
    expect(result.total).toBe(16);
    vi.restoreAllMocks();
  });

  it("rolls multiple dice", () => {
    vi.spyOn(Math, "random")
      .mockReturnValueOnce(0.5)  // floor(0.5*6)+1 = 4
      .mockReturnValueOnce(0.83) // floor(0.83*6)+1 = 5
      .mockReturnValueOnce(0.0); // floor(0*6)+1 = 1
    const result = useDiceStore.getState().roll({ sides: 6, count: 3, modifier: 2 });
    expect(result.rolls).toEqual([4, 5, 1]);
    expect(result.natural).toBe(10);
    expect(result.total).toBe(12);
    vi.restoreAllMocks();
  });

  describe("advantage", () => {
    it("takes the higher of two rolls", () => {
      vi.spyOn(Math, "random")
        .mockReturnValueOnce(0.3) // 7 on d20
        .mockReturnValueOnce(0.8); // 17 on d20
      const result = useDiceStore.getState().roll({ sides: 20, advantage: true });
      expect(result.natural).toBe(17);
      expect(result.discarded).toEqual([7]);
      vi.restoreAllMocks();
    });
  });

  describe("disadvantage", () => {
    it("takes the lower of two rolls", () => {
      vi.spyOn(Math, "random")
        .mockReturnValueOnce(0.3) // 7 on d20
        .mockReturnValueOnce(0.8); // 17 on d20
      const result = useDiceStore.getState().roll({ sides: 20, disadvantage: true });
      expect(result.natural).toBe(7);
      expect(result.discarded).toEqual([17]);
      vi.restoreAllMocks();
    });
  });

  describe("advantage + disadvantage cancellation", () => {
    it("cancels to a normal roll", () => {
      vi.spyOn(Math, "random").mockReturnValue(0.5); // 11 on d20
      const result = useDiceStore.getState().roll({
        sides: 20,
        advantage: true,
        disadvantage: true,
      });
      expect(result.natural).toBe(11);
      expect(result.discarded).toBeUndefined();
      expect(result.rolls).toHaveLength(1);
      vi.restoreAllMocks();
    });
  });

  it("clears history", () => {
    useDiceStore.getState().roll({ sides: 20 });
    useDiceStore.getState().roll({ sides: 20 });
    expect(useDiceStore.getState().rollHistory).toHaveLength(2);

    useDiceStore.getState().clearHistory();
    expect(useDiceStore.getState().rollHistory).toHaveLength(0);
    expect(useDiceStore.getState().lastRoll).toBeNull();
  });

  it("limits history to 50 entries", () => {
    for (let i = 0; i < 55; i++) {
      useDiceStore.getState().roll({ sides: 20 });
    }
    expect(useDiceStore.getState().rollHistory).toHaveLength(50);
  });

  it("includes label in roll result", () => {
    const result = useDiceStore.getState().roll({ sides: 20, label: "Attack" });
    expect(result.label).toBe("Attack");
  });
});
