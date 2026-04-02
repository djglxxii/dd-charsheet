import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import {
  createCharacter,
  getCharacter,
  getAllCharacters,
  updateCharacter,
  deleteCharacter,
} from "@/lib/repositories/character-repository";
import { getSession, saveSession } from "@/lib/repositories/session-repository";
import { createDefaultSessionState } from "@/domain/models/session";
import { buildTestCharacter } from "./test-helpers";

beforeEach(async () => {
  await db.characters.clear();
  await db.sessions.clear();
});

describe("character-repository", () => {
  it("creates a character with generated id and timestamps", async () => {
    const data = buildTestCharacter();
    const character = await createCharacter(data);

    expect(character.id).toBeDefined();
    expect(character.name).toBe("Test Character");
    expect(character.createdAt).toBeGreaterThan(0);
    expect(character.updatedAt).toBe(character.createdAt);
  });

  it("retrieves a character by id", async () => {
    const created = await createCharacter(buildTestCharacter());
    const fetched = await getCharacter(created.id);

    expect(fetched).toBeDefined();
    expect(fetched!.id).toBe(created.id);
    expect(fetched!.name).toBe("Test Character");
  });

  it("returns undefined for non-existent character", async () => {
    const result = await getCharacter("nonexistent-id");
    expect(result).toBeUndefined();
  });

  it("gets all characters ordered by updatedAt descending", async () => {
    const first = await createCharacter(
      buildTestCharacter({ name: "First" })
    );
    // Ensure different timestamps
    await new Promise((r) => setTimeout(r, 10));
    const second = await createCharacter(
      buildTestCharacter({ name: "Second" })
    );

    const all = await getAllCharacters();
    expect(all).toHaveLength(2);
    expect(all[0].name).toBe("Second");
    expect(all[1].name).toBe("First");
  });

  it("updates a character", async () => {
    const created = await createCharacter(buildTestCharacter());
    await new Promise((r) => setTimeout(r, 10));
    await updateCharacter(created.id, { name: "Updated Name" });

    const fetched = await getCharacter(created.id);
    expect(fetched!.name).toBe("Updated Name");
    expect(fetched!.updatedAt).toBeGreaterThan(created.updatedAt);
  });

  it("deletes a character", async () => {
    const created = await createCharacter(buildTestCharacter());
    await deleteCharacter(created.id);

    const fetched = await getCharacter(created.id);
    expect(fetched).toBeUndefined();
  });

  it("deleting a character also deletes its session", async () => {
    const created = await createCharacter(buildTestCharacter());
    const session = createDefaultSessionState(created.id, 40);
    await saveSession(session);

    // Verify session exists
    const sessionBefore = await getSession(created.id);
    expect(sessionBefore).toBeDefined();

    await deleteCharacter(created.id);

    const sessionAfter = await getSession(created.id);
    expect(sessionAfter).toBeUndefined();
  });
});
