"use client";

import { CircleCheck, Sparkles } from "lucide-react";
import { useWorldLevelStates } from "@/hooks/use-learner";

type Labels = { won: string; next: string };

// A level's state on the map: won, or the one to take next. Nothing until saved progress has
// been read, in a row of fixed height, so the card does not grow when it appears. The words come
// from the page: the map hands no namespace to the browser.
export function MapLevelState({
  levelIds,
  index,
  labels,
}: {
  levelIds: readonly string[];
  index: number;
  labels: Labels;
}) {
  const state = useWorldLevelStates(levelIds)?.[index];

  return (
    <span className="flex min-h-6 shrink-0 items-center text-sm">
      {state === "won" && (
        <span className="flex items-center gap-1 font-medium text-success">
          <CircleCheck aria-hidden="true" className="size-4" />
          {labels.won}
        </span>
      )}
      {state === "next" && (
        <span className="flex items-center gap-1 rounded-full border border-primary px-2 font-medium">
          <Sparkles aria-hidden="true" className="size-4" />
          {labels.next}
        </span>
      )}
    </span>
  );
}

// On a reference lesson: the level made of it has been won.
export function LevelWonMark({ levelId, label }: { levelId: string; label: string }) {
  const isWon = useWorldLevelStates([levelId])?.[0] === "won";

  return isWon ? (
    <span className="flex items-center gap-1 text-sm font-medium text-success">
      <CircleCheck aria-hidden="true" className="size-4" />
      {label}
    </span>
  ) : null;
}
