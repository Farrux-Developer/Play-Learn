"use client";

import { useTranslations } from "next-intl";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/store/progress-store";

type TrackTilesProps = {
  title: string;
  // The ids of the track's lessons, module by module.
  modules: readonly (readonly string[])[];
};

// A track's progress as tilework (docs/superpowers/specs/2026-12-11-redesign-design.md, section 8):
// one tile per lesson, an outline until the lesson is finished, then a glazed tile in the
// direction's colour, with a little more room between modules. The words under it say the same
// for whoever does not see the tiles. Until saved progress is read every tile is an outline and
// the words wait, so nothing shows a zero first.
export function TrackTiles({ title, modules }: TrackTilesProps) {
  const t = useTranslations("Tracks");
  const isHydrated = useHydrated(useProgressStore);
  const completed = useProgressStore((state) => state.completedLessons);
  const isDone = (id: string) => isHydrated && Object.hasOwn(completed, id);
  const ids = modules.flat();
  const done = ids.filter(isDone).length;

  return (
    <div className="flex flex-col gap-2">
      <div
        role="progressbar"
        aria-label={t("progressLabel", { title })}
        aria-valuemin={0}
        aria-valuemax={ids.length}
        aria-valuenow={done}
        className="flex flex-wrap items-center gap-x-3 gap-y-2"
      >
        {modules.map((lessons, index) => (
          <span key={index} className="flex gap-1">
            {lessons.map((id) => (
              <span
                key={id}
                data-done={isDone(id)}
                className={cn(
                  "size-3.5 rounded-xs border",
                  isDone(id) ? "border-dir-ink bg-dir shadow-glaze" : "border-muted-foreground",
                )}
              />
            ))}
          </span>
        ))}
      </div>
      <p className="min-h-5 text-sm text-muted-foreground tabular-nums">
        {isHydrated && t("progress", { done, total: ids.length })}
      </p>
    </div>
  );
}
