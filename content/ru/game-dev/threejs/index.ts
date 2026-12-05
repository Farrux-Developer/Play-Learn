import type { Module } from "@/content/schema";
import { animationRaycasting } from "@/content/ru/game-dev/threejs/animation-raycasting";
import { lightsMaterials } from "@/content/ru/game-dev/threejs/lights-materials";
import { meshes } from "@/content/ru/game-dev/threejs/meshes";
import { sceneCamera } from "@/content/ru/game-dev/threejs/scene-camera";
import { transformsGroups } from "@/content/ru/game-dev/threejs/transforms-groups";

export const threejs: Module = {
  id: "game-threejs",
  slug: "threejs",
  title: "Three.js: 3D в браузере",
  description: "Сцены, камеры, свет и анимация — трёхмерная графика прямо на веб-странице.",
  lessons: [sceneCamera, meshes, transformsGroups, lightsMaterials, animationRaycasting],
};
