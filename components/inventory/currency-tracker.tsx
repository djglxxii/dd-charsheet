"use client";

import { useState } from "react";
import { useCharacterStore } from "@/store/character-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type CurrencyKey = "cp" | "sp" | "ep" | "gp" | "pp";

const CURRENCIES: { key: CurrencyKey; label: string; color: string }[] = [
  { key: "cp", label: "CP", color: "text-amber-700" },
  { key: "sp", label: "SP", color: "text-slate-400" },
  { key: "ep", label: "EP", color: "text-slate-300" },
  { key: "gp", label: "GP", color: "text-yellow-400" },
  { key: "pp", label: "PP", color: "text-violet-300" },
];

interface CurrencyTrackerProps {
  currency: { cp: number; sp: number; ep: number; gp: number; pp: number };
  characterId: string;
}

export function CurrencyTracker({ currency, characterId }: CurrencyTrackerProps) {
  const updateCharacter = useCharacterStore((s) => s.updateCharacter);
  const [editing, setEditing] = useState<CurrencyKey | null>(null);
  const [editValue, setEditValue] = useState("");

  const startEdit = (key: CurrencyKey) => {
    setEditing(key);
    setEditValue(String(currency[key]));
  };

  const commitEdit = async (key: CurrencyKey) => {
    const parsed = parseInt(editValue, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      await updateCharacter(characterId, {
        currency: { ...currency, [key]: parsed },
      });
    }
    setEditing(null);
  };

  const adjust = async (key: CurrencyKey, delta: number) => {
    const next = Math.max(0, currency[key] + delta);
    await updateCharacter(characterId, {
      currency: { ...currency, [key]: next },
    });
  };

  return (
    <div className="flex items-center justify-between gap-1">
      {CURRENCIES.map(({ key, label, color }) => (
        <div key={key} className="flex-1 flex flex-col items-center gap-0.5">
          <span className={cn("text-[10px] font-semibold uppercase", color)}>
            {label}
          </span>
          {editing === key ? (
            <Input
              type="number"
              min={0}
              className="h-7 text-center text-sm px-1 w-full"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={() => commitEdit(key)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitEdit(key);
                if (e.key === "Escape") setEditing(null);
              }}
              autoFocus
            />
          ) : (
            <button
              className="text-sm font-semibold tabular-nums w-full text-center py-1 rounded hover:bg-muted transition-colors"
              onClick={() => startEdit(key)}
            >
              {currency[key]}
            </button>
          )}
          <div className="flex gap-0.5 w-full">
            <button
              onClick={() => adjust(key, -1)}
              className="flex-1 text-xs text-muted-foreground hover:text-foreground py-0.5 rounded hover:bg-muted transition-colors"
              aria-label={`Remove 1 ${label}`}
            >
              −
            </button>
            <button
              onClick={() => adjust(key, 1)}
              className="flex-1 text-xs text-muted-foreground hover:text-foreground py-0.5 rounded hover:bg-muted transition-colors"
              aria-label={`Add 1 ${label}`}
            >
              +
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
