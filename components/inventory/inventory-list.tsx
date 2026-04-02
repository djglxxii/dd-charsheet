"use client";

import type { Equipment } from "@/domain/models/character";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Sword,
  Shield,
  Package,
  Gem,
  Box,
  FlaskConical,
  ChevronRight,
} from "lucide-react";

type GroupMode = "type" | "equipped";

const CATEGORY_ICONS: Record<Equipment["category"], React.ComponentType<{ className?: string }>> = {
  weapon: Sword,
  armor: Shield,
  shield: Shield,
  gear: Package,
  consumable: FlaskConical,
  treasure: Gem,
  other: Box,
};

const CATEGORY_LABELS: Record<Equipment["category"], string> = {
  weapon: "Weapons",
  armor: "Armor",
  shield: "Shields",
  gear: "Gear",
  consumable: "Consumables",
  treasure: "Treasure",
  other: "Other",
};

interface InventoryListProps {
  equipment: Equipment[];
  groupMode: GroupMode;
  onSelectItem: (item: Equipment) => void;
}

export function InventoryList({
  equipment,
  groupMode,
  onSelectItem,
}: InventoryListProps) {
  if (equipment.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        No items in inventory
      </p>
    );
  }

  if (groupMode === "equipped") {
    const equipped = equipment.filter((e) => e.equipped);
    const carried = equipment.filter((e) => !e.equipped);
    return (
      <div className="space-y-4">
        {equipped.length > 0 && (
          <ItemGroup label="Equipped" items={equipped} onSelectItem={onSelectItem} />
        )}
        {carried.length > 0 && (
          <ItemGroup label="Carried" items={carried} onSelectItem={onSelectItem} />
        )}
      </div>
    );
  }

  // Group by category
  const byCategory = new Map<Equipment["category"], Equipment[]>();
  for (const item of equipment) {
    const group = byCategory.get(item.category) ?? [];
    group.push(item);
    byCategory.set(item.category, group);
  }

  const categoryOrder: Equipment["category"][] = [
    "weapon", "armor", "shield", "gear", "consumable", "treasure", "other",
  ];

  return (
    <div className="space-y-4">
      {categoryOrder.map((cat) => {
        const items = byCategory.get(cat);
        if (!items || items.length === 0) return null;
        return (
          <ItemGroup
            key={cat}
            label={CATEGORY_LABELS[cat]}
            items={items}
            onSelectItem={onSelectItem}
          />
        );
      })}
    </div>
  );
}

function ItemGroup({
  label,
  items,
  onSelectItem,
}: {
  label: string;
  items: Equipment[];
  onSelectItem: (item: Equipment) => void;
}) {
  return (
    <div className="space-y-1.5">
      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {label}
      </h4>
      <div className="space-y-1">
        {items.map((item) => (
          <InventoryRow key={item.id} item={item} onSelect={() => onSelectItem(item)} />
        ))}
      </div>
    </div>
  );
}

function InventoryRow({
  item,
  onSelect,
}: {
  item: Equipment;
  onSelect: () => void;
}) {
  const Icon = CATEGORY_ICONS[item.category];
  const totalWeight = item.weight * item.quantity;

  return (
    <Card
      className="flex items-center gap-2.5 px-2.5 py-2 cursor-pointer hover:bg-muted/50 active:scale-[0.99] transition-all"
      onClick={onSelect}
    >
      <Icon
        className={cn(
          "h-4 w-4 shrink-0",
          item.equipped ? "text-primary" : "text-muted-foreground/50"
        )}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium truncate">{item.name}</span>
          {item.attuned && (
            <Gem className="h-3 w-3 text-cyan-400 shrink-0" />
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          {item.category === "weapon" && item.damage && (
            <span className="text-xs text-muted-foreground">
              {item.damage}
              {item.damageType && ` ${item.damageType}`}
            </span>
          )}
          {item.category === "armor" && item.armorClass != null && (
            <span className="text-xs text-muted-foreground">
              AC {item.armorClass}
            </span>
          )}
          {item.charges && (
            <span className="text-xs text-muted-foreground">
              {item.charges.current}/{item.charges.max} charges
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {item.quantity > 1 && (
          <span className="text-xs text-muted-foreground tabular-nums">
            ×{item.quantity}
          </span>
        )}
        {totalWeight > 0 && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {totalWeight % 1 === 0 ? totalWeight : totalWeight.toFixed(1)} lb
          </span>
        )}
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
      </div>
    </Card>
  );
}
