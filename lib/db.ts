import Dexie, { type EntityTable } from "dexie";
import type { Character } from "@/domain/models/character";
import type { SessionState } from "@/domain/models/session";
import type { NoteEntry } from "@/domain/models/note";

export class AppDatabase extends Dexie {
  characters!: EntityTable<Character, "id">;
  sessions!: EntityTable<SessionState, "characterId">;
  notes!: EntityTable<NoteEntry, "id">;

  constructor() {
    super("dragonlance-sheet");

    this.version(1).stores({
      characters: "id, name, updatedAt",
      sessions: "characterId",
    });

    this.version(2).stores({
      characters: "id, name, updatedAt",
      sessions: "characterId",
      notes: "id, characterId, category, updatedAt, [characterId+category], [characterId+updatedAt]",
    });
  }
}

export const db = new AppDatabase();
