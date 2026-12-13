"use client";

import { ArrowRight } from "lucide-react";
import { StatusShape } from "@/components/games/status-shape";
import { useWorldLevelStates } from "@/hooks/use-learner";

type Labels = { won: string; next: string };

// A level's state on the map, as a shape and a word, never colour alone: ● won, or the one to
// take next, the active state, edged in wood with an arrow. Nothing until saved progress has been
// read, in a row of fixed height, so the card does not grow when it appears. The words come from
// the page: the map hands no namespace to the browser.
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
    <span className="flex min-h-7 shrink-0 items-center text-sm" data-state={state}>
      {state === "won" && (
        <span className="flex items-center gap-1.5 font-medium">
          <StatusShape status="ok" />
          {labels.won}
        </span>
      )}
      {state === "next" && (
        <span className="flex items-center gap-1.5 rounded-sm border border-wood px-2 py-0.5 font-medium">
          <ArrowRight aria-hidden="true" className="size-3.5 text-wood" />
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
    <span className="flex items-center gap-1.5 text-sm font-medium">
      <StatusShape status="ok" />
      {label}
    </span>
  ) : null;
}
