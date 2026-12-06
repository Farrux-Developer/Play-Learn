"use client";

import { useTranslations } from "next-intl";
import { ProgressBar } from "@/components/progress/progress-bar";
import { useHydrated } from "@/hooks/use-hydrated";
import { useProgressStore } from "@/store/progress-store";

type TrackProgressProps = {
  title: string;
  lessonIds: string[];
  // The bar's fill: the track's direction's gradient.
  fill?: string;
};

// How many of a track's lessons are finished.
export function TrackProgress({ title, lessonIds, fill }: TrackProgressProps) {
  const t = useTranslations("Tracks");
  const isHydrated = useHydrated(useProgressStore);
  const done = useProgressStore(
    (state) => lessonIds.filter((id) => Object.hasOwn(state.completedLessons, id)).length,
  );

  return (
    <div className="flex flex-col gap-1">
      <ProgressBar
        label={t("progressLabel", { title })}
        value={isHydrated ? done : 0}
        max={lessonIds.length}
        fill={fill}
      />
      <p className="min-h-5 text-sm text-muted-foreground tabular-nums">
        {isHydrated && t("progress", { done, total: lessonIds.length })}
      </p>
    </div>
  );
}
