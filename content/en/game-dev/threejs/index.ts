import type { Module } from "@/content/schema";
import { animationRaycasting } from "@/content/en/game-dev/threejs/animation-raycasting";
import { lightsMaterials } from "@/content/en/game-dev/threejs/lights-materials";
import { meshes } from "@/content/en/game-dev/threejs/meshes";
import { sceneCamera } from "@/content/en/game-dev/threejs/scene-camera";
import { transformsGroups } from "@/content/en/game-dev/threejs/transforms-groups";

export const threejs: Module = {
  id: "game-threejs",
  slug: "threejs",
  title: "Three.js: 3D in the browser",
  description:
    "Scenes, cameras, light and animation: three-dimensional graphics right on a web page.",
  lessons: [sceneCamera, meshes, transformsGroups, lightsMaterials, animationRaycasting],
};
