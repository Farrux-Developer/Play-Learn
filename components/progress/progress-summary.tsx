"use client";

import { BookCheck, Gamepad2, Map as MapIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cardVariants } from "@/components/card";
import { ProgressBar } from "@/components/progress/progress-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { useDoneCounts } from "@/hooks/use-learner";
import { cn } from "@/lib/utils";

type FigureProps = {
  icon: ReactNode;
  label: string;
  // Undefined until saved progress has been read.
  value: string | undefined;
};

// One figure: what it counts, in words beside a quiet icon (the icons are not status, so they take
// no status colour), and how many of all there are, in tabular digits.
function Figure({ icon, label, value }: FigureProps) {
  return (
    <div className="flex flex-col gap-2 rounded-tile border bg-background p-3 sm:p-4">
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

type ProgressSummaryProps = {
  // How many lessons and levels of the worlds the course has.
  totals: { lessons: number; levels: number };
  // The ids of the stages of the islands' games that are kept as progress.
  stageIds: readonly string[];
};

// What the learner has done: lessons, levels of the worlds and stages of the islands' games, each
// out of all there are.
export function ProgressSummary({ totals, stageIds }: ProgressSummaryProps) {
  const t = useTranslations("Progress");
  const done = useDoneCounts(stageIds);
  // A placeholder until saved progress is read, so nothing jumps from zero.
  const show = (count: (known: NonNullable<typeof done>) => number, total: number) =>
    done ? t("ofTotal", { done: Math.min(count(done), total), total }) : undefined;

  return (
    <section aria-labelledby="progress-title" className={cn(cardVariants(), "flex flex-col gap-4")}>
      <h2 id="progress-title" className="text-heading">
        {t("title")}
      </h2>
      <div className="@container">
        <dl className="grid grid-cols-1 gap-3 @md:grid-cols-3">
          <Figure
            icon={<BookCheck aria-hidden="true" className="size-4" />}
            label={t("lessonsLabel")}
            value={show((known) => known.lessons, totals.lessons)}
          />
          <Figure
            icon={<MapIcon aria-hidden="true" className="size-4" />}
            label={t("levelsLabel")}
            value={show((known) => known.levels, totals.levels)}
          />
          <Figure
            icon={<Gamepad2 aria-hidden="true" className="size-4" />}
            label={t("stagesLabel")}
            value={show((known) => known.stages, stageIds.length)}
          />
        </dl>
      </div>
      <div className="flex flex-col gap-2">
        <ProgressBar
          label={t("lessonsBar")}
          value={Math.min(done?.lessons ?? 0, totals.lessons)}
          max={totals.lessons}
        />
        <p className="min-h-5 text-sm text-muted-foreground">
          {done && done.lessons + done.levels + done.stages === 0 && t("empty")}
        </p>
      </div>
    </section>
  );
}
