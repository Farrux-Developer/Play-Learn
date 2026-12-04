"use client";

import { ProgressBar } from "@/components/progress/progress-bar";
import { useHydrated } from "@/hooks/use-hydrated";
import { useProgressStore } from "@/store/progress-store";

type TrackProgressProps = {
  title: string;
  lessonIds: string[];
};

// How many of a track's lessons are finished.
export function TrackProgress({ title, lessonIds }: TrackProgressProps) {
  const isHydrated = useHydrated(useProgressStore);
  const done = useProgressStore(
    (state) => lessonIds.filter((id) => Object.hasOwn(state.completedLessons, id)).length,
  );

  return (
    <div className="flex flex-col gap-1">
      <ProgressBar
        label={`Пройдено уроков в треке «${title}»`}
        value={isHydrated ? done : 0}
        max={lessonIds.length}
      />
      <p className="min-h-5 text-sm text-muted-foreground tabular-nums">
        {isHydrated && `Пройдено ${done} из ${lessonIds.length}`}
      </p>
    </div>
  );
}
