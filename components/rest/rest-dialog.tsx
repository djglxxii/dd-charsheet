"use client";

import { useState } from "react";
import type { Character } from "@/domain/models/character";
import type { SessionState } from "@/domain/models/session";
import type { SpellSlots } from "@/domain/constants/spell-slots";
import { ShortRestFlow } from "@/components/rest/short-rest-flow";
import { LongRestFlow } from "@/components/rest/long-rest-flow";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";

type Flow = "choose" | "short" | "long";

interface RestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  character: Character;
  session: SessionState;
  conMod: number;
  maxHp: number;
  spellSlots: SpellSlots;
}

export function RestDialog({
  open,
  onOpenChange,
  character,
  session,
  conMod,
  maxHp,
  spellSlots,
}: RestDialogProps) {
  const [flow, setFlow] = useState<Flow>("choose");

  const handleClose = () => {
    onOpenChange(false);
    // Reset after animation
    setTimeout(() => setFlow("choose"), 300);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[90vh]">
        <SheetHeader>
          <SheetTitle>
            {flow === "choose" && "Take a Rest"}
            {flow === "short" && "Short Rest"}
            {flow === "long" && "Long Rest"}
          </SheetTitle>
        </SheetHeader>

        <div className="px-4 pb-6 overflow-y-auto">
          {flow === "choose" && (
            <div className="space-y-3 pt-2">
              <p className="text-sm text-muted-foreground">
                Choose the type of rest to take.
              </p>
              <button
                onClick={() => setFlow("short")}
                className="w-full flex items-start gap-3 p-4 rounded-xl border border-border hover:bg-muted/50 active:bg-muted transition-colors text-left"
              >
                <Sun className="h-5 w-5 mt-0.5 text-orange-400 shrink-0" />
                <div>
                  <p className="font-semibold text-sm">Short Rest</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Spend hit dice to recover HP. Short-rest features recharge.
                  </p>
                </div>
              </button>
              <button
                onClick={() => setFlow("long")}
                className="w-full flex items-start gap-3 p-4 rounded-xl border border-border hover:bg-muted/50 active:bg-muted transition-colors text-left"
              >
                <Moon className="h-5 w-5 mt-0.5 text-blue-400 shrink-0" />
                <div>
                  <p className="font-semibold text-sm">Long Rest</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Full HP, all spell slots, half hit dice, exhaustion −1.
                  </p>
                </div>
              </button>
              <Button variant="ghost" className="w-full" onClick={handleClose}>
                Cancel
              </Button>
            </div>
          )}

          {flow === "short" && (
            <div className="pt-2">
              <ShortRestFlow
                character={character}
                session={session}
                conMod={conMod}
                maxHp={maxHp}
                onDone={handleClose}
              />
            </div>
          )}

          {flow === "long" && (
            <div className="pt-2">
              <LongRestFlow
                character={character}
                session={session}
                maxHp={maxHp}
                spellSlotMax={spellSlots.slots}
                onDone={handleClose}
              />
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
