"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { NoteEntry, NoteCategory } from "@/domain/models/note";
import { NOTE_CATEGORIES } from "@/domain/models/note";
import { useNotesStore } from "@/store/notes-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { X, Pin, PinOff, Trash2 } from "lucide-react";

interface NoteEditorProps {
  note: NoteEntry;
  onClose: () => void;
}

export function NoteEditor({ note, onClose }: NoteEditorProps) {
  const { updateNote, deleteNote } = useNotesStore();

  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [category, setCategory] = useState<NoteCategory>(note.category);
  const [tagInput, setTagInput] = useState(note.tags.join(", "));
  const [isPinned, setIsPinned] = useState(note.isPinned);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleSave = useCallback(
    (updates: Partial<Omit<NoteEntry, "id" | "characterId" | "createdAt">>) => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        updateNote(note.id, updates);
      }, 600);
    },
    [note.id, updateNote]
  );

  // Flush on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        updateNote(note.id, {
          title,
          content,
          category,
          tags: tagInput
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          isPinned,
        });
      }
    };
    // intentionally omit deps — run only on unmount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTitleChange = (v: string) => {
    setTitle(v);
    scheduleSave({ title: v });
  };

  const handleContentChange = (v: string) => {
    setContent(v);
    scheduleSave({ content: v });
  };

  const handleCategoryChange = (c: NoteCategory) => {
    setCategory(c);
    updateNote(note.id, { category: c });
  };

  const handleTagBlur = () => {
    const tags = tagInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    updateNote(note.id, { tags });
  };

  const handlePinToggle = () => {
    const next = !isPinned;
    setIsPinned(next);
    updateNote(note.id, { isPinned: next });
  };

  const handleDelete = async () => {
    await deleteNote(note.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <button onClick={onClose} className="p-1 -ml-1 text-muted-foreground">
          <X className="h-5 w-5" />
        </button>
        <h2 className="flex-1 text-base font-semibold">Note</h2>
        <button
          onClick={handlePinToggle}
          className={cn(
            "p-1.5 rounded-md transition-colors",
            isPinned ? "text-primary" : "text-muted-foreground"
          )}
        >
          {isPinned ? <Pin className="h-4 w-4" /> : <PinOff className="h-4 w-4" />}
        </button>
        {confirmDelete ? (
          <div className="flex items-center gap-1">
            <Button size="sm" variant="destructive" onClick={handleDelete}>
              Confirm
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="p-1.5 rounded-md text-muted-foreground hover:text-destructive transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Category pills */}
        <div>
          <Label className="text-xs text-muted-foreground mb-2 block">Category</Label>
          <div className="flex flex-wrap gap-1.5">
            {NOTE_CATEGORIES.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => handleCategoryChange(value)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium border transition-colors",
                  category === value
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted text-muted-foreground border-border"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <Label htmlFor="note-title" className="text-xs text-muted-foreground mb-1 block">
            Title
          </Label>
          <Input
            id="note-title"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Note title..."
            className="text-base font-medium h-10"
          />
        </div>

        {/* Content */}
        <div>
          <Label htmlFor="note-content" className="text-xs text-muted-foreground mb-1 block">
            Content
          </Label>
          <textarea
            id="note-content"
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            onBlur={() => {
              if (saveTimerRef.current) {
                clearTimeout(saveTimerRef.current);
                saveTimerRef.current = null;
              }
              updateNote(note.id, { content });
            }}
            placeholder="Write your note here..."
            rows={10}
            className={cn(
              "w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm",
              "placeholder:text-muted-foreground resize-none outline-none",
              "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 transition-colors"
            )}
          />
        </div>

        {/* Tags */}
        <div>
          <Label htmlFor="note-tags" className="text-xs text-muted-foreground mb-1 block">
            Tags (comma separated)
          </Label>
          <Input
            id="note-tags"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onBlur={handleTagBlur}
            placeholder="e.g. tavern, important, chapter-2"
          />
        </div>
      </div>
    </div>
  );
}
