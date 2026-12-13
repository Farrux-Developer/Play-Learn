"use client";

import { useEffect, useMemo, useState } from "react";
import { ForestScene } from "@/components/three/forest-scene";
import type { SlideProps } from "@/components/tour/slide-props";
import { forestMissions } from "@/content/games/forest";
import type { Run } from "@/lib/games/forest/run";
import { checkForest } from "@/lib/games/forest/runner";
import { forestScene } from "@/lib/games/forest/scene";
import { solutionOf } from "@/lib/games/forest/source";

const mission = forestMissions.find(({ id }) => id === "forest-ring");
const answer = mission && solutionOf(mission);

// Neuro-Forest: a real network of four hidden neurons learns, then the creatures walk out among
// the berries with what it has learned.
export default function AiSlide({ isShown, isStill, onReady, onFail }: SlideProps) {
  const [run, setRun] = useState<Run>();

  useEffect(() => {
    if (!mission || !answer) return;
    let isCurrent = true;
    checkForest({ mission, answer, oracle: { cards: [], questions: [] } }).then((result) => {
      if (isCurrent) setRun(result);
    }, onFail);

    return () => {
      isCurrent = false;
    };
  }, [onFail]);

  const shown = isShown ? run : undefined;
  const scene = useMemo(
    () => (mission && answer ? forestScene(mission, answer, shown, []) : undefined),
    [shown],
  );

  return (
    scene && (
      <ForestScene
        scene={scene}
        circle={0}
        frameloop={isStill ? "demand" : "always"}
        hasEffects={!isStill}
        onReady={onReady}
        onFail={onFail}
      />
    )
  );
}
