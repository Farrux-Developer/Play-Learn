import type { Module } from "@/content/schema";
import { balance } from "@/content/uz/game-dev/game-design/balance";
import { coreLoop } from "@/content/uz/game-dev/game-design/core-loop";
import { levelDesign } from "@/content/uz/game-dev/game-design/level-design";
import { randomness } from "@/content/uz/game-dev/game-design/randomness";
import { whatMakesAGame } from "@/content/uz/game-dev/game-design/what-makes-a-game";

export const gameDesign: Module = {
  id: "game-design",
  slug: "game-design",
  title: "Geymdizayn",
  description:
    "Oʻynash qiziq boʻlgan oʻyinni qanday oʻylab topish mumkin: qoidalar, sikllar, muvozanat, tasodif va darajalar.",
  lessons: [whatMakesAGame, coreLoop, balance, randomness, levelDesign],
};
