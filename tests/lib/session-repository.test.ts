import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import {
  getSession,
  saveSession,
  deleteSession,
  createDefaultSession,
} from "@/lib/repositories/session-repository";
import { Condition } from "@/domain/constants/conditions";

beforeEach(async () => {
  await db.sessions.clear();
});

describe("session-repository", () => {
  it("creates a default session with full HP", () => {
    const session = createDefaultSession("char-1", 45);

    expect(session.characterId).toBe("char-1");
    expect(session.currentHp).toBe(45);
    expect(session.tempHp).toBe(0);
    expect(session.exhaustionLevel).toBe(0);
    expect(session.deathSaves).toEqual({ successes: 0, failures: 0 });
    expect(session.inspiration).toBe(false);
  });

  it("saves and retrieves a session", async () => {
    const session = createDefaultSession("char-1", 30);
    await saveSession(session);

    const fetched = await getSession("char-1");
    expect(fetched).toBeDefined();
    expect(fetched!.characterId).toBe("char-1");
    expect(fetched!.currentHp).toBe(30);
  });

  it("returns undefined for non-existent session", async () => {
    const result = await getSession("nonexistent");
    expect(result).toBeUndefined();
  });

  it("updates a session via saveSession (upsert)", async () => {
    const session = createDefaultSession("char-1", 50);
    await saveSession(session);

    session.currentHp = 25;
    session.conditions = [Condition.Poisoned];
    await saveSession(session);

    const fetched = await getSession("char-1");
    expect(fetched!.currentHp).toBe(25);
    expect(fetched!.conditions).toContain(Condition.Poisoned);
  });

  it("deletes a session", async () => {
    const session = createDefaultSession("char-1", 40);
    await saveSession(session);
    await deleteSession("char-1");

    const fetched = await getSession("char-1");
    expect(fetched).toBeUndefined();
  });
});
