import { useTranslations } from "next-intl";
import type { Difficulty } from "@/content/schema";
import { cn } from "@/lib/utils";

const borders: Record<Difficulty, string> = {
  beginner: "border-success/50",
  intermediate: "border-primary",
  advanced: "border-warning/60",
  pro: "border-destructive/60",
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const t = useTranslations("Tracks.difficulty");

  return (
    <span
      className={cn(
        "w-fit rounded-full border px-3 py-0.5 text-sm font-medium",
        borders[difficulty],
      )}
    >
      {t(difficulty)}
    </span>
  );
}
