"use client";

import type { NoteEntry } from "@/domain/models/note";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Pin, ChevronRight } from "lucide-react";

const CATEGORY_COLORS: Record<string, string> = {
  npc: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  quest: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  location: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  reminder: "bg-red-500/15 text-red-400 border-red-500/30",
  general: "bg-muted text-muted-foreground border-border",
};

const CATEGORY_LABELS: Record<string, string> = {
  npc: "NPC",
  quest: "Quest",
  location: "Location",
  reminder: "Reminder",
  general: "General",
};

interface NoteListProps {
  notes: NoteEntry[];
  onSelectNote: (note: NoteEntry) => void;
}

export function NoteList({ notes, onSelectNote }: NoteListProps) {
  if (notes.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground text-sm">
        No notes yet. Tap + to add one.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {notes.map((note) => (
        <button
          key={note.id}
          onClick={() => onSelectNote(note)}
          className="w-full text-left"
        >
          <Card
            className={cn(
              "p-3 flex items-start gap-3 transition-colors active:bg-muted/50",
              note.isPinned && "border-primary/30"
            )}
          >
            {note.isPinned && (
              <Pin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={cn(
                    "text-[10px] font-semibold px-1.5 py-0.5 rounded border",
                    CATEGORY_COLORS[note.category]
                  )}
                >
                  {CATEGORY_LABELS[note.category]}
                </span>
                {note.tags.length > 0 && (
                  <span className="text-[10px] text-muted-foreground truncate">
                    {note.tags.slice(0, 2).join(", ")}
                    {note.tags.length > 2 && ` +${note.tags.length - 2}`}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium leading-snug truncate">
                {note.title || "Untitled"}
              </p>
              {note.content && (
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                  {note.content}
                </p>
              )}
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
          </Card>
        </button>
      ))}
    </div>
  );
}
