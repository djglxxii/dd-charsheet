"use client";

import { useState } from "react";
import type { Equipment } from "@/domain/models/character";
import { useCharacterStore } from "@/store/character-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

type Category = Equipment["category"];

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "weapon", label: "Weapon" },
  { value: "armor", label: "Armor" },
  { value: "shield", label: "Shield" },
  { value: "gear", label: "Gear" },
  { value: "consumable", label: "Consumable" },
  { value: "treasure", label: "Treasure" },
  { value: "other", label: "Other" },
];

function generateId(): string {
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface AddItemFormProps {
  allEquipment: Equipment[];
  characterId: string;
  onClose: () => void;
}

export function AddItemForm({ allEquipment, characterId, onClose }: AddItemFormProps) {
  const updateCharacter = useCharacterStore((s) => s.updateCharacter);

  const [form, setForm] = useState<Partial<Equipment>>({
    category: "gear",
    quantity: 1,
    weight: 0,
    equipped: false,
    attuned: false,
    requiresAttunement: false,
    isCustom: true,
  });

  const set = <K extends keyof Equipment>(key: K, value: Equipment[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const handleAdd = async () => {
    if (!form.name?.trim()) return;

    const item: Equipment = {
      id: generateId(),
      name: form.name.trim(),
      description: form.description ?? "",
      weight: form.weight ?? 0,
      quantity: form.quantity ?? 1,
      equipped: form.equipped ?? false,
      attuned: false,
      requiresAttunement: form.requiresAttunement ?? false,
      category: form.category ?? "gear",
      properties: form.properties,
      damage: form.damage,
      damageType: form.damageType,
      armorClass: form.armorClass,
      masteryProperty: form.masteryProperty,
      charges: form.charges,
      isCustom: true,
    };

    await updateCharacter(characterId, {
      equipment: [...allEquipment, item],
    });
    onClose();
  };

  const isWeapon = form.category === "weapon";
  const isArmor = form.category === "armor" || form.category === "shield";
  const hasCharges =
    form.category === "consumable" || form.category === "gear";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="w-full max-w-sm bg-background rounded-t-2xl overflow-y-auto max-h-[92vh]">
        {/* Header */}
        <div className="sticky top-0 bg-background border-b border-border/50 px-4 py-3 flex items-center justify-between">
          <h2 className="font-semibold">Add Item</h2>
          <button
            onClick={onClose}
            className="p-1 rounded text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 pb-8">
          {/* Name */}
          <div className="space-y-1">
            <Label htmlFor="item-name">Name *</Label>
            <Input
              id="item-name"
              placeholder="Item name"
              value={form.name ?? ""}
              onChange={(e) => set("name", e.target.value)}
            />
          </div>

          {/* Category */}
          <div className="space-y-1">
            <Label>Category</Label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => set("category", value)}
                  className={cn(
                    "px-2.5 py-1 rounded text-xs font-medium transition-colors",
                    form.category === value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Weight & Quantity */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="item-weight">Weight (lb)</Label>
              <Input
                id="item-weight"
                type="number"
                min={0}
                step={0.5}
                value={form.weight ?? 0}
                onChange={(e) => set("weight", parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="item-qty">Quantity</Label>
              <Input
                id="item-qty"
                type="number"
                min={1}
                value={form.quantity ?? 1}
                onChange={(e) =>
                  set("quantity", Math.max(1, parseInt(e.target.value, 10) || 1))
                }
              />
            </div>
          </div>

          {/* Weapon fields */}
          {isWeapon && (
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="item-damage">Damage</Label>
                <Input
                  id="item-damage"
                  placeholder="e.g. 1d8+STR"
                  value={form.damage ?? ""}
                  onChange={(e) => set("damage", e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="item-dmg-type">Damage Type</Label>
                <Input
                  id="item-dmg-type"
                  placeholder="e.g. slashing"
                  value={form.damageType ?? ""}
                  onChange={(e) => set("damageType", e.target.value)}
                />
              </div>
              <div className="space-y-1 col-span-2">
                <Label htmlFor="item-mastery">Mastery Property</Label>
                <Input
                  id="item-mastery"
                  placeholder="e.g. Cleave, Push, Vex"
                  value={form.masteryProperty ?? ""}
                  onChange={(e) => set("masteryProperty", e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Armor fields */}
          {isArmor && (
            <div className="space-y-1">
              <Label htmlFor="item-ac">Base AC</Label>
              <Input
                id="item-ac"
                type="number"
                min={0}
                placeholder="e.g. 14"
                value={form.armorClass ?? ""}
                onChange={(e) =>
                  set(
                    "armorClass",
                    e.target.value ? parseInt(e.target.value, 10) : undefined
                  )
                }
              />
            </div>
          )}

          {/* Charges */}
          {hasCharges && (
            <div className="space-y-1">
              <Label htmlFor="item-charges">Max Charges (optional)</Label>
              <Input
                id="item-charges"
                type="number"
                min={1}
                placeholder="Leave blank if no charges"
                value={form.charges?.max ?? ""}
                onChange={(e) => {
                  const val = e.target.value ? parseInt(e.target.value, 10) : undefined;
                  set("charges", val ? { current: val, max: val } : undefined);
                }}
              />
            </div>
          )}

          {/* Toggles */}
          <div className="flex gap-2 flex-wrap">
            {(
              [
                { key: "equipped" as const, label: "Equipped" },
                { key: "requiresAttunement" as const, label: "Requires Attunement" },
              ] as const
            ).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => set(key, !form[key])}
                className={cn(
                  "px-3 py-1.5 rounded text-xs font-medium transition-colors border",
                  form[key]
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <Label htmlFor="item-desc">Description</Label>
            <textarea
              id="item-desc"
              rows={2}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
              placeholder="Item description..."
              value={form.description ?? ""}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>

          <Button
            className="w-full"
            onClick={handleAdd}
            disabled={!form.name?.trim()}
          >
            Add Item
          </Button>
        </div>
      </div>
    </div>
  );
}
