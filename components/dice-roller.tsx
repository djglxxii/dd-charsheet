"use client";

import { useState } from "react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDiceStore, type DiceRollResult } from "@/store/dice-store";
import { Dices, ChevronUp, ChevronDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

function formatRollResult(result: DiceRollResult): string {
  const parts: string[] = [];
  if (result.discarded) {
    parts.push(`[${result.rolls[0]}, ~${result.discarded[0]}~]`);
  } else if (result.rolls.length > 1) {
    parts.push(`[${result.rolls.join(" + ")}]`);
  } else {
    parts.push(`${result.natural}`);
  }
  if (result.config.modifier) {
    const mod = result.config.modifier;
    parts.push(mod > 0 ? `+ ${mod}` : `- ${Math.abs(mod)}`);
  }
  return parts.join(" ");
}

export function DiceRoller() {
  const { lastRoll, rollHistory, roll, clearHistory } = useDiceStore();
  const [advantage, setAdvantage] = useState<"normal" | "advantage" | "disadvantage">("normal");
  const [modifier, setModifier] = useState(0);
  const [customSides, setCustomSides] = useState(20);
  const [customCount, setCustomCount] = useState(1);

  const handleD20Roll = () => {
    roll({
      sides: 20,
      modifier,
      advantage: advantage === "advantage",
      disadvantage: advantage === "disadvantage",
      label: "d20",
    });
  };

  const handleCustomRoll = () => {
    roll({
      sides: customSides,
      count: customCount,
      modifier,
      label: `${customCount}d${customSides}`,
    });
  };

  const handleQuickDie = (sides: number) => {
    roll({ sides, modifier: 0, label: `d${sides}` });
  };

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="h-9 w-9" />
        }
      >
        <Dices className="h-5 w-5" />
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85vh]">
        <SheetHeader>
          <SheetTitle>Dice Roller</SheetTitle>
          <SheetDescription>Roll dice with modifiers and advantage</SheetDescription>
        </SheetHeader>

        <div className="px-4 pb-4 space-y-4 overflow-y-auto">
          {/* Last Roll Result */}
          {lastRoll && (
            <div className="text-center py-3 rounded-lg bg-muted">
              <p className="text-3xl font-bold tabular-nums">{lastRoll.total}</p>
              <p className="text-sm text-muted-foreground">
                {lastRoll.label && <span className="font-medium">{lastRoll.label}: </span>}
                {formatRollResult(lastRoll)} = {lastRoll.total}
              </p>
            </div>
          )}

          {/* Advantage Toggle */}
          <div className="flex gap-2">
            <Button
              variant={advantage === "normal" ? "default" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() => setAdvantage("normal")}
            >
              Normal
            </Button>
            <Button
              variant={advantage === "advantage" ? "default" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() => setAdvantage("advantage")}
            >
              <ChevronUp className="h-3 w-3 mr-1" />
              Adv
            </Button>
            <Button
              variant={advantage === "disadvantage" ? "default" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() => setAdvantage("disadvantage")}
            >
              <ChevronDown className="h-3 w-3 mr-1" />
              Dis
            </Button>
          </div>

          {/* Modifier */}
          <div className="flex items-center gap-2">
            <Label className="text-sm shrink-0">Modifier</Label>
            <Button variant="outline" size="icon-sm" onClick={() => setModifier(modifier - 1)}>
              <Minus className="h-3 w-3" />
            </Button>
            <Input
              type="number"
              value={modifier}
              onChange={(e) => setModifier(parseInt(e.target.value) || 0)}
              className="w-16 text-center"
            />
            <Button variant="outline" size="icon-sm" onClick={() => setModifier(modifier + 1)}>
              +
            </Button>
          </div>

          {/* D20 Roll */}
          <Button className="w-full h-12 text-lg" onClick={handleD20Roll}>
            Roll d20 {modifier !== 0 && (modifier > 0 ? `+${modifier}` : modifier)}
          </Button>

          {/* Quick Dice */}
          <div className="flex gap-2">
            {[4, 6, 8, 10, 12].map((sides) => (
              <Button
                key={sides}
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => handleQuickDie(sides)}
              >
                d{sides}
              </Button>
            ))}
          </div>

          {/* Custom Roll */}
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              max={20}
              value={customCount}
              onChange={(e) => setCustomCount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-14 text-center"
            />
            <span className="text-muted-foreground">d</span>
            <Input
              type="number"
              min={2}
              max={100}
              value={customSides}
              onChange={(e) => setCustomSides(Math.max(2, parseInt(e.target.value) || 20))}
              className="w-16 text-center"
            />
            <Button variant="secondary" size="sm" className="shrink-0" onClick={handleCustomRoll}>
              Roll
            </Button>
          </div>

          <Separator />

          {/* Roll History */}
          {rollHistory.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Recent Rolls</Label>
                <Button variant="ghost" size="xs" onClick={clearHistory}>
                  Clear
                </Button>
              </div>
              <ScrollArea className="max-h-32">
                <div className="space-y-1">
                  {rollHistory.slice(0, 10).map((r, i) => (
                    <div key={i} className="flex justify-between text-sm py-1">
                      <span className="text-muted-foreground">
                        {r.label || `${r.config.count || 1}d${r.config.sides}`}
                      </span>
                      <span className="font-mono font-medium tabular-nums">{r.total}</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

interface QuickRollButtonProps {
  label: string;
  modifier: number;
  onClick: () => void;
  className?: string;
}

export function QuickRollButton({ label, modifier, onClick, className }: QuickRollButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center justify-between w-full px-3 py-2 rounded-md text-sm",
        "hover:bg-muted active:scale-[0.98] transition-colors",
        className
      )}
    >
      <span>{label}</span>
      <span className="font-mono tabular-nums text-muted-foreground">
        {modifier >= 0 ? `+${modifier}` : modifier}
      </span>
    </button>
  );
}
