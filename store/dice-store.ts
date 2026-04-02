import { create } from "zustand";

export interface DiceRollConfig {
  /** Number of sides on the die. */
  sides: number;
  /** Number of dice to roll. */
  count?: number;
  /** Flat modifier to add to the total. */
  modifier?: number;
  /** Roll with advantage or disadvantage. */
  advantage?: boolean;
  disadvantage?: boolean;
  /** Label for the roll (e.g. "Attack", "Athletics"). */
  label?: string;
}

export interface DiceRollResult {
  config: DiceRollConfig;
  /** Individual die results. */
  rolls: number[];
  /** For advantage/disadvantage: the discarded rolls. */
  discarded?: number[];
  /** The chosen roll(s) before modifier. */
  natural: number;
  /** Final total including modifier. */
  total: number;
  /** Label from config. */
  label?: string;
  timestamp: number;
}

/** Roll a single die with the given number of sides. */
function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

interface DiceState {
  lastRoll: DiceRollResult | null;
  rollHistory: DiceRollResult[];
}

interface DiceActions {
  roll: (config: DiceRollConfig) => DiceRollResult;
  clearHistory: () => void;
}

export type DiceStore = DiceState & DiceActions;

const MAX_HISTORY = 50;

export const useDiceStore = create<DiceStore>((set, get) => ({
  lastRoll: null,
  rollHistory: [],

  roll: (config) => {
    const { sides, count = 1, modifier = 0, advantage, disadvantage, label } = config;

    // Advantage + disadvantage cancel out
    const hasAdvantage = advantage && !disadvantage;
    const hasDisadvantage = disadvantage && !advantage;

    let rolls: number[];
    let discarded: number[] | undefined;
    let natural: number;

    if ((hasAdvantage || hasDisadvantage) && count === 1) {
      // Roll 2 dice, pick higher (advantage) or lower (disadvantage)
      const roll1 = rollDie(sides);
      const roll2 = rollDie(sides);
      if (hasAdvantage) {
        natural = Math.max(roll1, roll2);
        rolls = [natural];
        discarded = [Math.min(roll1, roll2)];
      } else {
        natural = Math.min(roll1, roll2);
        rolls = [natural];
        discarded = [Math.max(roll1, roll2)];
      }
    } else {
      rolls = Array.from({ length: count }, () => rollDie(sides));
      natural = rolls.reduce((sum, r) => sum + r, 0);
    }

    const total = natural + modifier;

    const result: DiceRollResult = {
      config,
      rolls,
      discarded,
      natural,
      total,
      label,
      timestamp: Date.now(),
    };

    set((state) => ({
      lastRoll: result,
      rollHistory: [result, ...state.rollHistory].slice(0, MAX_HISTORY),
    }));

    return result;
  },

  clearHistory: () => {
    set({ lastRoll: null, rollHistory: [] });
  },
}));
