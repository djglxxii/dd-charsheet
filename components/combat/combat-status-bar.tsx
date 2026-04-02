"use client";

import { useSessionStore } from "@/store/session-store";
import type { DerivedValue } from "@/domain/rules/derived-stats";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Shield, Heart, Focus } from "lucide-react";

interface CombatStatusBarProps {
  ac: number;
  maxHp: number;
  concentrationSpell?: string;
}

export function CombatStatusBar({ ac, maxHp, concentrationSpell }: CombatStatusBarProps) {
  const session = useSessionStore((s) => s.session);

  if (!session) return null;

  const isBloodied = session.currentHp > 0 && session.currentHp <= Math.floor(maxHp / 2);
  const isDying = session.currentHp <= 0;

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-card border-b border-border">
      {/* AC */}
      <div className="flex items-center gap-1">
        <Shield className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="font-bold tabular-nums text-sm">{ac}</span>
      </div>

      {/* HP */}
      <div className="flex items-center gap-1">
        <Heart
          className={cn(
            "h-3.5 w-3.5",
            isDying && "text-destructive",
            isBloodied && "text-orange-500",
            !isDying && !isBloodied && "text-emerald-500"
          )}
        />
        <span
          className={cn(
            "font-bold tabular-nums text-sm",
            isDying && "text-destructive",
            isBloodied && "text-orange-500"
          )}
        >
          {session.currentHp}/{maxHp}
        </span>
        {session.tempHp > 0 && (
          <span className="text-xs text-blue-400 font-medium">+{session.tempHp}</span>
        )}
      </div>

      {/* Concentration */}
      {session.concentrationSpellId && concentrationSpell && (
        <div className="flex items-center gap-1 text-purple-400">
          <Focus className="h-3 w-3" />
          <span className="text-xs truncate max-w-20">{concentrationSpell}</span>
        </div>
      )}

      {/* Active conditions */}
      <div className="flex-1 flex justify-end gap-1 overflow-hidden">
        {session.conditions.slice(0, 3).map((condition) => (
          <Badge key={condition} variant="destructive" className="text-[10px] px-1.5 py-0">
            {condition}
          </Badge>
        ))}
        {session.conditions.length > 3 && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
            +{session.conditions.length - 3}
          </Badge>
        )}
      </div>
    </div>
  );
}
