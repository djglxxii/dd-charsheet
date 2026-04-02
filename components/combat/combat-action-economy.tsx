"use client";

import { useSessionStore } from "@/store/session-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RotateCcw } from "lucide-react";

function BigActionButton({
  label,
  used,
  onClick,
}: {
  label: string;
  used: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 flex flex-col items-center justify-center gap-1.5 py-4 rounded-xl transition-all",
        "active:scale-95 select-none",
        used
          ? "bg-muted/50 text-muted-foreground"
          : "bg-red-500/15 text-red-400 border border-red-500/20"
      )}
    >
      <div
        className={cn(
          "h-4 w-4 rounded-full border-2 transition-colors",
          used
            ? "bg-muted-foreground/30 border-muted-foreground/30"
            : "bg-red-400 border-red-400"
        )}
      />
      <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
    </button>
  );
}

export function CombatActionEconomy() {
  const session = useSessionStore((s) => s.session);
  const useAction = useSessionStore((s) => s.useAction);
  const resetActionEconomy = useSessionStore((s) => s.resetActionEconomy);

  if (!session) return null;

  const { actionUsed, bonusActionUsed, reactionUsed } = session.actionEconomy;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <BigActionButton label="Action" used={actionUsed} onClick={() => useAction("action")} />
        <BigActionButton label="Bonus" used={bonusActionUsed} onClick={() => useAction("bonusAction")} />
        <BigActionButton label="Reaction" used={reactionUsed} onClick={() => useAction("reaction")} />
      </div>
      <Button variant="outline" size="sm" className="w-full" onClick={resetActionEconomy}>
        <RotateCcw className="h-3.5 w-3.5 mr-1" />
        New Turn
      </Button>
    </div>
  );
}
