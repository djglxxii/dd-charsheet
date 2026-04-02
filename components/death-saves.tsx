"use client";

import { useState } from "react";
import { useSessionStore } from "@/store/session-store";
import { useDiceStore } from "@/store/dice-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Skull, Heart } from "lucide-react";

function SaveCircle({
  filled,
  type,
  onClick,
}: {
  filled: boolean;
  type: "success" | "failure";
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "h-6 w-6 rounded-full border-2 transition-colors",
        type === "success" && filled && "bg-emerald-500 border-emerald-500",
        type === "success" && !filled && "border-emerald-500/40",
        type === "failure" && filled && "bg-destructive border-destructive",
        type === "failure" && !filled && "border-destructive/40"
      )}
    />
  );
}

export function DeathSaves() {
  const session = useSessionStore((s) => s.session);
  const rollDeathSave = useSessionStore((s) => s.rollDeathSave);
  const diceRoll = useDiceStore((s) => s.roll);
  const [lastResult, setLastResult] = useState<{
    roll: number;
    outcome: string;
  } | null>(null);

  if (!session) return null;

  const { successes, failures } = session.deathSaves;

  const handleRoll = () => {
    const diceResult = diceRoll({ sides: 20, label: "Death Save" });
    const saveResult = rollDeathSave(diceResult.natural);
    if (saveResult) {
      setLastResult({ roll: diceResult.natural, outcome: saveResult.outcome });
    }
  };

  // Manual toggle: cycle successes/failures
  const handleToggleSuccess = (index: number) => {
    // This is a simplified manual override — set successes directly
    const newSuccesses = index < successes ? index : index + 1;
    // We need direct session mutation for manual override
    const store = useSessionStore.getState();
    if (store.session) {
      useSessionStore.setState({
        session: {
          ...store.session,
          deathSaves: { ...store.session.deathSaves, successes: newSuccesses },
        },
      });
    }
  };

  const handleToggleFailure = (index: number) => {
    const newFailures = index < failures ? index : index + 1;
    const store = useSessionStore.getState();
    if (store.session) {
      useSessionStore.setState({
        session: {
          ...store.session,
          deathSaves: { ...store.session.deathSaves, failures: newFailures },
        },
      });
    }
  };

  const isStable = successes >= 3;
  const isDead = failures >= 3;

  return (
    <div className="space-y-3">
      {/* Status message */}
      {isStable && (
        <div className="text-center py-2 rounded-md bg-emerald-500/10 text-emerald-500 text-sm font-medium">
          <Heart className="h-4 w-4 inline mr-1" /> Stabilized
        </div>
      )}
      {isDead && (
        <div className="text-center py-2 rounded-md bg-destructive/10 text-destructive text-sm font-medium">
          <Skull className="h-4 w-4 inline mr-1" /> Dead
        </div>
      )}

      {/* Save circles */}
      <div className="flex items-center justify-center gap-6">
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Successes</span>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <SaveCircle
                key={i}
                filled={i < successes}
                type="success"
                onClick={() => handleToggleSuccess(i)}
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Failures</span>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <SaveCircle
                key={i}
                filled={i < failures}
                type="failure"
                onClick={() => handleToggleFailure(i)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Roll result */}
      {lastResult && (
        <div className="text-center text-sm">
          <span className="text-muted-foreground">Rolled: </span>
          <span className={cn(
            "font-bold",
            lastResult.roll === 20 && "text-emerald-500",
            lastResult.roll === 1 && "text-destructive"
          )}>
            {lastResult.roll}
          </span>
          <span className="text-muted-foreground"> — </span>
          <span className="capitalize">{lastResult.outcome.replace("_", " ")}</span>
        </div>
      )}

      {/* Roll button */}
      {!isStable && !isDead && (
        <Button className="w-full" variant="outline" onClick={handleRoll}>
          <Skull className="h-4 w-4 mr-2" />
          Roll Death Save
        </Button>
      )}
    </div>
  );
}
