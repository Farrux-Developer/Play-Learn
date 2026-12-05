import type { Track } from "@/content/schema";
import { gameDesign } from "@/content/tracks/game-dev/game-design";
import { physicsLoops } from "@/content/tracks/game-dev/physics-loops";
import { threejs } from "@/content/tracks/game-dev/threejs";

export const gameDevTrack: Track = {
  id: "game-dev",
  slug: "game-dev",
  title: "Game Development",
  description:
    "Как придумать интересную игру и оживить её: геймдизайн, 3D в браузере на Three.js, физика и игровой цикл.",
  difficulty: "intermediate",
  modules: [gameDesign, threejs, physicsLoops],
};
