"use client";

import { useSessionStore } from "@/store/session-store";
import { ConditionBadge } from "@/components/condition-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Condition, CONDITIONS } from "@/domain/constants/conditions";
import { Minus, Plus } from "lucide-react";

export function ConditionsPanel() {
  const session = useSessionStore((s) => s.session);
  const toggleCondition = useSessionStore((s) => s.toggleCondition);
  const addExhaustion = useSessionStore((s) => s.addExhaustion);
  const removeExhaustion = useSessionStore((s) => s.removeExhaustion);

  if (!session) return null;

  const nonExhaustionConditions = CONDITIONS.filter((c) => c !== Condition.Exhaustion);

  return (
    <Card className="p-4 space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground">Conditions</h3>

      {/* Condition grid */}
      <div className="flex flex-wrap gap-1.5">
        {nonExhaustionConditions.map((condition) => (
          <ConditionBadge
            key={condition}
            condition={condition}
            active={session.conditions.includes(condition)}
            onClick={() => toggleCondition(condition)}
          />
        ))}
      </div>

      {/* Exhaustion level */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-sm font-medium">
          Exhaustion
          {session.exhaustionLevel > 0 && (
            <span className="ml-1 text-destructive font-bold">
              {session.exhaustionLevel}
            </span>
          )}
          {session.exhaustionLevel >= 6 && (
            <span className="ml-1 text-destructive text-xs">(Lethal)</span>
          )}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={removeExhaustion}
            disabled={session.exhaustionLevel <= 0}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <span className="w-6 text-center font-mono font-bold tabular-nums">
            {session.exhaustionLevel}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={addExhaustion}
            disabled={session.exhaustionLevel >= 6}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
