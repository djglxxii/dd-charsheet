"use client";

import { useState } from "react";
import type { Feature } from "@/domain/models/character";
import { useSessionStore } from "@/store/session-store";
import { useCharacterStore } from "@/store/character-store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Star, ChevronDown, ChevronUp, RefreshCw, Minus, Plus } from "lucide-react";

const RECHARGE_LABELS: Record<string, string> = {
  shortRest: "Short Rest",
  longRest: "Long Rest",
  dawn: "Dawn",
};

interface FeatureListProps {
  features: Feature[];
  characterId: string;
}

export function FeatureList({ features, characterId }: FeatureListProps) {
  const session = useSessionStore((s) => s.session);
  const useFeature = useSessionStore((s) => s.useFeature);
  const restoreFeature = useSessionStore((s) => s.restoreFeature);
  const updateCharacter = useCharacterStore((s) => s.updateCharacter);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!session) return null;

  if (features.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        No features
      </p>
    );
  }

  const toggleFavorite = async (feature: Feature) => {
    const updated = features.map((f) =>
      f.id === feature.id ? { ...f, favorite: !f.favorite } : f
    );
    await updateCharacter(characterId, { features: updated });
  };

  // Sort: favorites first, then alphabetically
  const sorted = [...features].sort((a, b) => {
    if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="space-y-1.5">
      {sorted.map((feature) => {
        const usedCount = session.usedFeatures[feature.id] ?? 0;
        const maxUses = feature.usesMax;
        const remaining = maxUses !== undefined ? maxUses - usedCount : null;
        const canUse = remaining === null || remaining > 0;
        const isExpanded = expandedId === feature.id;

        return (
          <Card key={feature.id} className="overflow-hidden">
            {/* Header row */}
            <div
              className="flex items-center gap-2 p-2.5 cursor-pointer"
              onClick={() => setExpandedId(isExpanded ? null : feature.id)}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm font-medium">{feature.name}</span>
                  {feature.rechargeOn && (
                    <Badge variant="outline" className="text-[10px] px-1 py-0">
                      <RefreshCw className="h-2.5 w-2.5 mr-0.5" />
                      {RECHARGE_LABELS[feature.rechargeOn]}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{feature.source}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {/* Usage counter */}
                {maxUses !== undefined && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        restoreFeature(feature.id);
                      }}
                      disabled={usedCount === 0}
                      className="p-1 rounded text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
                      aria-label="Restore use"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <span
                      className={cn(
                        "text-sm font-semibold tabular-nums w-10 text-center",
                        remaining === 0 ? "text-muted-foreground/50" : "text-foreground"
                      )}
                    >
                      {remaining}/{maxUses}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        useFeature(feature.id);
                      }}
                      disabled={!canUse}
                      className="p-1 rounded text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
                      aria-label="Use feature"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(feature);
                  }}
                  className={cn(
                    "p-1 rounded transition-colors",
                    feature.favorite
                      ? "text-yellow-400"
                      : "text-muted-foreground/30 hover:text-yellow-400/60"
                  )}
                  aria-label={feature.favorite ? "Unfavorite" : "Favorite"}
                >
                  <Star className="h-3.5 w-3.5" fill={feature.favorite ? "currentColor" : "none"} />
                </button>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </div>

            {/* Expanded detail */}
            {isExpanded && (
              <div className="px-2.5 pb-2.5 space-y-2 border-t border-border/50">
                {feature.description && (
                  <p className="text-xs text-muted-foreground leading-relaxed pt-2">
                    {feature.description}
                  </p>
                )}
                {maxUses !== undefined && (
                  <Button
                    size="sm"
                    variant={canUse ? "default" : "outline"}
                    disabled={!canUse}
                    onClick={() => useFeature(feature.id)}
                    className="text-xs"
                  >
                    Use ({remaining} remaining)
                  </Button>
                )}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
