import { Badge, type BadgeVariant } from "@/components/ui/badge";
import type { Difficulty } from "@/types/content";

export interface DifficultyBadgeProps {
  difficulty: Difficulty;
  size?: "sm" | "md";
  className?: string;
}

const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; variant: BadgeVariant }
> = {
  easy: { label: "Easy", variant: "mint" },
  medium: { label: "Medium", variant: "yellow" },
  hard: { label: "Hard", variant: "coral" },
};

/**
 * Accessible difficulty label using verified high-contrast brand tints.
 */
export function DifficultyBadge({
  difficulty,
  size = "sm",
  className,
}: DifficultyBadgeProps) {
  const meta = DIFFICULTY_META[difficulty];

  return (
    <Badge variant={meta.variant} size={size} className={className}>
      {meta.label}
    </Badge>
  );
}
