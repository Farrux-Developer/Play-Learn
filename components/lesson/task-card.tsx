"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { AnswerTaskBody } from "@/components/lesson/answer-task";
import { CodeTaskBody } from "@/components/lesson/code-task";
import { RichText } from "@/components/lesson/rich-text";
import { WebTaskBody } from "@/components/lesson/web-task";
import type { Task } from "@/content/schema";
import type { LessonRef } from "@/lib/progress/rules";
import { TASK_XP } from "@/lib/progress/xp";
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
  const titleId = `${task.id}-title`;

  return (
    <section aria-labelledby={titleId} className={cn(cardVariants(), "flex flex-col gap-4")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={titleId} className="text-heading">
          {t("title", { number, title: task.title })}
        </h3>
        {isSolved ? (
          <p className="flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-sm font-medium text-success">
            <Check aria-hidden="true" className="size-4" />
            {t("solved", { xp: TASK_XP })}
          </p>
        ) : (
          <p className="rounded-full border px-3 py-1 text-sm text-muted-foreground">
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
