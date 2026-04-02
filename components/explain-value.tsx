"use client";

import { useState } from "react";
import type { DerivedValue } from "@/domain/rules/derived-stats";
import { cn } from "@/lib/utils";

interface ExplainValueProps {
  derivedValue: DerivedValue;
  children: React.ReactNode;
  className?: string;
}

export function ExplainValue({ derivedValue, children, className }: ExplainValueProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("relative", className)}>
      <div
        onClick={() => setOpen(!open)}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && setOpen(!open)}
      >
        {children}
      </div>
      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          {/* Popover */}
          <div className="absolute z-50 top-full left-1/2 -translate-x-1/2 mt-2 w-48 rounded-lg border border-border bg-popover p-3 shadow-lg text-sm">
            <div className="space-y-1">
              {derivedValue.sources.map((source, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-muted-foreground">{source.label}</span>
                  <span className="font-mono tabular-nums">
                    {source.value >= 0 ? `+${source.value}` : source.value}
                  </span>
                </div>
              ))}
              <div className="border-t border-border pt-1 mt-1 flex justify-between font-medium">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {derivedValue.value}
                </span>
              </div>
              {derivedValue.overridden && (
                <p className="text-xs text-muted-foreground italic pt-1">
                  Manually overridden
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
