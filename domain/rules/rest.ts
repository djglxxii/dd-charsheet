import type { Feature } from "@/domain/models/character";

/**
 * Returns IDs of features that recharge on a short rest.
 */
export function getShortRestRecharges(features: Feature[]): string[] {
  return features
    .filter((f) => f.rechargeOn === "shortRest" && (f.usesMax ?? 0) > 0)
    .map((f) => f.id);
}

/**
 * Returns IDs of features that recharge on a long rest (includes short+long and dawn).
 */
export function getLongRestRecharges(features: Feature[]): string[] {
  return features
    .filter(
      (f) =>
        (f.rechargeOn === "longRest" ||
          f.rechargeOn === "shortRest" ||
          f.rechargeOn === "dawn") &&
        (f.usesMax ?? 0) > 0
    )
    .map((f) => f.id);
}

/**
 * Calculate available hit dice for a rest given class definitions and used dice.
 * Returns a map of { dieSize: available }.
 */
export function getAvailableHitDice(
  classes: Array<{ hitDieSize: number; level: number }>,
  usedHitDice: Record<number, number>
): Record<number, number> {
  const total: Record<number, number> = {};
  for (const cls of classes) {
    total[cls.hitDieSize] = (total[cls.hitDieSize] ?? 0) + cls.level;
  }
  const available: Record<number, number> = {};
  for (const [size, count] of Object.entries(total)) {
    const used = usedHitDice[Number(size)] ?? 0;
    const avail = Math.max(0, count - used);
    if (avail > 0) available[Number(size)] = avail;
  }
  return available;
}

/**
 * Roll a set of hit dice and compute total healing.
 * Returns individual roll results and capped total.
 */
export function rollHitDice(
  dice: Record<number, number>,
  conMod: number,
  currentHp: number,
  maxHp: number
): { rolls: Array<{ size: number; natural: number; total: number }>; healing: number } {
  const rolls: Array<{ size: number; natural: number; total: number }> = [];
  let rawHealing = 0;

  for (const [sizeStr, count] of Object.entries(dice)) {
    const size = Number(sizeStr);
    for (let i = 0; i < count; i++) {
      const natural = Math.ceil(Math.random() * size);
      const total = Math.max(1, natural + conMod);
      rolls.push({ size, natural, total });
      rawHealing += total;
    }
  }

  const healing = Math.min(rawHealing, maxHp - currentHp);
  return { rolls, healing };
}
