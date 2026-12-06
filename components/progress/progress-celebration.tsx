"use client";

import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { cardVariants } from "@/components/card";
import { useHydrated } from "@/hooks/use-hydrated";
import { type ProgressData, completionKeys } from "@/lib/progress/data";
import { rankForLevel } from "@/lib/progress/rank";
import { levelForXp, totalXp } from "@/lib/progress/xp";
import { directionPalette } from "@/lib/design-tokens";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/store/progress-store";

// How long the note of a new level stays.
const NOTE_MS = 5000;
// A change that adds more facts than one action can (a lesson finished with a flawless quiz on a
// new day adds four) came from elsewhere: another tab or device, merged in by synchronisation.
// It is not celebrated as if it had just been earned here.
const MOST_FACTS_PER_ACTION = 5;

function factCount(data: ProgressData): number {
  return (
    completionKeys.reduce((sum, key) => sum + Object.keys(data[key]).length, 0) +
    data.activeDays.length
  );
}

// Answers what the learner earns, on every page: a short sound for a task or a lesson (when sounds
// are on), and for a new level confetti, a sound and a note that says which level and rank. It
// starts listening once saved progress is read, so loading it celebrates nothing.
export function ProgressCelebration() {
  const t = useTranslations("Progress");
  const isHydrated = useHydrated(useProgressStore);
  const [level, setLevel] = useState<number | null>(null);

  useEffect(() => {
    if (!isHydrated) return;

    return useProgressStore.subscribe((state, previous) => {
      const added = factCount(state) - factCount(previous);
      if (added <= 0 || added > MOST_FACTS_PER_ACTION) return;

      const [before, after] = [levelForXp(totalXp(previous)), levelForXp(totalXp(state))];
      if (after > before) {
        setLevel(after);
        playSound("level");
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          void import("@/lib/confetti").then(({ burst }) => {
            burst(Object.values(directionPalette));
          });
        }
      } else if (
        Object.keys(state.completedLessons).length > Object.keys(previous.completedLessons).length
      ) {
        playSound("lesson");
      } else if (
        Object.keys(state.completedTasks).length > Object.keys(previous.completedTasks).length
      ) {
        playSound("task");
      }
    });
  }, [isHydrated]);

  useEffect(() => {
    if (level === null) return;
    const timer = setTimeout(() => {
      setLevel(null);
    }, NOTE_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [level]);

  return (
    // Always in the page, so that a screen reader hears the note when it appears.
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center"
    >
      {level !== null && (
        <p
          data-testid="level-up"
          className={cn(
            cardVariants({ surface: "glass", padding: "compact", direction: "ai" }),
            "pointer-events-auto flex animate-in items-center gap-3 shadow-float fade-in slide-in-from-bottom-4 motion-reduce:animate-none",
          )}
        >
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-full bg-linear-to-br from-ai-from to-web-from text-white"
          >
            <Sparkles className="size-5" />
          </span>
          <span className="flex flex-col">
            <span className="font-heading font-bold">{t("levelUp")}</span>
            <span className="text-muted-foreground">
              {t("levelUpText", { level, rank: t(`rank.${rankForLevel(level)}`) })}
            </span>
          </span>
        </p>
      )}
    </div>
  );
}
