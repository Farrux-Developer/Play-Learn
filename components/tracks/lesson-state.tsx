"use client";

import { useTranslations } from "next-intl";
import { StatusShape } from "@/components/games/status-shape";
import { useLessonStatus } from "@/hooks/use-learner";
import type { LessonRef } from "@/lib/progress/rules";

// A lesson's state in lists and headings, as a shape and a word, never colour alone: ● finished,
// ▲ begun (how many tasks are solved), ○ not begun. Nothing until saved progress is read, in a box
// that keeps its height.
export function LessonState({ lesson }: { lesson: LessonRef }) {
  const t = useTranslations("Tracks");
  const status = useLessonStatus(lesson);

  return (
    <span className="flex min-h-5 shrink-0 items-center gap-1.5 text-sm" data-state={status?.state}>
      {status?.state === "completed" && (
        <>
          <StatusShape status="ok" />
          <span className="font-medium">{t("completed")}</span>
        </>
      )}
      {status?.state === "started" && (
        <>
          <StatusShape status="check" />
          <span className="tabular-nums">
            {t("started", { solved: status.solvedTasks, total: status.totalTasks })}
          </span>
        </>
      )}
      {status?.state === "new" && (
        <>
          <StatusShape status="pending" />
          <span className="text-muted-foreground">{t("notStarted")}</span>
        </>
      )}
    </span>
  );
}
