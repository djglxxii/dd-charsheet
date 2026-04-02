"use client";

import { useState, useEffect } from "react";
import type { Equipment } from "@/domain/models/character";
import { useCharacterStore } from "@/store/character-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { X, Trash2, Gem, Shield, Sword, Minus, Plus } from "lucide-react";

const MAX_ATTUNEMENT = 3;

interface ItemDetailProps {
  item: Equipment;
  allEquipment: Equipment[];
  characterId: string;
  onClose: () => void;
}

export function ItemDetail({
  item,
  allEquipment,
  characterId,
  onClose,
}: ItemDetailProps) {
  const updateCharacter = useCharacterStore((s) => s.updateCharacter);
  const [draft, setDraft] = useState<Equipment>({ ...item });
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Sync if item changes externally
  useEffect(() => {
    setDraft({ ...item });
  }, [item.id]);

  const attunedCount = allEquipment.filter((e) => e.attuned && e.id !== item.id).length;
  const atAttunementCap = attunedCount >= MAX_ATTUNEMENT;

  const save = async (updates: Partial<Equipment>) => {
    const updated = allEquipment.map((e) =>
      e.id === item.id ? { ...e, ...updates } : e
    );
    await updateCharacter(characterId, { equipment: updated });
    setDraft((d) => ({ ...d, ...updates }));
  };

  const handleDelete = async () => {
    const updated = allEquipment.filter((e) => e.id !== item.id);
    await updateCharacter(characterId, { equipment: updated });
    onClose();
  };

  const adjustQuantity = (delta: number) => {
    const next = Math.max(1, draft.quantity + delta);
    save({ quantity: next });
  };

  const adjustCharges = (delta: number) => {
    if (!draft.charges) return;
    const next = Math.max(0, Math.min(draft.charges.max, draft.charges.current + delta));
    save({ charges: { ...draft.charges, current: next } });
  };

  const toggleEquipped = () => save({ equipped: !draft.equipped });

  const toggleAttuned = () => {
    if (!draft.attuned && atAttunementCap) {
      // Warn but allow override per design principle "Support, don't enforce"
      if (!confirm(`You have ${MAX_ATTUNEMENT} items attuned. Attune anyway?`)) return;
    }
    save({ attuned: !draft.attuned });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="w-full max-w-sm bg-background rounded-t-2xl overflow-y-auto max-h-[92vh]">
        {/* Header */}
        <div className="sticky top-0 bg-background border-b border-border/50 px-4 py-3 flex items-start justify-between">
          <div className="flex-1 min-w-0 pr-2">
            <h2 className="font-semibold text-base truncate">{item.name}</h2>
            <p className="text-xs text-muted-foreground capitalize">
              {item.category}
              {item.weight > 0 && ` · ${item.weight} lb`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-muted-foreground hover:text-foreground shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 pb-8">
          {/* Quick toggles */}
          <div className="flex gap-2">
            <button
              onClick={toggleEquipped}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-sm font-medium transition-colors",
                draft.equipped
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {item.category === "weapon" ? (
                <Sword className="h-3.5 w-3.5" />
              ) : (
                <Shield className="h-3.5 w-3.5" />
              )}
              {draft.equipped ? "Equipped" : "Carry"}
            </button>

            {item.requiresAttunement && (
              <button
                onClick={toggleAttuned}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-sm font-medium transition-colors",
                  draft.attuned
                    ? "border-cyan-400 bg-cyan-400/10 text-cyan-400"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                <Gem className="h-3.5 w-3.5" />
                {draft.attuned ? "Attuned" : "Attune"}
              </button>
            )}
          </div>

          {/* Quantity */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Quantity</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => adjustQuantity(-1)}
                disabled={draft.quantity <= 1}
                className="p-1.5 rounded-lg bg-muted hover:bg-muted/70 disabled:opacity-30 transition-colors"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center font-semibold tabular-nums">
                {draft.quantity}
              </span>
              <button
                onClick={() => adjustQuantity(1)}
                className="p-1.5 rounded-lg bg-muted hover:bg-muted/70 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Charges */}
          {draft.charges && (
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium">Charges</span>
                <p className="text-xs text-muted-foreground">
                  {draft.charges.current} / {draft.charges.max}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => adjustCharges(-1)}
                  disabled={draft.charges.current <= 0}
                  className="p-1.5 rounded-lg bg-muted hover:bg-muted/70 disabled:opacity-30 transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center font-semibold tabular-nums">
                  {draft.charges.current}
                </span>
                <button
                  onClick={() => adjustCharges(1)}
                  disabled={draft.charges.current >= draft.charges.max}
                  className="p-1.5 rounded-lg bg-muted hover:bg-muted/70 disabled:opacity-30 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Stat info */}
          {(item.category === "weapon" || item.category === "armor") && (
            <div className="space-y-2 bg-muted/40 rounded-lg p-3">
              {item.damage && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Damage</span>
                  <span>
                    {item.damage}
                    {item.damageType && ` ${item.damageType}`}
                  </span>
                </div>
              )}
              {item.armorClass != null && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">AC</span>
                  <span>{item.armorClass}</span>
                </div>
              )}
              {item.masteryProperty && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Mastery</span>
                  <span>{item.masteryProperty}</span>
                </div>
              )}
              {item.properties && item.properties.length > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Properties</span>
                  <span className="capitalize">{item.properties.join(", ")}</span>
                </div>
              )}
            </div>
          )}

          {/* Description */}
          {item.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {item.description}
            </p>
          )}

          {/* Weight */}
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Weight</span>
            <span>
              {item.weight} lb × {draft.quantity} ={" "}
              {(item.weight * draft.quantity).toFixed(1)} lb
            </span>
          </div>

          {/* Delete */}
          {confirmDelete ? (
            <div className="space-y-2 border border-destructive/30 rounded-lg p-3">
              <p className="text-sm text-center">
                Remove <span className="font-medium">{item.name}</span>?
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                  onClick={handleDelete}
                >
                  Remove
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Remove Item
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
