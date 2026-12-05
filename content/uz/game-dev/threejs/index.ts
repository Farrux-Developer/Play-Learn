import type { Module } from "@/content/schema";
import { animationRaycasting } from "@/content/uz/game-dev/threejs/animation-raycasting";
import { lightsMaterials } from "@/content/uz/game-dev/threejs/lights-materials";
import { meshes } from "@/content/uz/game-dev/threejs/meshes";
import { sceneCamera } from "@/content/uz/game-dev/threejs/scene-camera";
import { transformsGroups } from "@/content/uz/game-dev/threejs/transforms-groups";

export const threejs: Module = {
  id: "game-threejs",
  slug: "threejs",
  title: "Three.js: brauzerda 3D",
  description:
    "Sahnalar, kameralar, yorugʻlik va animatsiya — bevosita veb-sahifadagi uch oʻlchamli grafika.",
  lessons: [sceneCamera, meshes, transformsGroups, lightsMaterials, animationRaycasting],
};
