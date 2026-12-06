"use client";

import { Check, CodeXml, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { AnswerTaskBody } from "@/components/lesson/answer-task";
import { CodeTaskBody } from "@/components/lesson/code-task";
import { RichText } from "@/components/lesson/rich-text";
import { WebTaskBody } from "@/components/lesson/web-task";
import type { Task } from "@/content/schema";
import type { LessonRef } from "@/lib/progress/rules";
import { TASK_XP } from "@/lib/progress/xp";
import { taskAnchor } from "@/lib/tracks";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/store/progress-store";

function Body({ task, onSolve }: { task: Task; onSolve: () => void }) {
  switch (task.type) {
    case "code":
    case "sql":
      return <CodeTaskBody task={task} onSolve={onSolve} />;
    case "web":
      return <WebTaskBody task={task} onSolve={onSolve} />;
    default:
      return <AnswerTaskBody task={task} onSolve={onSolve} />;
  }
}

type TaskCardProps = {
  lesson: LessonRef;
  task: Task;
  // The task's place in the lesson, counted from 1.
  number: number;
};

export function TaskCard({ lesson, task, number }: TaskCardProps) {
  const t = useTranslations("Lesson.task");
  const isSolved = useProgressStore((state) => Object.hasOwn(state.completedTasks, task.id));
  const solveTask = useProgressStore((state) => state.solveTask);
  // An address can lead here: a track's first step does.
  const titleId = taskAnchor(task);

  return (
    <section
      aria-labelledby={titleId}
      className={cn(cardVariants({ surface: "glass" }), "flex scroll-mt-24 flex-col gap-4")}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {/* A tile in the course's colours, green once the task is solved. */}
          <span
            aria-hidden="true"
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br font-heading font-bold text-white",
              isSolved ? "from-backend-from to-backend-to" : "from-web-from to-ai-to",
            )}
          >
            {isSolved ? <Check className="size-5" /> : <CodeXml className="size-5" />}
          </span>
          <h3 id={titleId} className="text-subhead text-balance">
            {t("title", { number, title: task.title })}
          </h3>
        </div>
        {isSolved ? (
          <p className="flex items-center gap-1.5 rounded-full border border-success/50 bg-card px-3 py-1 text-sm font-semibold text-success">
            <Check aria-hidden="true" className="size-4" />
            {t("solved", { xp: TASK_XP })}
          </p>
        ) : (
          <p className="flex items-center gap-1.5 rounded-full border border-game/60 bg-card px-3 py-1 text-sm font-semibold text-game-ink">
            <Sparkles aria-hidden="true" className="size-4" />
            {t("reward", { xp: TASK_XP })}
          </p>
        )}
      </div>
      <RichText text={task.prompt} />
      <Body
        task={task}
        onSolve={() => {
          solveTask(lesson, task.id);
        }}
      />
    </section>
  );
}
