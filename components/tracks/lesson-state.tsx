"use client";

import { CircleCheck, CircleDashed } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLessonStatus } from "@/hooks/use-learner";
import type { LessonRef } from "@/lib/progress/rules";

// A lesson's state in lists and headings: finished, or how far along.
export function LessonState({ lesson }: { lesson: LessonRef }) {
  const t = useTranslations("Tracks");
  const status = useLessonStatus(lesson);

  return (
    <span className="flex min-h-5 shrink-0 items-center gap-1 text-sm">
      {status?.state === "completed" && (
        <span className="flex items-center gap-1 font-medium text-success">
          <CircleCheck aria-hidden="true" className="size-4" />
          {t("completed")}
        </span>
      )}
      {status?.state === "started" && (
        <span className="flex items-center gap-1 text-warning">
          <CircleDashed aria-hidden="true" className="size-4" />
          {t("started", { solved: status.solvedTasks, total: status.totalTasks })}
        </span>
      )}
    </span>
  );
}
