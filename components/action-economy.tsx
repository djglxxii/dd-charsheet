"use client";

import { useSessionStore } from "@/store/session-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { RotateCcw } from "lucide-react";

function ActionIndicator({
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
      aria-label={`${label}${used ? " (used)" : " (available)"}`}
      aria-pressed={used}
      className={cn(
        "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors",
        "active:scale-95",
        used
          ? "bg-muted text-muted-foreground"
          : "bg-primary/10 text-primary"
      )}
    >
      <div
        className={cn(
          "h-3 w-3 rounded-full border-2 transition-colors",
          used
            ? "bg-muted-foreground/30 border-muted-foreground/30"
            : "bg-primary border-primary"
        )}
      />
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

export function ActionEconomy() {
  const session = useSessionStore((s) => s.session);
  const useAction = useSessionStore((s) => s.useAction);
  const resetActionEconomy = useSessionStore((s) => s.resetActionEconomy);

  if (!session) return null;

  const { actionUsed, bonusActionUsed, reactionUsed } = session.actionEconomy;

  return (
    <Card className="p-3">
      <div className="flex items-center gap-2">
        <div className="flex gap-2 flex-1">
          <ActionIndicator
            label="Action"
            used={actionUsed}
            onClick={() => useAction("action")}
          />
          <ActionIndicator
            label="Bonus"
            used={bonusActionUsed}
            onClick={() => useAction("bonusAction")}
          />
          <ActionIndicator
            label="Reaction"
            used={reactionUsed}
            onClick={() => useAction("reaction")}
          />
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="shrink-0"
          onClick={resetActionEconomy}
        >
          <RotateCcw className="h-3.5 w-3.5 mr-1" />
          New Turn
        </Button>
      </div>
    </Card>
  );
}
