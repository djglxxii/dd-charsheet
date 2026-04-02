import { describe, it, expect } from "vitest";
import { rollDeathSave, resetDeathSaves } from "@/domain/rules/death-saves";

describe("rollDeathSave", () => {
  it("adds a success on roll >= 10", () => {
    const result = rollDeathSave({ successes: 0, failures: 0 }, 10);
    expect(result.deathSaves.successes).toBe(1);
    expect(result.outcome).toBe("success");
  });

  it("adds a failure on roll < 10", () => {
    const result = rollDeathSave({ successes: 0, failures: 0 }, 9);
    expect(result.deathSaves.failures).toBe(1);
    expect(result.outcome).toBe("failure");
  });

  it("nat 1 adds 2 failures", () => {
    const result = rollDeathSave({ successes: 0, failures: 0 }, 1);
    expect(result.deathSaves.failures).toBe(2);
    expect(result.outcome).toBe("critical_failure");
  });

  it("nat 1 with 2 failures causes death", () => {
    const result = rollDeathSave({ successes: 0, failures: 2 }, 1);
    expect(result.deathSaves.failures).toBe(3);
    expect(result.outcome).toBe("dead");
  });

  it("nat 20 revives at 1 HP and resets saves", () => {
    const result = rollDeathSave({ successes: 1, failures: 2 }, 20);
    expect(result.outcome).toBe("critical_success");
    expect(result.reviveHp).toBe(1);
    expect(result.deathSaves.successes).toBe(0);
    expect(result.deathSaves.failures).toBe(0);
  });

  it("3 successes stabilizes", () => {
    const result = rollDeathSave({ successes: 2, failures: 1 }, 15);
    expect(result.deathSaves.successes).toBe(3);
    expect(result.outcome).toBe("stabilized");
  });

  it("3 failures means death", () => {
    const result = rollDeathSave({ successes: 1, failures: 2 }, 5);
    expect(result.deathSaves.failures).toBe(3);
    expect(result.outcome).toBe("dead");
  });
});

describe("resetDeathSaves", () => {
  it("resets to zero", () => {
    const saves = resetDeathSaves();
    expect(saves.successes).toBe(0);
    expect(saves.failures).toBe(0);
  });
});
