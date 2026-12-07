"use client";

import { celebrate } from "@/lib/celebrate";
import { Circle, CircleCheck, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { cardVariants } from "@/components/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLessonStatus } from "@/hooks/use-learner";
import type { LessonRef } from "@/lib/progress/rules";
import { LESSON_XP } from "@/lib/progress/xp";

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
  const state = status?.state;
  // What the lesson was when this page first knew it: a lesson finished on an earlier visit is not
  // celebrated again.
  const firstState = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (state === undefined) return;
    if (firstState.current === undefined) {
      firstState.current = state;
      return;
    }
    if (state === "completed" && firstState.current !== "completed") {
      firstState.current = state;
      celebrate();
    }
  }, [state]);

  return (
    <div role="status" className="min-h-24">
      {/* Saved progress is read after the first render. */}
      {status === undefined && <Skeleton className="h-24 rounded-3xl" />}
      {status?.state === "completed" ? (
        <div className="group flex items-center gap-4 rounded-3xl border border-success/40 bg-success/10 p-5 shadow-soft">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-warning/15">
            <Trophy aria-hidden="true" className="icon-wiggle size-8 text-warning" />
          </span>
          <div>
            <p className="font-heading text-lg font-semibold">
              {t("completed", { xp: LESSON_XP })}
            </p>
            <p className="text-sm text-muted-foreground">
              {status.quizPerfect ? t("perfect") : t("retake")}
            </p>
          </div>
        </div>
      ) : (
        status && (
          <div className={cardVariants({ padding: "compact" })}>
            <p className="mb-2 font-medium">{t("toFinish", { xp: LESSON_XP })}</p>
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
