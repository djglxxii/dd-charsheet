import { Condition } from "../constants/conditions";

export interface DeathSaves {
  successes: number; // 0-3
  failures: number;  // 0-3
}

export interface ActionEconomy {
  actionUsed: boolean;
  bonusActionUsed: boolean;
  reactionUsed: boolean;
}

export interface SessionState {
  characterId: string;
  currentHp: number;
  tempHp: number;
  /** Used spell slots per level (index 0 = 1st level). */
  usedSpellSlots: number[];
  /** Used pact magic slots. */
  usedPactSlots: number;
  /** Used hit dice per die size, e.g. { 8: 2, 10: 1 }. */
  usedHitDice: Record<number, number>;
  /** Feature IDs to their current used count. */
  usedFeatures: Record<string, number>;
  /** Active conditions. */
  conditions: Condition[];
  /** Exhaustion level (0-6). */
  exhaustionLevel: number;
  /** ID of the spell being concentrated on, or null. */
  concentrationSpellId: string | null;
  deathSaves: DeathSaves;
  actionEconomy: ActionEconomy;
  inspiration: boolean;
  updatedAt: number;
}

export function createDefaultSessionState(characterId: string, maxHp: number): SessionState {
  return {
    characterId,
    currentHp: maxHp,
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
    updatedAt: Date.now(),
  };
}
