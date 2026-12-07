// A world's map as data: which levels are won and which comes next, and where the islands of
// the map's scene stand. Three-free, so the still picture, the scene and the list share it, and
// Node tests it. x runs from the first level to the last, y is up, z toward the camera.

import type { Level } from "@/content/world-schema";
import type { Vec3 } from "@/lib/hero/layout";
import type { Completions } from "@/lib/progress/data";

export type LevelState = "won" | "next" | "open";

// Each level's state, in order: the first level not won is next. Nothing is locked: the map
// suggests an order and the learner may take any level.
export function levelStates(levels: readonly Pick<Level, "id">[], won: Completions): LevelState[] {
  const next = levels.findIndex((level) => !(level.id in won));

  return levels.map((level, index) => {
    if (level.id in won) return "won";

    return index === next ? "next" : "open";
  });
}

// How far an island reaches from its centre.
const RADIUS = 0.9;
// How far apart two neighbours stand along x.
const STEP = 2.6;
// How far the islands step toward and away from the camera, in turn.
const ZIGZAG = 0.9;
// How high a path arcs above the islands it joins.
const ARC = 0.5;
const PATH_POINTS = 16;

export type WorldMap = {
  radius: number;
  islands: Vec3[];
  // One arc from each island to the next, from top to top.
  paths: Vec3[][];
  camera: { position: Vec3; target: Vec3; fov: number };
};

export function worldMap(count: number): WorldMap {
  const islands = Array.from({ length: count }, (_, index): Vec3 => {
    const x = (index - (count - 1) / 2) * STEP;

    return [x, Math.sin(index * 1.3) * 0.25, index % 2 === 0 ? ZIGZAG / 2 : -ZIGZAG / 2];
  });
  const paths = islands.slice(1).map((to, index) => {
    const from = islands[index];

    return Array.from({ length: PATH_POINTS }, (_, point): Vec3 => {
      const t = point / (PATH_POINTS - 1);

      return [
        from[0] + (to[0] - from[0]) * t,
        from[1] + (to[1] - from[1]) * t + Math.sin(Math.PI * t) * ARC + 0.05,
        from[2] + (to[2] - from[2]) * t,
      ];
    });
  });
  const reach = ((count - 1) / 2) * STEP + RADIUS;

  return {
    radius: RADIUS,
    islands,
    paths,
    camera: { position: [0, reach * 0.75, reach * 1.55], target: [0, -0.2, 0], fov: 40 },
  };
}
