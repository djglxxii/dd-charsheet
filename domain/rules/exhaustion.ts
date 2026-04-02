/** 5.5e exhaustion: levels 1-6. */

export interface ExhaustionEffects {
  /** Penalty applied to all d20 rolls (-2 per level). */
  d20Penalty: number;
  /** Speed reduction in feet (-5 per level). */
  speedPenalty: number;
  /** At level 6, the creature dies. */
  isLethal: boolean;
}

/** Get the mechanical effects of a given exhaustion level (0-6). */
export function getExhaustionEffects(level: number): ExhaustionEffects {
  const clamped = Math.max(0, Math.min(6, level));

  if (clamped === 0) {
    return { d20Penalty: 0, speedPenalty: 0, isLethal: false };
  }

  if (clamped >= 6) {
    return { d20Penalty: -10, speedPenalty: -25, isLethal: true };
  }

  return {
    d20Penalty: clamped * -2,
    speedPenalty: clamped * -5,
    isLethal: false,
  };
}

/** Increase exhaustion by 1 (max 6). */
export function addExhaustion(currentLevel: number): number {
  return Math.min(6, currentLevel + 1);
}

/** Decrease exhaustion by 1 (min 0). Typically happens on long rest. */
export function removeExhaustion(currentLevel: number): number {
  return Math.max(0, currentLevel - 1);
}
