"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useCharacterStore } from "@/store/character-store";
import { useSessionStore } from "@/store/session-store";
import { useDerivedStatsStore } from "@/store/derived-stats-store";
import { PageHeader } from "@/components/page-header";
import { NavBar } from "@/components/nav-bar";
import { InventoryList } from "@/components/inventory/inventory-list";
import { ItemDetail } from "@/components/inventory/item-detail";
import { AddItemForm } from "@/components/inventory/add-item-form";
import { EncumbranceBar } from "@/components/inventory/encumbrance-bar";
import { AttunementTracker } from "@/components/inventory/attunement-tracker";
import { CurrencyTracker } from "@/components/inventory/currency-tracker";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Equipment } from "@/domain/models/character";
import { Plus, LayoutList, Package } from "lucide-react";

type GroupMode = "type" | "equipped";

export default function InventoryPage() {
  const params = useParams();
  const characterId = params.id as string;

  const { characters, loadCharacters, setActiveCharacter } = useCharacterStore();
  const { session, loadSession } = useSessionStore();
  const { stats, recompute } = useDerivedStatsStore();

  const [ready, setReady] = useState(false);
  const [groupMode, setGroupMode] = useState<GroupMode>("type");
  const [selectedItem, setSelectedItem] = useState<Equipment | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const character = characters.find((c) => c.id === characterId);

  useEffect(() => {
    if (characters.length === 0) {
      loadCharacters();
    }
  }, [characters.length, loadCharacters]);

  useEffect(() => {
    if (character) {
      setActiveCharacter(character.id);
      recompute(character);
    }
  }, [character, setActiveCharacter, recompute]);

  useEffect(() => {
    if (character && stats) {
      loadSession(character.id, stats.maxHp.value).then(() => setReady(true));
    }
  }, [character, stats, loadSession]);

  if (!character || !stats) {
    return (
      <>
        <PageHeader title="Inventory" showBack />
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </>
    );
  }

  const equipment = character.equipment;
  const totalWeight = equipment.reduce(
    (sum, e) => sum + e.weight * e.quantity,
    0
  );
  const capacity = stats.carryingCapacity.value;
  const attunedCount = equipment.filter((e) => e.attuned).length;

  return (
    <div className="min-h-screen bg-background pb-20">
      <PageHeader
        title="Inventory"
        subtitle={character.name}
        showBack
      />

      <div className="px-4 py-4 space-y-4">
        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-2">
          <Card className="p-3 space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Weight
            </p>
            <EncumbranceBar currentWeight={totalWeight} capacity={capacity} />
          </Card>

          <Card className="p-3 space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Attunement
            </p>
            <AttunementTracker equipment={equipment} />
          </Card>
        </div>

        {/* Currency */}
        <Card className="p-3 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Currency
          </p>
          <CurrencyTracker
            currency={character.currency}
            characterId={characterId}
          />
        </Card>

        {/* Inventory section */}
        <div className="space-y-2">
          {/* Group mode toggle */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Items</h3>
            <div className="flex gap-1 bg-muted rounded-lg p-0.5">
              {(
                [
                  { mode: "type" as GroupMode, icon: LayoutList, label: "Type" },
                  { mode: "equipped" as GroupMode, icon: Package, label: "Equipped" },
                ] as const
              ).map(({ mode, icon: Icon, label }) => (
                <button
                  key={mode}
                  onClick={() => setGroupMode(mode)}
                  className={cn(
                    "flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors",
                    groupMode === mode
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <InventoryList
            equipment={equipment}
            groupMode={groupMode}
            onSelectItem={setSelectedItem}
          />

          <Button
            variant="outline"
            className="w-full"
            onClick={() => setShowAddForm(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>
      </div>

      {/* Item detail sheet */}
      {selectedItem && (
        <ItemDetail
          item={selectedItem}
          allEquipment={equipment}
          characterId={characterId}
          onClose={() => setSelectedItem(null)}
        />
      )}

      {/* Add item form */}
      {showAddForm && (
        <AddItemForm
          allEquipment={equipment}
          characterId={characterId}
          onClose={() => setShowAddForm(false)}
        />
      )}

      <NavBar characterId={characterId} />
    </div>
  );
}
