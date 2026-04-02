"use client";

import { useState } from "react";
import { useSessionStore } from "@/store/session-store";
import { HpDisplay } from "@/components/hp-display";
import { DeathSaves } from "@/components/death-saves";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Heart, Shield, Minus, Plus, X } from "lucide-react";

interface HpTrackerProps {
  maxHp: number;
}

type HpAction = "damage" | "heal" | "temp" | null;

export function HpTracker({ maxHp }: HpTrackerProps) {
  const session = useSessionStore((s) => s.session);
  const takeDamage = useSessionStore((s) => s.takeDamage);
  const heal = useSessionStore((s) => s.heal);
  const setTempHp = useSessionStore((s) => s.setTempHp);
  const [activeAction, setActiveAction] = useState<HpAction>(null);
  const [value, setValue] = useState("");

  if (!session) return null;

  const isDying = session.currentHp <= 0;

  const handleSubmit = () => {
    const amount = parseInt(value) || 0;
    if (amount <= 0) return;

    if (activeAction === "damage") takeDamage(amount, maxHp);
    else if (activeAction === "heal") heal(amount, maxHp);
    else if (activeAction === "temp") setTempHp(amount);

    setValue("");
    setActiveAction(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSubmit();
    if (e.key === "Escape") {
      setActiveAction(null);
      setValue("");
    }
  };

  return (
    <Card className="p-4 space-y-3">
      <HpDisplay current={session.currentHp} max={maxHp} temp={session.tempHp} />

      {isDying ? (
        <DeathSaves />
      ) : (
        <>
          {/* Action buttons */}
          {activeAction === null ? (
            <div className="flex gap-2">
              <Button
                variant="destructive"
                size="sm"
                className="flex-1"
                onClick={() => setActiveAction("damage")}
              >
                <Minus className="h-3.5 w-3.5 mr-1" />
                Damage
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/10"
                onClick={() => setActiveAction("heal")}
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Heal
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-blue-400 border-blue-400/30 hover:bg-blue-400/10"
                onClick={() => setActiveAction("temp")}
              >
                <Shield className="h-3.5 w-3.5 mr-1" />
                Temp
              </Button>
            </div>
          ) : (
            <div className="flex gap-2 items-center">
              <span className="text-sm font-medium shrink-0 capitalize w-16">
                {activeAction}
              </span>
              <Input
                type="number"
                min={0}
                placeholder="Amount"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={handleKeyDown}
                aria-label={`${activeAction} amount`}
                autoFocus
                className="flex-1"
              />
              <Button
                size="sm"
                onClick={handleSubmit}
                disabled={!value || parseInt(value) <= 0}
                aria-label={`Apply ${activeAction}`}
              >
                <Heart className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Cancel"
                onClick={() => { setActiveAction(null); setValue(""); }}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
