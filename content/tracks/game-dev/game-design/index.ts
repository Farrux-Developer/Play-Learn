import type { Module } from "@/content/schema";
import { balance } from "@/content/tracks/game-dev/game-design/balance";
import { coreLoop } from "@/content/tracks/game-dev/game-design/core-loop";
import { levelDesign } from "@/content/tracks/game-dev/game-design/level-design";
import { randomness } from "@/content/tracks/game-dev/game-design/randomness";
import { whatMakesAGame } from "@/content/tracks/game-dev/game-design/what-makes-a-game";

export const gameDesign: Module = {
  id: "game-design",
  slug: "game-design",
  title: "Геймдизайн",
  description:
    "Как придумать игру, в которую интересно играть: правила, циклы, баланс, случайность и уровни.",
  lessons: [whatMakesAGame, coreLoop, balance, randomness, levelDesign],
};
