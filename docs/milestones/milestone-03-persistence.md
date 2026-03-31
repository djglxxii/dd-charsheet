# Milestone 3: Persistence Layer (Dexie.js / IndexedDB)

**Goal**: A Dexie database that can CRUD characters and session states, with reactive queries.

**Depends on**: Milestone 2

---

## Tasks

- [ ] **3.1** Create the Dexie database class (`lib/db.ts`): `characters` table (indexed by `id, name, updatedAt`) and `sessions` table (indexed by `characterId`).
- [ ] **3.2** Create character repository (`lib/repositories/character-repository.ts`): `createCharacter`, `getCharacter`, `getAllCharacters`, `updateCharacter`, `deleteCharacter`.
- [ ] **3.3** Create session repository (`lib/repositories/session-repository.ts`): `getSession`, `saveSession`, `deleteSession`, `createDefaultSession` factory function.
- [ ] **3.4** Create ID generation utility (`lib/utils/id.ts`): use `crypto.randomUUID()`.
- [ ] **3.5** Create data validation schemas (`schemas/character-schema.ts`): validate ability scores (1-30), levels (1-20), HP values (non-negative). Export `validateCharacter`.
- [ ] **3.6** Ensure deleting a character also deletes its associated session.
- [ ] **3.7** Write integration tests (`tests/lib/`): `character-repository.test.ts` and `session-repository.test.ts` using fake-indexeddb.

---

## Acceptance Criteria

- [ ] A character can be created, retrieved, updated, and deleted from IndexedDB
- [ ] A session state can be created, saved, and retrieved by character ID
- [ ] Deleting a character also deletes its session
- [ ] Validation rejects characters with ability scores outside 1-30
- [ ] All repository tests pass
- [ ] No UI code exists in `lib/` -- pure data access
