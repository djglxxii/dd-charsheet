import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import type { SessionState } from "@/domain/models/session";
import { createDefaultSessionState } from "@/domain/models/session";
import type { Condition } from "@/domain/constants/conditions";
import type { DeathSaveResult } from "@/domain/rules/death-saves";
import { applyDamage, applyHealing, setTempHp as domainSetTempHp } from "@/domain/rules/hp";
import { rollDeathSave as domainRollDeathSave, resetDeathSaves } from "@/domain/rules/death-saves";
import { addExhaustion, removeExhaustion } from "@/domain/rules/exhaustion";
import { saveSession as repoSave, getSession as repoGet } from "@/lib/repositories/session-repository";

interface SessionActions {
  session: SessionState | null;
  loading: boolean;

  loadSession: (characterId: string, maxHp: number) => Promise<void>;
  takeDamage: (damage: number, maxHp: number) => void;
  heal: (healing: number, maxHp: number) => void;
  setTempHp: (tempHp: number) => void;
  toggleCondition: (condition: Condition) => void;
  setExhaustion: (level: number) => void;
  addExhaustion: () => void;
  removeExhaustion: () => void;
  useSpellSlot: (level: number) => void;
  restoreSpellSlot: (level: number) => void;
  usePactSlot: () => void;
  restorePactSlot: () => void;
  useFeature: (featureId: string) => void;
  restoreFeature: (featureId: string) => void;
  rollDeathSave: (roll: number) => DeathSaveResult | null;
  setConcentration: (spellId: string | null) => void;
  useAction: (type: "action" | "bonusAction" | "reaction") => void;
  resetActionEconomy: () => void;
  toggleInspiration: () => void;
  shortRest: (hitDiceUsed: Record<number, number>, hpRegained: number, maxHp: number, featureIdsToRecharge?: string[]) => void;
  longRest: (maxHp: number, totalHitDice: Record<number, number>) => void;
  saveSession: () => Promise<void>;
}

export type SessionStore = SessionActions;

export const useSessionStore = create<SessionStore>()(
  subscribeWithSelector((set, get) => {
    // Auto-save: subscribe to session changes
    const autoSave = () => {
      const { session } = get();
      if (session) {
        repoSave(session);
      }
    };

    return {
      session: null,
      loading: false,

      loadSession: async (characterId, maxHp) => {
        set({ loading: true });
        let session = await repoGet(characterId);
        if (!session) {
          session = createDefaultSessionState(characterId, maxHp);
          await repoSave(session);
        }
        set({ session, loading: false });
      },

      takeDamage: (damage, maxHp) => {
        const { session } = get();
        if (!session) return;
        const result = applyDamage(session, maxHp, damage);
        const updated = { ...session, currentHp: result.currentHp, tempHp: result.tempHp, updatedAt: Date.now() };
        set({ session: updated });
        autoSave();
      },

      heal: (healing, maxHp) => {
        const { session } = get();
        if (!session) return;
        const result = applyHealing(session, maxHp, healing);
        const updated = {
          ...session,
          currentHp: result.currentHp,
          deathSaves: result.currentHp > 0 ? resetDeathSaves() : session.deathSaves,
          updatedAt: Date.now(),
        };
        set({ session: updated });
        autoSave();
      },

      setTempHp: (tempHp) => {
        const { session } = get();
        if (!session) return;
        const result = domainSetTempHp(session, tempHp);
        set({ session: { ...session, tempHp: result.tempHp, updatedAt: Date.now() } });
        autoSave();
      },

      toggleCondition: (condition) => {
        const { session } = get();
        if (!session) return;
        const hasCondition = session.conditions.includes(condition);
        const conditions = hasCondition
          ? session.conditions.filter((c) => c !== condition)
          : [...session.conditions, condition];
        set({ session: { ...session, conditions, updatedAt: Date.now() } });
        autoSave();
      },

      setExhaustion: (level) => {
        const { session } = get();
        if (!session) return;
        const clamped = Math.max(0, Math.min(6, level));
        set({ session: { ...session, exhaustionLevel: clamped, updatedAt: Date.now() } });
        autoSave();
      },

      addExhaustion: () => {
        const { session } = get();
        if (!session) return;
        set({ session: { ...session, exhaustionLevel: addExhaustion(session.exhaustionLevel), updatedAt: Date.now() } });
        autoSave();
      },

      removeExhaustion: () => {
        const { session } = get();
        if (!session) return;
        set({ session: { ...session, exhaustionLevel: removeExhaustion(session.exhaustionLevel), updatedAt: Date.now() } });
        autoSave();
      },

      useSpellSlot: (level) => {
        const { session } = get();
        if (!session) return;
        const idx = level - 1;
        if (idx < 0 || idx >= session.usedSpellSlots.length) return;
        const usedSpellSlots = [...session.usedSpellSlots];
        usedSpellSlots[idx] += 1;
        set({ session: { ...session, usedSpellSlots, updatedAt: Date.now() } });
        autoSave();
      },

      restoreSpellSlot: (level) => {
        const { session } = get();
        if (!session) return;
        const idx = level - 1;
        if (idx < 0 || idx >= session.usedSpellSlots.length) return;
        const usedSpellSlots = [...session.usedSpellSlots];
        usedSpellSlots[idx] = Math.max(0, usedSpellSlots[idx] - 1);
        set({ session: { ...session, usedSpellSlots, updatedAt: Date.now() } });
        autoSave();
      },

      usePactSlot: () => {
        const { session } = get();
        if (!session) return;
        set({ session: { ...session, usedPactSlots: session.usedPactSlots + 1, updatedAt: Date.now() } });
        autoSave();
      },

      restorePactSlot: () => {
        const { session } = get();
        if (!session) return;
        set({ session: { ...session, usedPactSlots: Math.max(0, session.usedPactSlots - 1), updatedAt: Date.now() } });
        autoSave();
      },

      useFeature: (featureId) => {
        const { session } = get();
        if (!session) return;
        const usedFeatures = { ...session.usedFeatures };
        usedFeatures[featureId] = (usedFeatures[featureId] ?? 0) + 1;
        set({ session: { ...session, usedFeatures, updatedAt: Date.now() } });
        autoSave();
      },

      restoreFeature: (featureId) => {
        const { session } = get();
        if (!session) return;
        const usedFeatures = { ...session.usedFeatures };
        usedFeatures[featureId] = Math.max(0, (usedFeatures[featureId] ?? 0) - 1);
        set({ session: { ...session, usedFeatures, updatedAt: Date.now() } });
        autoSave();
      },

      rollDeathSave: (roll) => {
        const { session } = get();
        if (!session) return null;
        const result = domainRollDeathSave(session.deathSaves, roll);
        const updated: SessionState = {
          ...session,
          deathSaves: result.deathSaves,
          updatedAt: Date.now(),
        };
        if (result.reviveHp !== null) {
          updated.currentHp = result.reviveHp;
        }
        set({ session: updated });
        autoSave();
        return result;
      },

      setConcentration: (spellId) => {
        const { session } = get();
        if (!session) return;
        set({ session: { ...session, concentrationSpellId: spellId, updatedAt: Date.now() } });
        autoSave();
      },

      useAction: (type) => {
        const { session } = get();
        if (!session) return;
        const actionEconomy = { ...session.actionEconomy };
        if (type === "action") actionEconomy.actionUsed = true;
        else if (type === "bonusAction") actionEconomy.bonusActionUsed = true;
        else if (type === "reaction") actionEconomy.reactionUsed = true;
        set({ session: { ...session, actionEconomy, updatedAt: Date.now() } });
        autoSave();
      },

      resetActionEconomy: () => {
        const { session } = get();
        if (!session) return;
        set({
          session: {
            ...session,
            actionEconomy: { actionUsed: false, bonusActionUsed: false, reactionUsed: false },
            updatedAt: Date.now(),
          },
        });
        autoSave();
      },

      toggleInspiration: () => {
        const { session } = get();
        if (!session) return;
        set({ session: { ...session, inspiration: !session.inspiration, updatedAt: Date.now() } });
        autoSave();
      },

      shortRest: (hitDiceUsed, hpRegained, maxHp, featureIdsToRecharge = []) => {
        const { session } = get();
        if (!session) return;

        // Accumulate used hit dice
        const usedHitDice = { ...session.usedHitDice };
        for (const [size, count] of Object.entries(hitDiceUsed)) {
          usedHitDice[Number(size)] = (usedHitDice[Number(size)] || 0) + count;
        }

        // Recharge short-rest features
        const usedFeatures = { ...session.usedFeatures };
        for (const id of featureIdsToRecharge) {
          delete usedFeatures[id];
        }

        const newHp = Math.min(maxHp, session.currentHp + hpRegained);

        set({
          session: {
            ...session,
            currentHp: newHp,
            usedHitDice,
            usedFeatures,
            actionEconomy: { actionUsed: false, bonusActionUsed: false, reactionUsed: false },
            updatedAt: Date.now(),
          },
        });
        autoSave();
      },

      longRest: (maxHp, totalHitDice) => {
        const { session } = get();
        if (!session) return;

        // Restore half of total hit dice (round down, minimum 1)
        const usedHitDice = { ...session.usedHitDice };
        for (const [size, total] of Object.entries(totalHitDice)) {
          const used = usedHitDice[Number(size)] || 0;
          const restore = Math.max(1, Math.floor(total / 2));
          usedHitDice[Number(size)] = Math.max(0, used - restore);
        }

        set({
          session: {
            ...session,
            currentHp: maxHp,
            tempHp: 0,
            usedSpellSlots: [0, 0, 0, 0, 0, 0, 0, 0, 0],
            usedPactSlots: 0,
            usedHitDice,
            usedFeatures: {},
            conditions: session.conditions, // Conditions persist (DM decides)
            exhaustionLevel: removeExhaustion(session.exhaustionLevel),
            concentrationSpellId: null,
            deathSaves: resetDeathSaves(),
            actionEconomy: { actionUsed: false, bonusActionUsed: false, reactionUsed: false },
            updatedAt: Date.now(),
          },
        });
        autoSave();
      },

      saveSession: async () => {
        const { session } = get();
        if (session) {
          await repoSave(session);
        }
      },
    };
  })
);
