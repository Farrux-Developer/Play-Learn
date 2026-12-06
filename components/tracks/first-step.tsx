"use client";

import { ArrowRight, Gamepad2, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { CourseLink } from "@/components/tracks/course-link";
import { buttonVariants } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { TASK_XP } from "@/lib/progress/xp";
import type { TrackStep } from "@/lib/tracks";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/store/progress-store";

// The one thing to do next on a track: its first task for a newcomer, a minute's work that brings
// the first XP, then the first task not yet solved, and the game once every task is. Each state has
// the same three lines, cut to one each (to two on a phone, with room kept for both), so that
// nothing moves when saved progress arrives.
export function FirstStep({ steps }: { steps: readonly TrackStep[] }) {
  const t = useTranslations("Tracks");
  const isHydrated = useHydrated(useProgressStore);
  const next = useProgressStore((state) =>
    isHydrated ? steps.findIndex((step) => !Object.hasOwn(state.completedTasks, step.taskId)) : 0,
  );
  const step = next >= 0 ? steps[next] : undefined;
  const isDone = next < 0;

  return (
    <div
      data-testid="first-step"
      data-step={isDone ? "done" : next === 0 ? "first" : "next"}
      className={cn(
        cardVariants({ surface: "glass", padding: "compact" }),
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-web-from to-ai-to text-white">
          {isDone ? (
            <Gamepad2 aria-hidden="true" className="size-5" />
          ) : (
            <Sparkles aria-hidden="true" className="size-5" />
          )}
        </span>
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-sm font-medium text-muted-foreground">
            {isDone ? t("doneStep") : next === 0 ? t("firstStep") : t("nextStep")}
          </p>
          <p className="line-clamp-2 min-h-14 font-heading text-lg font-semibold sm:line-clamp-1 sm:min-h-0">
            {isDone ? t("doneStepText") : step?.title}
          </p>
          <p className="line-clamp-2 min-h-10 text-sm font-medium text-muted-foreground sm:line-clamp-1 sm:min-h-0">
            {step
              ? `${t("stepFrom", { lesson: step.lessonTitle })} · ${t("stepReward", { xp: TASK_XP })}`
              : "\u00a0"}
          </p>
        </div>
      </div>
      <CourseLink
        href={step?.href ?? "/game"}
        className={cn(buttonVariants({ size: "touch" }), "shrink-0 gap-2 rounded-full px-5")}
      >
        {isDone ? t("doneStepAction") : next === 0 ? t("firstStepAction") : t("nextStepAction")}
        <ArrowRight aria-hidden="true" />
      </CourseLink>
    </div>
  );
}
