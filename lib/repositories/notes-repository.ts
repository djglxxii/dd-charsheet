import type { NoteEntry, NoteCategory } from "@/domain/models/note";
import { db } from "@/lib/db";

export async function getNotesByCharacter(
  characterId: string
): Promise<NoteEntry[]> {
  return db.notes
    .where("characterId")
    .equals(characterId)
    .sortBy("updatedAt")
    .then((notes) => notes.reverse());
}

export async function getNotesByCategory(
  characterId: string,
  category: NoteCategory
): Promise<NoteEntry[]> {
  return db.notes
    .where("[characterId+category]")
    .equals([characterId, category])
    .sortBy("updatedAt")
    .then((notes) => notes.reverse());
}

export async function saveNote(note: NoteEntry): Promise<void> {
  await db.notes.put({ ...note, updatedAt: Date.now() });
}

export async function deleteNote(id: string): Promise<void> {
  await db.notes.delete(id);
}
