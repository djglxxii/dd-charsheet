import { Ability } from "../constants/abilities";
import { Skill } from "../constants/skills";

export interface AbilityScores {
  [Ability.Strength]: number;
  [Ability.Dexterity]: number;
  [Ability.Constitution]: number;
  [Ability.Intelligence]: number;
  [Ability.Wisdom]: number;
  [Ability.Charisma]: number;
}

export interface CharacterClass {
  name: string;
  subclass?: string;
  level: number;
  hitDieSize: number; // e.g. 8 for d8, 10 for d10
}

export type ProficiencyLevel = "none" | "proficient" | "expertise";

export interface SkillProficiency {
  skill: Skill;
  level: ProficiencyLevel;
}

export interface SavingThrowProficiency {
  ability: Ability;
  proficient: boolean;
}

export interface Spell {
  id: string;
  name: string;
  level: number; // 0 for cantrips
  school: string;
  castingTime: string;
  range: string;
  components: string;
  duration: string;
  description: string;
  ritual: boolean;
  concentration: boolean;
  prepared: boolean;
  favorite: boolean;
  source: string;
  isCustom?: boolean;
}

export interface Feature {
  id: string;
  name: string;
  source: string; // e.g. "Fighter 2", "Feat", "Background"
  description: string;
  usesMax?: number;
  rechargeOn?: "shortRest" | "longRest" | "dawn";
  favorite: boolean;
  isCustom?: boolean;
}

export interface Equipment {
  id: string;
  name: string;
  description: string;
  weight: number;
  quantity: number;
  equipped: boolean;
  attuned: boolean;
  requiresAttunement: boolean;
  charges?: { current: number; max: number };
  category: "weapon" | "armor" | "shield" | "gear" | "consumable" | "treasure" | "other";
  properties?: string[];
  /** For weapons: damage dice expression, e.g. "1d8+STR" */
  damage?: string;
  /** For weapons: damage type */
  damageType?: string;
  /** For armor: base AC */
  armorClass?: number;
  /** Weapon mastery property (5.5e), e.g. "Cleave", "Push", "Vex" */
  masteryProperty?: string;
  isCustom?: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: "npc" | "quest" | "location" | "reminder" | "freeform";
  createdAt: number;
  updatedAt: number;
}

/** Manual overrides for derived values. When set, the override takes precedence. */
export interface CharacterOverrides {
  ac?: number;
  initiative?: number;
  maxHp?: number;
  speed?: number;
  spellSaveDc?: number;
  spellAttackBonus?: number;
  passivePerception?: number;
  proficiencyBonus?: number;
  /** Override individual ability modifiers */
  abilityModifiers?: Partial<Record<Ability, number>>;
  /** Override individual skill bonuses */
  skillBonuses?: Partial<Record<Skill, number>>;
  /** Override individual save bonuses */
  saveBonuses?: Partial<Record<Ability, number>>;
}

export interface Character {
  id: string;
  name: string;
  species: string;
  background: string;
  alignment: string;
  classes: CharacterClass[];
  abilityScores: AbilityScores;
  skillProficiencies: SkillProficiency[];
  savingThrowProficiencies: SavingThrowProficiency[];
  spells: Spell[];
  features: Feature[];
  equipment: Equipment[];
  notes: Note[];
  portraitUrl?: string;
  overrides: CharacterOverrides;
  /** Base speed in feet. */
  speed: number;
  /** Base AC formula: "natural", "armor", "unarmored" etc. */
  armorClassFormula: string;
  /** Senses, e.g. "Darkvision 60 ft." */
  senses: string[];
  /** Languages known. */
  languages: string[];
  /** Currency in copper, silver, electrum, gold, platinum. */
  currency: { cp: number; sp: number; ep: number; gp: number; pp: number };
  createdAt: number;
  updatedAt: number;
}
