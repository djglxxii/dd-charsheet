import { cn } from "@/lib/utils";

interface StatBlockProps {
  label: string;
  score: number;
  modifier: number;
  className?: string;
}

function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function StatBlock({ label, score, modifier, className }: StatBlockProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-lg border border-border bg-card p-2 min-w-[60px]",
        className
      )}
    >
      <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="text-xl font-bold tabular-nums">
        {formatModifier(modifier)}
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">{score}</span>
    </div>
  );
}
