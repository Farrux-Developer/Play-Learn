"use client";

import { BookCheck, Flame, Star, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { cardVariants } from "@/components/card";
import { ProgressBar } from "@/components/progress/progress-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { useLearnerStats } from "@/hooks/use-learner";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

type FigureProps = {
  icon: ReactNode;
  label: string;
  // Undefined until saved progress has been read.
  value: string | undefined;
};

function Figure({ icon, label, value }: FigureProps) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border bg-background p-3">
      <dt className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </dt>
      <dd className="font-heading text-xl font-semibold tabular-nums">
        {value ?? <Skeleton className="h-7 w-14" />}
      </dd>
    </div>
  );
}

// Level, XP, streak and finished lessons.
export function ProgressSummary() {
  const stats = useLearnerStats();
  // A placeholder until saved progress is read, so nothing jumps from zero.
  const show = (value: (known: NonNullable<typeof stats>) => string) =>
    stats ? value(stats) : undefined;
  const streakAtRisk = stats !== undefined && stats.streak.current > 0 && !stats.streak.activeToday;

  return (
    <section
      aria-labelledby="progress-title"
      className={cn(cardVariants(), "flex flex-col gap-4")}
    >
      <h2 id="progress-title" className="text-lg">
        Ваш прогресс
      </h2>
      {/* Four in a row only where the card has room for them: beside the crystal on the home page it
          has not, and the labels spilled out of their boxes. */}
      <div className="@container">
        <dl className="grid grid-cols-2 gap-3 @xl:grid-cols-4">
          <Figure
            icon={<Star aria-hidden="true" className="size-4 text-warning" />}
            label="Уровень"
            value={show((known) => String(known.level))}
          />
          <Figure
            icon={<Zap aria-hidden="true" className="size-4 text-ring" />}
            label="Опыт"
            value={show((known) => `${known.xp} XP`)}
          />
          <Figure
            icon={<Flame aria-hidden="true" className="size-4 text-warning" />}
            label="Серия"
            value={show((known) => plural(known.streak.current, ["день", "дня", "дней"]))}
          />
          <Figure
            icon={<BookCheck aria-hidden="true" className="size-4 text-success" />}
            label="Уроков пройдено"
            value={show((known) => String(known.completedLessons))}
          />
        </dl>
      </div>
      <div className="flex flex-col gap-2">
        <ProgressBar
          label="Опыт до следующего уровня"
          value={stats?.intoLevel ?? 0}
          max={stats?.levelSize ?? 100}
        />
        <p className="min-h-5 text-sm text-muted-foreground">
          {stats && `До уровня ${stats.level + 1} осталось ${stats.toNext} XP.`}
          {stats && stats.streak.longest > 0 && (
            <> Лучшая серия: {plural(stats.streak.longest, ["день", "дня", "дней"])}.</>
          )}
          {streakAtRisk && " Выполните сегодня хотя бы одно задание, чтобы не прервать серию."}
        </p>
      </div>
    </section>
  );
}
