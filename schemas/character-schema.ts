import { ABILITIES } from "@/domain/constants/abilities";
import type { Character } from "@/domain/models/character";

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export function validateCharacter(
  character: Character
): ValidationResult {
  const errors: ValidationError[] = [];

  // Ability scores: 1-30
  for (const ability of ABILITIES) {
    const score = character.abilityScores[ability];
    if (score < 1 || score > 30 || !Number.isInteger(score)) {
      errors.push({
        field: `abilityScores.${ability}`,
        message: `Ability score must be an integer between 1 and 30, got ${score}`,
      });
    }
  }

  // Class levels: 1-20
  for (let i = 0; i < character.classes.length; i++) {
    const cls = character.classes[i];
    if (cls.level < 1 || cls.level > 20 || !Number.isInteger(cls.level)) {
      errors.push({
        field: `classes[${i}].level`,
        message: `Class level must be an integer between 1 and 20, got ${cls.level}`,
      });
    }
  }

  // Total level: 1-20
  const totalLevel = character.classes.reduce((sum, c) => sum + c.level, 0);
  if (totalLevel < 1 || totalLevel > 20) {
    errors.push({
      field: "classes",
      message: `Total character level must be between 1 and 20, got ${totalLevel}`,
    });
  }

  // Name required
  if (!character.name.trim()) {
    errors.push({
      field: "name",
      message: "Character name is required",
    });
  }

  // At least one class
  if (character.classes.length === 0) {
    errors.push({
      field: "classes",
      message: "Character must have at least one class",
    });
  }

  // Speed non-negative
  if (character.speed < 0) {
    errors.push({
      field: "speed",
      message: `Speed must be non-negative, got ${character.speed}`,
    });
  }

  return { valid: errors.length === 0, errors };
}
