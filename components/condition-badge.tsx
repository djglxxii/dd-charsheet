import { Badge } from "@/components/ui/badge";
import type { Condition } from "@/domain/constants/conditions";
import { cn } from "@/lib/utils";

interface ConditionBadgeProps {
  condition: Condition;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

export function ConditionBadge({ condition, active, onClick, className }: ConditionBadgeProps) {
  const label = condition.charAt(0).toUpperCase() + condition.slice(1);

  return (
    <Badge
      variant={active ? "default" : "outline"}
      className={cn(
        "cursor-pointer select-none transition-colors",
        active && "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        className
      )}
      onClick={onClick}
    >
      {label}
    </Badge>
  );
}
