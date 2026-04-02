"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useCharacterStore } from "@/store/character-store";
import { useNotesStore } from "@/store/notes-store";
import { NOTE_CATEGORIES } from "@/domain/models/note";
import type { NoteEntry, NoteCategory } from "@/domain/models/note";
import { PageHeader } from "@/components/page-header";
import { NavBar } from "@/components/nav-bar";
import { NoteList } from "@/components/notes/note-list";
import { NoteEditor } from "@/components/notes/note-editor";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Plus, Search } from "lucide-react";

export default function NotesPage() {
  const params = useParams();
  const characterId = params.id as string;

  const { characters, loadCharacters } = useCharacterStore();
  const {
    loadNotes,
    addNote,
    setActiveCategory,
    setSearchQuery,
    getFilteredNotes,
    activeCategory,
    searchQuery,
  } = useNotesStore();

  const [selectedNote, setSelectedNote] = useState<NoteEntry | null>(null);

  const character = characters.find((c) => c.id === characterId);

  useEffect(() => {
    if (characters.length === 0) {
      loadCharacters();
    }
  }, [characters.length, loadCharacters]);

  useEffect(() => {
    if (characterId) {
      loadNotes(characterId);
    }
  }, [characterId, loadNotes]);

  const handleAddNote = async () => {
    const note = await addNote({
      characterId,
      category: activeCategory === "all" ? "general" : activeCategory,
      title: "",
      content: "",
      tags: [],
      isPinned: false,
    });
    setSelectedNote(note);
  };

  const filteredNotes = getFilteredNotes();

  if (selectedNote) {
    return (
      <NoteEditor
        note={selectedNote}
        onClose={() => setSelectedNote(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <PageHeader
        title="Notes"
        subtitle={character?.name}
        showBack
      />

      <div className="px-4 py-4 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes..."
            className="pl-8"
          />
        </div>

        {/* Category filter */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setActiveCategory("all")}
            className={cn(
              "shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors",
              activeCategory === "all"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-muted text-muted-foreground border-border"
            )}
          >
            All
          </button>
          {NOTE_CATEGORIES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setActiveCategory(value as NoteCategory)}
              className={cn(
                "shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors",
                activeCategory === value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted text-muted-foreground border-border"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Note list */}
        <NoteList notes={filteredNotes} onSelectNote={setSelectedNote} />
      </div>

      {/* FAB */}
      <button
        onClick={handleAddNote}
        className={cn(
          "fixed bottom-20 right-4 z-40",
          "h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg",
          "flex items-center justify-center",
          "active:scale-95 transition-transform"
        )}
        aria-label="Add note"
      >
        <Plus className="h-6 w-6" />
      </button>

      <NavBar characterId={characterId} />
    </div>
  );
}
