import type { Character } from "@/domain/models/character";
import { db } from "@/lib/db";
import { generateId } from "@/lib/utils/id";

export async function createCharacter(
  data: Omit<Character, "id" | "createdAt" | "updatedAt">
): Promise<Character> {
  const now = Date.now();
  const character: Character = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };
  await db.characters.add(character);
  return character;
}

export async function getCharacter(id: string): Promise<Character | undefined> {
  return db.characters.get(id);
}

export async function getAllCharacters(): Promise<Character[]> {
  return db.characters.orderBy("updatedAt").reverse().toArray();
}

export async function updateCharacter(
  id: string,
  updates: Partial<Omit<Character, "id" | "createdAt">>
): Promise<void> {
  await db.characters.update(id, { ...updates, updatedAt: Date.now() });
}

/** Deletes a character and its associated session. */
export async function deleteCharacter(id: string): Promise<void> {
  await db.transaction("rw", db.characters, db.sessions, async () => {
    await db.sessions.delete(id);
    await db.characters.delete(id);
  });
}
