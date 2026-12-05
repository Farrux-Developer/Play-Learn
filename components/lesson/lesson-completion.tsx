"use client";

import { Circle, CircleCheck, Trophy } from "lucide-react";
import { cardVariants } from "@/components/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLessonStatus } from "@/hooks/use-learner";
import type { LessonRef } from "@/lib/progress/rules";
import { LESSON_XP } from "@/lib/progress/xp";

function Requirement({ done, text }: { done: boolean; text: string }) {
  return (
    <li className="flex items-center gap-2">
      {done ? (
        <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
      ) : (
        <Circle aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      )}
      <span>
        <span className="sr-only">{done ? "Выполнено: " : "Осталось: "}</span>
        {text}
      </span>
    </li>
  );
}

// What is left to finish the lesson, or the news that it is finished.
export function LessonCompletion({ lesson }: { lesson: LessonRef }) {
  const status = useLessonStatus(lesson);

  return (
    <div role="status" className="min-h-24">
      {/* Saved progress is read after the first render. */}
      {status === undefined && <Skeleton className="h-24 rounded-xl" />}
      {status?.state === "completed" ? (
        <div className="flex items-center gap-3 rounded-xl border border-success/40 bg-success/10 p-4">
          <Trophy aria-hidden="true" className="size-8 shrink-0 text-warning" />
          <div>
            <p className="font-heading text-lg font-semibold">Урок пройден! +{LESSON_XP} XP</p>
            <p className="text-sm text-muted-foreground">
              {status.quizPerfect
                ? "Тест сдан без ошибок — отличная работа."
                : "Тест можно пройти ещё раз: за ответы без ошибок даётся бонус."}
            </p>
          </div>
        </div>
      ) : (
        status && (
          <div className={cardVariants({ padding: "compact" })}>
            <p className="mb-2 font-medium">Чтобы пройти урок и получить +{LESSON_XP} XP:</p>
            <ul className="flex flex-col gap-1 text-sm">
              <Requirement
                done={status.solvedTasks === status.totalTasks}
                text={`решить все задания (сейчас ${status.solvedTasks} из ${status.totalTasks})`}
              />
              <Requirement done={status.quizPassed} text="сдать тест: не меньше 4 верных из 5" />
            </ul>
          </div>
        )
      )}
    </div>
  );
}
