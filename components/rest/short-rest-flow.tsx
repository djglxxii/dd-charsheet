"use client";

import { useState } from "react";
import type { Character } from "@/domain/models/character";
import type { SessionState } from "@/domain/models/session";
import { getAvailableHitDice, rollHitDice, getShortRestRecharges } from "@/domain/rules/rest";
import { useSessionStore } from "@/store/session-store";
import { Button } from "@/components/ui/button";
import { RestSummary } from "@/components/rest/rest-summary";
import { cn } from "@/lib/utils";
import { Minus, Plus, Dices } from "lucide-react";

interface ShortRestFlowProps {
  character: Character;
  session: SessionState;
  conMod: number;
  maxHp: number;
  onDone: () => void;
}

type Step = "select" | "results";

export function ShortRestFlow({ character, session, conMod, maxHp, onDone }: ShortRestFlowProps) {
  const { shortRest } = useSessionStore();
  const available = getAvailableHitDice(character.classes, session.usedHitDice);

  const [step, setStep] = useState<Step>("select");
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [rollResults, setRollResults] = useState<{
    rolls: Array<{ size: number; natural: number; total: number }>;
    healing: number;
  } | null>(null);

  const totalSelected = Object.values(selected).reduce((s, n) => s + n, 0);

  const adjust = (size: number, delta: number) => {
    setSelected((prev) => {
      const cur = prev[size] ?? 0;
      const max = available[size] ?? 0;
      const next = Math.max(0, Math.min(max, cur + delta));
      if (next === 0) {
        const { [size]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [size]: next };
    });
  };

  const handleRoll = () => {
    const results = rollHitDice(selected, conMod, session.currentHp, maxHp);
    setRollResults(results);
    setStep("results");
  };

  const handleApply = () => {
    if (!rollResults) return;
    const featuresToRecharge = getShortRestRecharges(character.features);
    shortRest(selected, rollResults.healing, maxHp, featuresToRecharge);
    onDone();
  };

  if (step === "results" && rollResults) {
    const summaryItems = [
      {
        label: "HP",
        before: session.currentHp,
        after: Math.min(maxHp, session.currentHp + rollResults.healing),
      },
      ...Object.entries(selected).map(([size, count]) => ({
        label: `d${size} hit dice`,
        before: available[Number(size)] ?? 0,
        after: Math.max(0, (available[Number(size)] ?? 0) - count),
      })),
    ];

    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold mb-3">Roll Results</h3>
          <div className="space-y-1.5">
            {rollResults.rolls.map((r, i) => (
              <div key={i} className="flex items-center justify-between text-sm py-1 border-b border-border last:border-0">
                <span className="text-muted-foreground">
                  d{r.size}: {r.natural} {conMod !== 0 && `${conMod >= 0 ? "+" : ""}${conMod} CON`}
                </span>
                <span className="font-semibold font-mono tabular-nums text-green-400">
                  +{r.total}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 p-3 rounded-lg bg-muted text-center">
            <p className="text-xs text-muted-foreground">Total Healing</p>
            <p className="text-2xl font-bold text-green-400 tabular-nums">
              +{rollResults.healing}
            </p>
            {rollResults.healing <
              rollResults.rolls.reduce((s, r) => s + r.total, 0) && (
              <p className="text-xs text-muted-foreground mt-1">
                (capped at max HP)
              </p>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold mb-2">Summary</h3>
          <RestSummary items={summaryItems} />
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="outline" className="flex-1" onClick={() => setStep("select")}>
            Back
          </Button>
          <Button className="flex-1" onClick={handleApply}>
            Apply Rest
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold mb-1">Spend Hit Dice</h3>
        <p className="text-xs text-muted-foreground mb-3">
          CON modifier: {conMod >= 0 ? "+" : ""}{conMod} added to each die
        </p>
        {Object.keys(available).length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No hit dice remaining.
          </p>
        ) : (
          <div className="space-y-2">
            {Object.entries(available)
              .sort(([a], [b]) => Number(b) - Number(a))
              .map(([sizeStr, avail]) => {
                const size = Number(sizeStr);
                const cur = selected[size] ?? 0;
                return (
                  <div key={size} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <span className="font-medium">d{size}</span>
                      <span className="text-xs text-muted-foreground ml-2">
                        {avail} available
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => adjust(size, -1)}
                        disabled={cur === 0}
                        className={cn(
                          "h-7 w-7 rounded-md border flex items-center justify-center transition-colors",
                          cur === 0
                            ? "border-border text-muted-foreground/40"
                            : "border-border hover:bg-muted"
                        )}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center font-mono tabular-nums text-sm">{cur}</span>
                      <button
                        onClick={() => adjust(size, 1)}
                        disabled={cur >= avail}
                        className={cn(
                          "h-7 w-7 rounded-md border flex items-center justify-center transition-colors",
                          cur >= avail
                            ? "border-border text-muted-foreground/40"
                            : "border-border hover:bg-muted"
                        )}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      <Button
        className="w-full"
        disabled={totalSelected === 0}
        onClick={handleRoll}
      >
        <Dices className="h-4 w-4 mr-2" />
        Roll {totalSelected > 0 ? `${totalSelected} ${totalSelected === 1 ? "Die" : "Dice"}` : "Dice"}
      </Button>
      <Button variant="ghost" className="w-full" onClick={onDone}>
        Skip (no dice)
      </Button>
    </div>
  );
}
