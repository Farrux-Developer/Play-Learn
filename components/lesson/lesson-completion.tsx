"use client";

import { Circle, CircleCheck, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLessonStatus } from "@/hooks/use-learner";
import type { LessonRef } from "@/lib/progress/rules";
import { LESSON_XP } from "@/lib/progress/xp";
import { cn } from "@/lib/utils";

function Requirement({ done, text }: { done: boolean; text: string }) {
  const t = useTranslations("Lesson.completion");

  return (
    <li className="flex items-center gap-2">
      {done ? (
        <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
      ) : (
        <Circle aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      )}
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

  return (
    <div role="status" className="min-h-24">
      {/* Saved progress is read after the first render. */}
      {status === undefined && <Skeleton className="h-24 rounded-xl" />}
      {status?.state === "completed" ? (
        <div
          className={cn(
            cardVariants({ surface: "glass", padding: "compact", direction: "backend" }),
            "flex items-center gap-4",
          )}
        >
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-game-from to-game-to text-game-foreground"
          >
            <Trophy className="size-6" />
          </span>
          <div>
            <p className="font-heading text-lg font-semibold">
              {t("completed", { xp: LESSON_XP })}
            </p>
            <p className="text-muted-foreground">
              {status.quizPerfect ? t("perfect") : t("retake")}
            </p>
          </div>
        </div>
      ) : (
        status && (
          <div
            className={cn(
              cardVariants({ surface: "glass", padding: "compact", direction: "game-dev" }),
              "flex items-start gap-4",
            )}
          >
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-game-from to-game-to text-game-foreground"
            >
              <Trophy className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-2">
              <p className="font-heading text-lg font-semibold">
                {t("toFinish", { xp: LESSON_XP })}
              </p>
              <ul className="flex flex-col gap-1.5">
                <Requirement
                  done={status.solvedTasks === status.totalTasks}
                  text={t("solveAll", { solved: status.solvedTasks, total: status.totalTasks })}
                />
                <Requirement done={status.quizPassed} text={t("passQuiz")} />
              </ul>
            </div>
          </div>
        )
      )}
    </div>
  );
}
