"use client";

import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export interface SummaryItem {
  label: string;
  before: string | number;
  after: string | number;
}

interface RestSummaryProps {
  items: SummaryItem[];
  className?: string;
}

export function RestSummary({ items, className }: RestSummaryProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {items.map((item, i) => {
        const changed = String(item.before) !== String(item.after);
        const improved =
          typeof item.before === "number" &&
          typeof item.after === "number" &&
          item.after > item.before;

        return (
          <div key={i} className="flex items-center justify-between text-sm py-1 border-b border-border last:border-0">
            <span className="text-muted-foreground">{item.label}</span>
            <div className="flex items-center gap-1.5 font-mono tabular-nums">
              {changed ? (
                <>
                  <span className="text-muted-foreground">{item.before}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className={cn("font-semibold", improved ? "text-green-400" : "text-foreground")}>
                    {item.after}
                  </span>
                  {improved ? (
                    <TrendingUp className="h-3 w-3 text-green-400" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-muted-foreground" />
                  )}
                </>
              ) : (
                <>
                  <span>{item.before}</span>
                  <Minus className="h-3 w-3 text-muted-foreground" />
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
