"use client";

import { Flame, Star } from "lucide-react";
import { useLearnerStats } from "@/hooks/use-learner";
import { plural } from "@/lib/plural";

// Level, XP and streak in the page header.
export function ProgressBadge() {
  const stats = useLearnerStats();

  return (
    <p className="flex min-h-5 items-center gap-3 text-sm font-medium tabular-nums">
      {stats && (
        <>
          <span className="flex items-center gap-1">
            <Star aria-hidden="true" className="size-4 text-warning" />
            <span className="sr-only">Уровень </span>
            <span aria-hidden="true">Ур.</span> {stats.level}
          </span>
          <span>{stats.xp} XP</span>
          <span className="flex items-center gap-1">
            <Flame aria-hidden="true" className="size-4 text-warning" />
            <span className="sr-only">
              Серия: {plural(stats.streak.current, ["день", "дня", "дней"])}
            </span>
            <span aria-hidden="true">{stats.streak.current}</span>
          </span>
        </>
      )}
    </p>
  );
}
