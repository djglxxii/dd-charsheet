export enum Condition {
  Blinded = "blinded",
  Charmed = "charmed",
  Deafened = "deafened",
  Frightened = "frightened",
  Grappled = "grappled",
  Incapacitated = "incapacitated",
  Invisible = "invisible",
  Paralyzed = "paralyzed",
  Petrified = "petrified",
  Poisoned = "poisoned",
  Prone = "prone",
  Restrained = "restrained",
  Stunned = "stunned",
  Unconscious = "unconscious",
  Exhaustion = "exhaustion",
}

export interface ConditionDefinition {
  name: string;
  description: string;
  effects: string[];
}

export const CONDITION_DEFINITIONS: Record<Condition, ConditionDefinition> = {
  [Condition.Blinded]: {
    name: "Blinded",
    description: "A blinded creature can't see and automatically fails any ability check that requires sight.",
    effects: [
      "Automatically fails ability checks requiring sight",
      "Attack rolls against the creature have advantage",
      "The creature's attack rolls have disadvantage",
    ],
  },
  [Condition.Charmed]: {
    name: "Charmed",
    description: "A charmed creature can't attack the charmer or target them with harmful abilities or magical effects.",
    effects: [
      "Can't attack the charmer",
      "The charmer has advantage on social ability checks against the creature",
    ],
  },
  [Condition.Deafened]: {
    name: "Deafened",
    description: "A deafened creature can't hear and automatically fails any ability check that requires hearing.",
    effects: [
      "Automatically fails ability checks requiring hearing",
    ],
  },
  [Condition.Frightened]: {
    name: "Frightened",
    description: "A frightened creature has disadvantage on ability checks and attack rolls while the source of fear is in line of sight.",
    effects: [
      "Disadvantage on ability checks while source is visible",
      "Disadvantage on attack rolls while source is visible",
      "Can't willingly move closer to the source",
    ],
  },
  [Condition.Grappled]: {
    name: "Grappled",
    description: "A grappled creature's speed becomes 0.",
    effects: [
      "Speed becomes 0",
      "Can't benefit from any bonus to speed",
    ],
  },
  [Condition.Incapacitated]: {
    name: "Incapacitated",
    description: "An incapacitated creature can't take actions or reactions.",
    effects: [
      "Can't take actions",
      "Can't take reactions",
    ],
  },
  [Condition.Invisible]: {
    name: "Invisible",
    description: "An invisible creature is impossible to see without special senses.",
    effects: [
      "Considered heavily obscured for hiding",
      "Attack rolls against the creature have disadvantage",
      "The creature's attack rolls have advantage",
    ],
  },
  [Condition.Paralyzed]: {
    name: "Paralyzed",
    description: "A paralyzed creature is incapacitated and can't move or speak.",
    effects: [
      "Incapacitated (can't take actions or reactions)",
      "Can't move or speak",
      "Automatically fails Strength and Dexterity saving throws",
      "Attack rolls against the creature have advantage",
      "Melee attacks within 5 feet are automatic critical hits",
    ],
  },
  [Condition.Petrified]: {
    name: "Petrified",
    description: "A petrified creature is transformed into a solid inanimate substance.",
    effects: [
      "Weight increases by a factor of ten",
      "Incapacitated, can't move or speak",
      "Automatically fails Strength and Dexterity saving throws",
      "Resistance to all damage",
      "Immune to poison and disease",
    ],
  },
  [Condition.Poisoned]: {
    name: "Poisoned",
    description: "A poisoned creature has disadvantage on attack rolls and ability checks.",
    effects: [
      "Disadvantage on attack rolls",
      "Disadvantage on ability checks",
    ],
  },
  [Condition.Prone]: {
    name: "Prone",
    description: "A prone creature's only movement option is to crawl.",
    effects: [
      "Only movement option is to crawl",
      "Disadvantage on attack rolls",
      "Melee attacks within 5 feet have advantage against the creature",
      "Ranged attacks from more than 5 feet have disadvantage against the creature",
    ],
  },
  [Condition.Restrained]: {
    name: "Restrained",
    description: "A restrained creature's speed becomes 0.",
    effects: [
      "Speed becomes 0",
      "Attack rolls against the creature have advantage",
      "The creature's attack rolls have disadvantage",
      "Disadvantage on Dexterity saving throws",
    ],
  },
  [Condition.Stunned]: {
    name: "Stunned",
    description: "A stunned creature is incapacitated, can't move, and can speak only falteringly.",
    effects: [
      "Incapacitated (can't take actions or reactions)",
      "Can't move",
      "Can speak only falteringly",
      "Automatically fails Strength and Dexterity saving throws",
      "Attack rolls against the creature have advantage",
    ],
  },
  [Condition.Unconscious]: {
    name: "Unconscious",
    description: "An unconscious creature is incapacitated, can't move or speak, and is unaware of its surroundings.",
    effects: [
      "Incapacitated, can't move or speak",
      "Unaware of surroundings",
      "Drops whatever it's holding and falls prone",
      "Automatically fails Strength and Dexterity saving throws",
      "Attack rolls against the creature have advantage",
      "Melee attacks within 5 feet are automatic critical hits",
    ],
  },
  [Condition.Exhaustion]: {
    name: "Exhaustion",
    description: "Exhaustion is measured in levels (1-6). Effects are cumulative.",
    effects: [
      "Level 1-5: -2 penalty per level on d20 rolls",
      "Level 1-5: Speed reduced by 5 ft per level",
      "Level 6: Death",
    ],
  },
};

export const CONDITIONS = Object.values(Condition);
