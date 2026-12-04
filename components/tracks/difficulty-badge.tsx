import type { Difficulty } from "@/content/schema";
import { cn } from "@/lib/utils";

const looks: Record<Difficulty, { label: string; className: string }> = {
  beginner: { label: "Для начинающих", className: "border-success/50" },
  intermediate: { label: "Средний уровень", className: "border-primary" },
  advanced: { label: "Продвинутый уровень", className: "border-warning/60" },
  pro: { label: "Профессионал", className: "border-destructive/60" },
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const { label, className } = looks[difficulty];

  return (
    <span className={cn("w-fit rounded-full border px-3 py-0.5 text-xs font-medium", className)}>
      {label}
    </span>
  );
}
