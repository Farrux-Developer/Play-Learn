import { useTranslations } from "next-intl";
import { Chip } from "@/components/chip";
import type { Difficulty } from "@/content/schema";
import { cn } from "@/lib/utils";

const levels: Record<Difficulty, number> = { beginner: 1, intermediate: 2, advanced: 3, pro: 4 };

// How hard a track is, as a chip: the word in label type on a muted fill, and a row of four small
// squares filled up to the level. Neutral on purpose: the status colours mean status and nothing
// else, and a "Pro" track is no error (docs/superpowers/specs/2026-12-11-redesign-design.md,
// "Components", Chips). The squares repeat the word, so they are decoration.
export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const t = useTranslations("Tracks.difficulty");
  const level = levels[difficulty];

  return (
    <Chip
      mark={
        <span aria-hidden="true" className="flex gap-0.5">
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={cn(
                "size-1.5 border",
                step <= level ? "border-foreground bg-foreground" : "border-muted-foreground",
              )}
            />
          ))}
        </span>
      }
    >
      {t(difficulty)}
    </Chip>
  );
}
