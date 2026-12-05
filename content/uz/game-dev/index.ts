import type { Track } from "@/content/schema";
import { gameDesign } from "@/content/uz/game-dev/game-design";
import { physicsLoops } from "@/content/uz/game-dev/physics-loops";
import { threejs } from "@/content/uz/game-dev/threejs";

export const gameDevTrack: Track = {
  id: "game-dev",
  slug: "game-dev",
  title: "Game Development",
  description:
    "Qiziqarli oʻyinni qanday oʻylab topish va unga jon kiritish mumkin: geymdizayn, brauzerda Three.js yordamida 3D, fizika va oʻyin sikli.",
  difficulty: "intermediate",
  modules: [gameDesign, threejs, physicsLoops],
};
