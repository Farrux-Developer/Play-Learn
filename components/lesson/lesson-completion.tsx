"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { cardVariants } from "@/components/card";
import { StatusShape } from "@/components/games/status-shape";
import { Khatam } from "@/components/khatam";
import { Skeleton } from "@/components/ui/skeleton";
import { useLessonStatus } from "@/hooks/use-learner";
import type { LessonRef } from "@/lib/progress/rules";
import { cn } from "@/lib/utils";

function Requirement({ done, text }: { done: boolean; text: string }) {
  const t = useTranslations("Lesson.completion");

  return (
    <li className="flex items-center gap-2">
      <StatusShape status={done ? "ok" : "pending"} />
      <span>
        <span className="sr-only">{done ? t("done") : t("left")}: </span>
        {text}
      </span>
    </li>
  );
}

// What is left to finish the lesson, or the news that it is finished.
export function LessonCompletion({ lesson }: { lesson: LessonRef }) {
  const t = useTranslations("Lesson.completion");
  const status = useLessonStatus(lesson);
  const state = status?.state;
  // What the lesson was when this page first knew it: a lesson finished on an earlier visit is not
  // won again. One finished now is the win moment: its tile is laid (`tile-lay`, app/globals.css).
  const [firstState, setFirstState] = useState<string | undefined>(undefined);
  if (state !== undefined && firstState === undefined) setFirstState(state);
  const isWonNow = state === "completed" && firstState !== undefined && firstState !== "completed";

  return (
    <div role="status" className="min-h-24">
      {/* Saved progress is read after the first render. */}
      {status === undefined && <Skeleton className="h-24 rounded-tile" />}
      {status?.state === "completed" ? (
        // The win moment: a tile with the direction's band, and the khatam in gilt, one of the
        // three places the mark appears. The shape and the word say it is done.
        <div
          className={cn(
            cardVariants({ surface: "band" }),
            "flex items-center gap-5",
            isWonNow && "tile-lay",
          )}
        >
          <Khatam variant="solid" className="size-12 shrink-0 text-gilt sm:size-14" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="flex items-center gap-2 text-label text-muted-foreground uppercase">
              <StatusShape status="ok" />
              {t("done")}
            </p>
            <p className="font-heading text-heading">{t("completed")}</p>
            <p className="text-sm text-muted-foreground">
              {status.quizPerfect ? t("perfect") : t("retake")}
            </p>
          </div>
        </div>
      ) : (
        status && (
          <div className={cardVariants({ padding: "compact" })}>
            <p className="mb-2 font-medium">{t("toFinish")}</p>
            <ul className="flex flex-col gap-1 text-sm">
              <Requirement
                done={status.solvedTasks === status.totalTasks}
                text={t("solveAll", { solved: status.solvedTasks, total: status.totalTasks })}
              />
              <Requirement done={status.quizPassed} text={t("passQuiz")} />
            </ul>
          </div>
        )
      )}
    </div>
  );
}
