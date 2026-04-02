import { DeathSaves } from "../models/session";

export type DeathSaveOutcome =
  | "success"
  | "failure"
  | "critical_failure"  // nat 1: 2 failures
  | "critical_success"  // nat 20: revive at 1 HP
  | "stabilized"        // 3 successes
  | "dead";             // 3 failures

export interface DeathSaveResult {
  deathSaves: DeathSaves;
  outcome: DeathSaveOutcome;
  /** If nat 20, character revives at 1 HP. */
  reviveHp: number | null;
}

/** Process a death saving throw roll. */
export function rollDeathSave(
  currentSaves: DeathSaves,
  roll: number
): DeathSaveResult {
  let successes = currentSaves.successes;
  let failures = currentSaves.failures;
  let outcome: DeathSaveOutcome;
  let reviveHp: number | null = null;

  if (roll === 1) {
    // Natural 1: two failures
    failures += 2;
    outcome = failures >= 3 ? "dead" : "critical_failure";
  } else if (roll === 20) {
    // Natural 20: revive at 1 HP, reset saves
    outcome = "critical_success";
    reviveHp = 1;
    successes = 0;
    failures = 0;
  } else if (roll >= 10) {
    successes += 1;
    outcome = successes >= 3 ? "stabilized" : "success";
  } else {
    failures += 1;
    outcome = failures >= 3 ? "dead" : "failure";
  }

  return {
    deathSaves: { successes: Math.min(successes, 3), failures: Math.min(failures, 3) },
    outcome,
    reviveHp,
  };
}

/** Reset death saves (e.g. after healing or stabilizing). */
export function resetDeathSaves(): DeathSaves {
  return { successes: 0, failures: 0 };
}
