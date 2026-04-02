import { create } from "zustand";
import type { Character } from "@/domain/models/character";
import {
  createCharacter as repoCreate,
  getCharacter as repoGet,
  getAllCharacters as repoGetAll,
  updateCharacter as repoUpdate,
  deleteCharacter as repoDelete,
} from "@/lib/repositories/character-repository";

interface CharacterState {
  characters: Character[];
  activeCharacterId: string | null;
  loading: boolean;
  error: string | null;
}

interface CharacterActions {
  loadCharacters: () => Promise<void>;
  setActiveCharacter: (id: string | null) => void;
  createCharacter: (
    data: Omit<Character, "id" | "createdAt" | "updatedAt">
  ) => Promise<Character>;
  updateCharacter: (
    id: string,
    updates: Partial<Omit<Character, "id" | "createdAt">>
  ) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;
  getActiveCharacter: () => Character | undefined;
}

export type CharacterStore = CharacterState & CharacterActions;

export const useCharacterStore = create<CharacterStore>((set, get) => ({
  characters: [],
  activeCharacterId: null,
  loading: false,
  error: null,

  loadCharacters: async () => {
    set({ loading: true, error: null });
    try {
      const characters = await repoGetAll();
      set({ characters, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  setActiveCharacter: (id) => {
    set({ activeCharacterId: id });
  },

  createCharacter: async (data) => {
    const character = await repoCreate(data);
    set((state) => ({
      characters: [character, ...state.characters],
    }));
    return character;
  },

  updateCharacter: async (id, updates) => {
    await repoUpdate(id, updates);
    const updated = await repoGet(id);
    if (updated) {
      set((state) => ({
        characters: state.characters.map((c) =>
          c.id === id ? updated : c
        ),
      }));
    }
  },

  deleteCharacter: async (id) => {
    await repoDelete(id);
    set((state) => ({
      characters: state.characters.filter((c) => c.id !== id),
      activeCharacterId:
        state.activeCharacterId === id ? null : state.activeCharacterId,
    }));
  },

  getActiveCharacter: () => {
    const { characters, activeCharacterId } = get();
    return characters.find((c) => c.id === activeCharacterId);
  },
}));
