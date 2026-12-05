import type { Module } from "@/content/schema";
import { balance } from "@/content/en/game-dev/game-design/balance";
import { coreLoop } from "@/content/en/game-dev/game-design/core-loop";
import { levelDesign } from "@/content/en/game-dev/game-design/level-design";
import { randomness } from "@/content/en/game-dev/game-design/randomness";
import { whatMakesAGame } from "@/content/en/game-dev/game-design/what-makes-a-game";

export const gameDesign: Module = {
  id: "game-design",
  slug: "game-design",
  title: "Game design",
  description:
    "How to think up a game that is interesting to play: rules, loops, balance, randomness and levels.",
  lessons: [whatMakesAGame, coreLoop, balance, randomness, levelDesign],
};
