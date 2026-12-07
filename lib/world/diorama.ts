// Where things stand in a level's diorama, in metres: two islands with the gap between them,
// the places of the bridge, the mentor and the character. Three-free, so the still picture and
// the 3D scene draw the same layout, and Node tests it. x runs from the near island to the far
// one, y is up, and the islands' tops are at y = 0.

import type { LevelScene } from "@/content/world-schema";
import type { Vec3 } from "@/lib/hero/layout";

// How far an island reaches from its centre toward the gap.
export const ISLAND_RADIUS = 1.6;
// The thickness of a plank, a stone and the platform.
export const DECK = 0.22;

type Place = { x: number; width: number };

export type Diorama = {
  near: Vec3;
  far: Vec3;
  places: Place[];
  mentor: Vec3;
  character: Vec3;
  sign: Vec3;
  camera: { position: Vec3; target: Vec3; fov: number };
};

// The gap, edge to edge.
export function placeSpan(scene: LevelScene): { from: number; to: number } {
  return { from: -scene.gap / 2, to: scene.gap / 2 };
}

// A stone `metres` from the near edge of the gap.
export function stoneX(scene: LevelScene, metres: number): number {
  return placeSpan(scene).from + metres;
}

export function diorama(scene: LevelScene): Diorama {
  const { from } = placeSpan(scene);
  const width = scene.gap / scene.slots;
  const nearX = from - ISLAND_RADIUS;
  const farX = -from + ISLAND_RADIUS;
  const reach = scene.gap / 2 + ISLAND_RADIUS * 2;

  return {
    near: [nearX, 0, 0],
    far: [farX, 0, 0],
    places: Array.from({ length: scene.slots }, (_, index) => ({
      x: from + (index + 0.5) * width,
      width,
    })),
    mentor: [nearX - 0.5, 1.7, 0.6],
    character: [nearX + 0.5, 0, 0],
    sign: [farX + 0.2, 0, -0.7],
    // Far enough back that both islands and the mentor fit a 4:3 box with a margin.
    camera: { position: [0, reach * 0.9, reach * 2.25], target: [0, -0.3, 0], fov: 40 },
  };
}

// The way the character walks once the level is won: off the near island, over every place of
// the bridge, onto the far island.
export function crossingPath(scene: LevelScene): Vec3[] {
  const { near, far, places } = diorama(scene);

  return [near, ...places.map((place): Vec3 => [place.x, 0, 0]), far];
}
