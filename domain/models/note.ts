export type NoteCategory =
  | "npc"
  | "quest"
  | "location"
  | "reminder"
  | "general";

export interface NoteEntry {
  id: string;
  characterId: string;
  category: NoteCategory;
  title: string;
  content: string;
  tags: string[];
  isPinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export function createNoteEntry(
  data: Omit<NoteEntry, "id" | "createdAt" | "updatedAt">
): NoteEntry {
  return {
    ...data,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export const NOTE_CATEGORIES: { value: NoteCategory; label: string }[] = [
  { value: "general", label: "General" },
  { value: "npc", label: "NPCs" },
  { value: "quest", label: "Quests" },
  { value: "location", label: "Locations" },
  { value: "reminder", label: "Reminders" },
];
