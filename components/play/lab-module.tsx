"use client";

import { LabScene } from "@/components/three/play/lab-scene";
import { labWordsIn } from "@/content/play";
import { LAB_ID, labLevels } from "@/lib/play/lab";
import type { GameModule, PlayLevel } from "@/lib/play/module";
import { usePlayProgress } from "@/store/play-progress-store";

const levels = labLevels.map(({ id, start, tutorial }): PlayLevel => ({
  id,
  words: (locale) => labWordsIn(locale).levels[id],
  start,
  tutorial,
}));

// The engine's test scene as a game: the smallest module there can be, and the example for the
// four to come. It adds nothing to the HUD.
const lab: GameModule = {
  id: LAB_ID,
  title: (locale) => labWordsIn(locale).title,
  levels,
  Scene: LabScene,
  Hud: () => null,
  onLevelComplete: (levelId) => {
    const isLast = levels.at(-1)?.id === levelId;
    usePlayProgress.getState().finishLevel(LAB_ID, levelId, isLast);
  },
  isTunable: true,
};

export default lab;
