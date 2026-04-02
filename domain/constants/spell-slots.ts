/** Spell slot tables indexed by caster level (index 0 = level 1). Each entry is slots per spell level [1st, 2nd, ..., 9th]. */

export const FULL_CASTER_SLOTS: readonly (readonly number[])[] = [
  [2, 0, 0, 0, 0, 0, 0, 0, 0], // 1
  [3, 0, 0, 0, 0, 0, 0, 0, 0], // 2
  [4, 2, 0, 0, 0, 0, 0, 0, 0], // 3
  [4, 3, 0, 0, 0, 0, 0, 0, 0], // 4
  [4, 3, 2, 0, 0, 0, 0, 0, 0], // 5
  [4, 3, 3, 0, 0, 0, 0, 0, 0], // 6
  [4, 3, 3, 1, 0, 0, 0, 0, 0], // 7
  [4, 3, 3, 2, 0, 0, 0, 0, 0], // 8
  [4, 3, 3, 3, 1, 0, 0, 0, 0], // 9
  [4, 3, 3, 3, 2, 0, 0, 0, 0], // 10
  [4, 3, 3, 3, 2, 1, 0, 0, 0], // 11
  [4, 3, 3, 3, 2, 1, 0, 0, 0], // 12
  [4, 3, 3, 3, 2, 1, 1, 0, 0], // 13
  [4, 3, 3, 3, 2, 1, 1, 0, 0], // 14
  [4, 3, 3, 3, 2, 1, 1, 1, 0], // 15
  [4, 3, 3, 3, 2, 1, 1, 1, 0], // 16
  [4, 3, 3, 3, 2, 1, 1, 1, 1], // 17
  [4, 3, 3, 3, 3, 1, 1, 1, 1], // 18
  [4, 3, 3, 3, 3, 2, 1, 1, 1], // 19
  [4, 3, 3, 3, 3, 2, 2, 1, 1], // 20
];

export enum CasterType {
  Full = "full",
  Half = "half",
  Third = "third",
  Pact = "pact",
  None = "none",
}

/** Maps class names to their caster type. */
export const CLASS_CASTER_TYPE: Record<string, CasterType> = {
  bard: CasterType.Full,
  cleric: CasterType.Full,
  druid: CasterType.Full,
  sorcerer: CasterType.Full,
  wizard: CasterType.Full,
  paladin: CasterType.Half,
  ranger: CasterType.Half,
  artificer: CasterType.Half,
  "eldritch knight": CasterType.Third,
  "arcane trickster": CasterType.Third,
  warlock: CasterType.Pact,
};

export interface CharacterClass {
  name: string;
  subclass?: string;
  level: number;
}

/** Pact Magic slots by warlock level. [slotCount, slotLevel] */
export const PACT_MAGIC_TABLE: readonly (readonly [number, number])[] = [
  [1, 1], // 1
  [2, 1], // 2
  [2, 2], // 3
  [2, 2], // 4
  [2, 3], // 5
  [2, 3], // 6
  [2, 4], // 7
  [2, 4], // 8
  [2, 5], // 9
  [2, 5], // 10
  [3, 5], // 11
  [3, 5], // 12
  [3, 5], // 13
  [3, 5], // 14
  [3, 5], // 15
  [3, 5], // 16
  [4, 5], // 17
  [4, 5], // 18
  [4, 5], // 19
  [4, 5], // 20
];

export interface SpellSlots {
  /** Slots per spell level (index 0 = 1st level). Length 9. */
  slots: number[];
  /** Pact magic slots, if any. */
  pactSlots?: { count: number; level: number };
}

/** Calculate effective caster level for multiclass spell slot calculation. */
function getMulticlassCasterLevel(classes: CharacterClass[]): number {
  let casterLevel = 0;
  for (const cls of classes) {
    const casterType = CLASS_CASTER_TYPE[cls.name.toLowerCase()]
      ?? CLASS_CASTER_TYPE[cls.subclass?.toLowerCase() ?? ""]
      ?? CasterType.None;

    switch (casterType) {
      case CasterType.Full:
        casterLevel += cls.level;
        break;
      case CasterType.Half:
        casterLevel += Math.floor(cls.level / 2);
        break;
      case CasterType.Third:
        casterLevel += Math.floor(cls.level / 3);
        break;
      // Pact and None don't contribute to multiclass caster level
    }
  }
  return casterLevel;
}

/** Get spell slots for a character based on their class(es). */
export function getSpellSlots(classes: CharacterClass[]): SpellSlots {
  const result: SpellSlots = { slots: [0, 0, 0, 0, 0, 0, 0, 0, 0] };

  // Check for warlock (Pact Magic is separate)
  const warlockClass = classes.find(
    (c) => c.name.toLowerCase() === "warlock"
  );
  if (warlockClass) {
    const [count, level] = PACT_MAGIC_TABLE[Math.min(warlockClass.level, 20) - 1];
    result.pactSlots = { count, level };
  }

  // Non-warlock classes for regular spell slots
  const nonWarlockClasses = classes.filter(
    (c) => c.name.toLowerCase() !== "warlock"
  );

  if (nonWarlockClasses.length === 0) {
    return result;
  }

  // Single class: use class-specific table
  if (nonWarlockClasses.length === 1) {
    const cls = nonWarlockClasses[0];
    const casterType = CLASS_CASTER_TYPE[cls.name.toLowerCase()]
      ?? CLASS_CASTER_TYPE[cls.subclass?.toLowerCase() ?? ""]
      ?? CasterType.None;

    let effectiveLevel: number;
    switch (casterType) {
      case CasterType.Full:
        effectiveLevel = cls.level;
        break;
      case CasterType.Half:
        effectiveLevel = Math.floor(cls.level / 2);
        break;
      case CasterType.Third:
        effectiveLevel = Math.floor(cls.level / 3);
        break;
      default:
        return result;
    }

    if (effectiveLevel > 0) {
      const clamped = Math.min(effectiveLevel, 20);
      result.slots = [...FULL_CASTER_SLOTS[clamped - 1]];
    }
    return result;
  }

  // Multiclass: use combined caster level
  const casterLevel = getMulticlassCasterLevel(nonWarlockClasses);
  if (casterLevel > 0) {
    const clamped = Math.min(casterLevel, 20);
    result.slots = [...FULL_CASTER_SLOTS[clamped - 1]];
  }

  return result;
}
