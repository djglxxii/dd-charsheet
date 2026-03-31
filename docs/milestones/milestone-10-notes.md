# Milestone 10: Notes System

**Goal**: A notes system for campaign tracking with categorized entries for NPCs, quests, locations, reminders, and freeform notes.

**Depends on**: Milestone 6
**Parallel with**: Milestones 7, 8, 9

---

## Tasks

- [ ] **10.1** Create notes page (`app/characters/[id]/notes/page.tsx`): accessible via bottom nav "Notes" tab, tabbed categories (All, NPCs, Quests, Locations, Reminders, General).
- [ ] **10.2** Create note data model (`domain/models/note.ts`): `NoteEntry` with id, category (npc/quest/location/reminder/general), title, content, tags, isPinned, createdAt, updatedAt.
- [ ] **10.3** Build note list (`components/notes/note-list.tsx`): sorted by pinned first then most recent, search/filter by title or tag, tap to expand, delete option.
- [ ] **10.4** Build note editor (`components/notes/note-editor.tsx`): title, category selector, content area, tag input, pin toggle, auto-save on blur/debounce.
- [ ] **10.5** Build quick-add note button: floating action button on notes page.
- [ ] **10.6** Update Dexie schema (`lib/db.ts`): add `notes` table indexed by `characterId, category, updatedAt`.
- [ ] **10.7** Create notes store (`store/notes-store.ts`): CRUD, filter by category, search by title/content, pin/unpin.

---

## Acceptance Criteria

- [ ] Notes can be created, edited, and deleted
- [ ] Notes persist in IndexedDB and survive page refresh
- [ ] Notes filterable by category
- [ ] Search filters notes by title
- [ ] Pinned notes appear at top
- [ ] Notes auto-save changes
- [ ] Quick-add button accessible from notes page
