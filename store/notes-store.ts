import { create } from "zustand";
import type { NoteEntry, NoteCategory } from "@/domain/models/note";
import { createNoteEntry } from "@/domain/models/note";
import {
  getNotesByCharacter,
  saveNote as repoSave,
  deleteNote as repoDelete,
} from "@/lib/repositories/notes-repository";

interface NotesState {
  notes: NoteEntry[];
  loading: boolean;
  activeCategory: NoteCategory | "all";
  searchQuery: string;
}

interface NotesActions {
  loadNotes: (characterId: string) => Promise<void>;
  addNote: (data: Omit<NoteEntry, "id" | "createdAt" | "updatedAt">) => Promise<NoteEntry>;
  updateNote: (id: string, updates: Partial<Omit<NoteEntry, "id" | "characterId" | "createdAt">>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  pinNote: (id: string) => Promise<void>;
  unpinNote: (id: string) => Promise<void>;
  setActiveCategory: (category: NoteCategory | "all") => void;
  setSearchQuery: (query: string) => void;
  getFilteredNotes: () => NoteEntry[];
}

export type NotesStore = NotesState & NotesActions;

export const useNotesStore = create<NotesStore>((set, get) => ({
  notes: [],
  loading: false,
  activeCategory: "all",
  searchQuery: "",

  loadNotes: async (characterId) => {
    set({ loading: true });
    const notes = await getNotesByCharacter(characterId);
    set({ notes, loading: false });
  },

  addNote: async (data) => {
    const note = createNoteEntry(data);
    await repoSave(note);
    set((state) => ({ notes: [note, ...state.notes] }));
    return note;
  },

  updateNote: async (id, updates) => {
    const { notes } = get();
    const existing = notes.find((n) => n.id === id);
    if (!existing) return;
    const updated: NoteEntry = { ...existing, ...updates, updatedAt: Date.now() };
    await repoSave(updated);
    set((state) => ({
      notes: state.notes.map((n) => (n.id === id ? updated : n)),
    }));
  },

  deleteNote: async (id) => {
    await repoDelete(id);
    set((state) => ({ notes: state.notes.filter((n) => n.id !== id) }));
  },

  pinNote: async (id) => {
    const { updateNote } = get();
    await updateNote(id, { isPinned: true });
  },

  unpinNote: async (id) => {
    const { updateNote } = get();
    await updateNote(id, { isPinned: false });
  },

  setActiveCategory: (category) => set({ activeCategory: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  getFilteredNotes: () => {
    const { notes, activeCategory, searchQuery } = get();
    let filtered = notes;

    if (activeCategory !== "all") {
      filtered = filtered.filter((n) => n.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Pinned first, then by updatedAt desc
    return [...filtered].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  },
}));
