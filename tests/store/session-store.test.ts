import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach } from "vitest";
import { useSessionStore } from "@/store/session-store";
import { Condition } from "@/domain/constants/conditions";
import { db } from "@/lib/db";

function resetStore() {
  useSessionStore.setState({
    session: null,
    loading: false,
  });
}

beforeEach(async () => {
  resetStore();
  await db.sessions.clear();
  await db.characters.clear();
});

describe("session-store", () => {
  describe("loadSession", () => {
    it("creates a default session if none exists", async () => {
      await useSessionStore.getState().loadSession("char-1", 40);
      const session = useSessionStore.getState().session;
      expect(session).not.toBeNull();
      expect(session!.characterId).toBe("char-1");
      expect(session!.currentHp).toBe(40);
    });

    it("loads an existing session from the database", async () => {
      // Create and save first
      await useSessionStore.getState().loadSession("char-1", 40);
      useSessionStore.getState().takeDamage(10, 40);

      // Reset store and reload
      resetStore();
      await useSessionStore.getState().loadSession("char-1", 40);
      expect(useSessionStore.getState().session!.currentHp).toBe(30);
    });
  });

  describe("damage and healing", () => {
    beforeEach(async () => {
      await useSessionStore.getState().loadSession("char-1", 40);
    });

    it("takes damage reducing current HP", () => {
      useSessionStore.getState().takeDamage(15, 40);
      expect(useSessionStore.getState().session!.currentHp).toBe(25);
    });

    it("absorbs damage with temp HP first", () => {
      useSessionStore.getState().setTempHp(10);
      useSessionStore.getState().takeDamage(15, 40);
      const session = useSessionStore.getState().session!;
      expect(session.tempHp).toBe(0);
      expect(session.currentHp).toBe(35);
    });

    it("heals up to max HP", () => {
      useSessionStore.getState().takeDamage(20, 40);
      useSessionStore.getState().heal(100, 40);
      expect(useSessionStore.getState().session!.currentHp).toBe(40);
    });

    it("healing resets death saves when HP goes above 0", () => {
      useSessionStore.getState().takeDamage(40, 40);
      useSessionStore.getState().rollDeathSave(5); // failure
      expect(useSessionStore.getState().session!.deathSaves.failures).toBe(1);
      useSessionStore.getState().heal(5, 40);
      expect(useSessionStore.getState().session!.deathSaves).toEqual({
        successes: 0,
        failures: 0,
      });
    });

    it("temp HP uses higher value, doesn't stack", () => {
      useSessionStore.getState().setTempHp(10);
      useSessionStore.getState().setTempHp(5);
      expect(useSessionStore.getState().session!.tempHp).toBe(10);
      useSessionStore.getState().setTempHp(15);
      expect(useSessionStore.getState().session!.tempHp).toBe(15);
    });
  });

  describe("death saves", () => {
    beforeEach(async () => {
      await useSessionStore.getState().loadSession("char-1", 40);
      useSessionStore.getState().takeDamage(40, 40);
    });

    it("tracks successful death saves", () => {
      useSessionStore.getState().rollDeathSave(15);
      expect(useSessionStore.getState().session!.deathSaves.successes).toBe(1);
    });

    it("tracks failed death saves", () => {
      useSessionStore.getState().rollDeathSave(5);
      expect(useSessionStore.getState().session!.deathSaves.failures).toBe(1);
    });

    it("nat 1 counts as two failures", () => {
      const result = useSessionStore.getState().rollDeathSave(1);
      expect(result!.outcome).toBe("critical_failure");
      expect(useSessionStore.getState().session!.deathSaves.failures).toBe(2);
    });

    it("nat 20 revives at 1 HP and resets saves", () => {
      const result = useSessionStore.getState().rollDeathSave(20);
      expect(result!.outcome).toBe("critical_success");
      expect(useSessionStore.getState().session!.currentHp).toBe(1);
      expect(useSessionStore.getState().session!.deathSaves).toEqual({
        successes: 0,
        failures: 0,
      });
    });
  });

  describe("conditions", () => {
    beforeEach(async () => {
      await useSessionStore.getState().loadSession("char-1", 40);
    });

    it("toggles conditions on and off", () => {
      useSessionStore.getState().toggleCondition(Condition.Poisoned);
      expect(useSessionStore.getState().session!.conditions).toContain(Condition.Poisoned);

      useSessionStore.getState().toggleCondition(Condition.Poisoned);
      expect(useSessionStore.getState().session!.conditions).not.toContain(Condition.Poisoned);
    });
  });

  describe("spell slots", () => {
    beforeEach(async () => {
      await useSessionStore.getState().loadSession("char-1", 40);
    });

    it("uses and restores spell slots", () => {
      useSessionStore.getState().useSpellSlot(1);
      useSessionStore.getState().useSpellSlot(1);
      expect(useSessionStore.getState().session!.usedSpellSlots[0]).toBe(2);

      useSessionStore.getState().restoreSpellSlot(1);
      expect(useSessionStore.getState().session!.usedSpellSlots[0]).toBe(1);
    });

    it("won't go below 0 used slots on restore", () => {
      useSessionStore.getState().restoreSpellSlot(1);
      expect(useSessionStore.getState().session!.usedSpellSlots[0]).toBe(0);
    });
  });

  describe("rests", () => {
    beforeEach(async () => {
      await useSessionStore.getState().loadSession("char-1", 40);
    });

    it("short rest heals and tracks used hit dice", () => {
      useSessionStore.getState().takeDamage(20, 40);
      useSessionStore.getState().shortRest({ 10: 2 }, 12, 40);

      const session = useSessionStore.getState().session!;
      expect(session.currentHp).toBe(32);
      expect(session.usedHitDice[10]).toBe(2);
      expect(session.actionEconomy.actionUsed).toBe(false);
    });

    it("long rest restores HP, spell slots, reduces exhaustion, restores half hit dice", () => {
      useSessionStore.getState().takeDamage(30, 40);
      useSessionStore.getState().useSpellSlot(1);
      useSessionStore.getState().useSpellSlot(2);
      useSessionStore.getState().addExhaustion();
      // Simulate used hit dice
      useSessionStore.getState().shortRest({ 10: 4 }, 0, 40);

      useSessionStore.getState().longRest(40, { 10: 5 });

      const session = useSessionStore.getState().session!;
      expect(session.currentHp).toBe(40);
      expect(session.usedSpellSlots).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0]);
      expect(session.exhaustionLevel).toBe(0);
      // Had 4 used, restore max(1, floor(5/2)) = 2, so 4 - 2 = 2 remaining used
      expect(session.usedHitDice[10]).toBe(2);
      expect(session.deathSaves).toEqual({ successes: 0, failures: 0 });
    });
  });

  describe("action economy", () => {
    beforeEach(async () => {
      await useSessionStore.getState().loadSession("char-1", 40);
    });

    it("tracks and resets action economy", () => {
      useSessionStore.getState().useAction("action");
      useSessionStore.getState().useAction("bonusAction");
      const session = useSessionStore.getState().session!;
      expect(session.actionEconomy.actionUsed).toBe(true);
      expect(session.actionEconomy.bonusActionUsed).toBe(true);
      expect(session.actionEconomy.reactionUsed).toBe(false);

      useSessionStore.getState().resetActionEconomy();
      const reset = useSessionStore.getState().session!;
      expect(reset.actionEconomy.actionUsed).toBe(false);
    });
  });

  describe("inspiration", () => {
    it("toggles inspiration", async () => {
      await useSessionStore.getState().loadSession("char-1", 40);
      useSessionStore.getState().toggleInspiration();
      expect(useSessionStore.getState().session!.inspiration).toBe(true);
      useSessionStore.getState().toggleInspiration();
      expect(useSessionStore.getState().session!.inspiration).toBe(false);
    });
  });
});
