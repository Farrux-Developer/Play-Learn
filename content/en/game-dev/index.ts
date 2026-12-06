import type { Track } from "@/content/schema";
import { gameDesign } from "@/content/en/game-dev/game-design";
import { physicsLoops } from "@/content/en/game-dev/physics-loops";
import { threejs } from "@/content/en/game-dev/threejs";

export const gameDevTrack: Track = {
  id: "game-dev",
  slug: "game-dev",
  title: "Game Development",
  description:
    "How to think up an interesting game and bring it to life: game design, 3D in the browser with Three.js, physics and the game loop.",
  difficulty: "intermediate",
  modules: [gameDesign, threejs, physicsLoops],
};
