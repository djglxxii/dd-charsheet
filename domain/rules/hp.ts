import { SessionState } from "../models/session";

export interface HpChange {
  currentHp: number;
  tempHp: number;
  tempHpAbsorbed: number;
  hpLost: number;
}

/** Apply damage, absorbing temp HP first. Returns new HP values. */
export function applyDamage(
  session: SessionState,
  maxHp: number,
  damage: number
): HpChange {
  const actualDamage = Math.max(0, damage);
  let remaining = actualDamage;
  let tempHpAbsorbed = 0;

  // Temp HP absorbs first
  let newTempHp = session.tempHp;
  if (newTempHp > 0) {
    tempHpAbsorbed = Math.min(newTempHp, remaining);
    newTempHp -= tempHpAbsorbed;
    remaining -= tempHpAbsorbed;
  }

  // Remaining damage reduces current HP (floor at 0)
  const newCurrentHp = Math.max(0, session.currentHp - remaining);
  const hpLost = session.currentHp - newCurrentHp;

  return {
    currentHp: newCurrentHp,
    tempHp: newTempHp,
    tempHpAbsorbed,
    hpLost,
  };
}

/** Apply healing. Cannot exceed max HP. Does not affect temp HP. */
export function applyHealing(
  session: SessionState,
  maxHp: number,
  healing: number
): { currentHp: number } {
  const actualHealing = Math.max(0, healing);
  const newHp = Math.min(maxHp, session.currentHp + actualHealing);
  return { currentHp: newHp };
}

/** Set temporary HP. Temp HP doesn't stack — use the higher value. */
export function setTempHp(
  session: SessionState,
  tempHp: number
): { tempHp: number } {
  return { tempHp: Math.max(session.tempHp, tempHp) };
}

/** Is the character at or below half their max HP? */
export function isBloodied(currentHp: number, maxHp: number): boolean {
  return currentHp > 0 && currentHp <= Math.floor(maxHp / 2);
}

/** Is the character at 0 HP (and thus dying)? */
export function isDying(currentHp: number): boolean {
  return currentHp <= 0;
}
