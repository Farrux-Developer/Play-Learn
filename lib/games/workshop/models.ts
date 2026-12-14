// The things of World Workshop as plain meshes (lib/landmarks/): warm clay, turf and wood in the
// Game Dev island's colours. Modelled here from simple solids, so the game downloads no models. The
// level lies in the plane z = 0, seen from the side; every solid is DEPTH metres deep.

import type { Box, WorkshopLevel } from "@/content/workshop-schema";
import { islandColors } from "@/lib/design-tokens";
import { flagOf } from "@/lib/games/workshop/camera";
import { type RGB, hexToRgb, mix, shade } from "@/lib/landmarks/colour";
import { type Mesh, mergeMeshes, transformMesh } from "@/lib/landmarks/mesh";
import {
  ball,
  box,
  cone,
  cylinder,
  extrude,
  gem,
  pointedArch,
  rod,
  torus,
} from "@/lib/landmarks/primitives";
import type { Transform, Vec2 } from "@/lib/landmarks/vec";
import { mulberry32 } from "@/lib/random";

export const DEPTH = 2.2;

const WHITE: RGB = [1, 1, 1];
const MOSS = hexToRgb(islandColors["game-dev"].top);
const MOSS_DARK = hexToRgb(islandColors["game-dev"].side);
const CREAM = hexToRgb("#fbf0dc");
const SAND = hexToRgb("#e3c08d");
const EARTH = hexToRgb("#c28a5b");
const ROCK = hexToRgb("#9c6f52");
const WOOD = hexToRgb("#c99a63");
const PLANK = hexToRgb("#dcb17a");
const INK = hexToRgb("#3a2c24");
const CORAL = hexToRgb(islandColors.web.top);
const TEAL = hexToRgb(islandColors.ai.top);
const AMBER = hexToRgb(islandColors.backend.top);
const STEEL = hexToRgb("#8d8a83");

const put = (mesh: Mesh, position: Transform["position"], rest: Omit<Transform, "position"> = {}) =>
  transformMesh(mesh, { position, ...rest });

// A block standing on `y`, its middle at x and z.
const block = (
  size: [number, number, number],
  paint: RGB,
  [x, y, z]: [number, number, number],
  rest: Omit<Transform, "position"> = {},
) => put(box(size, paint), [x, y + size[1] / 2, z], rest);

// ---------------------------------------------------------------------------------------------
// The level.

// What a solid is drawn as: ground runs down to the fall line and hangs on its own rock, a ledge is
// a thin wooden shelf, a wall is taller than it is wide, and the rest is a slab of earth.
export type SolidLook = "ground" | "ledge" | "wall" | "slab";

export function lookOfSolid({ left, right, bottom, top }: Box): SolidLook {
  if (bottom <= -1 && right - left > 1.2) return "ground";
  if (top - bottom <= 0.6) return "ledge";
  if (top - bottom > (right - left) * 1.4) return "wall";

  return "slab";
}

function groundMesh({ left, right, bottom, top }: Box, random: () => number): Mesh[] {
  const width = right - left;
  const middle = (left + right) / 2;
  const turf = 0.24;
  const tongues = Math.max(2, Math.round(width / 0.55));
  const meshes = [
    block([width, turf, DEPTH], MOSS, [middle, top - turf, 0]),
    // The turf hangs over its front edge in uneven tongues.
    ...Array.from({ length: tongues }, (_, index) => {
      const long = 0.1 + random() * 0.16;

      return block([(width / tongues) * 0.94, long, 0.08], shade(MOSS, -0.06 - random() * 0.06), [
        left + (width / tongues) * (index + 0.5),
        top - turf - long,
        DEPTH / 2 - 0.02,
      ]);
    }),
    block([width - 0.12, top - turf - bottom, DEPTH - 0.12], EARTH, [middle, bottom, 0]),
    block([width - 0.1, 0.1, DEPTH - 0.1], SAND, [middle, (top + bottom) / 2 - 0.2, 0]),
  ];
  // The rock underneath, in steps that draw in to a point.
  let under = bottom;
  let part = width * 0.82;
  for (let step = 0; step < 3; step += 1) {
    const height = 0.55 + random() * 0.35;
    meshes.push(
      block([part, height, DEPTH * (0.86 - step * 0.2)], shade(ROCK, -step * 0.05), [
        middle + (random() - 0.5) * width * 0.06,
        under - height,
        0,
      ]),
    );
    under -= height;
    part *= 0.58;
  }
  // Tufts, stones and a lantern at the back, where nothing hides the robot.
  const count = Math.floor(width / 1.6);
  for (let index = 0; index < count; index += 1) {
    const x = left + 0.5 + random() * (width - 1);
    const z = -DEPTH / 2 + 0.2 + random() * 0.2;
    const kind = random();
    if (kind < 0.55) {
      meshes.push(put(cone(0.12, 0.26 + random() * 0.16, 5, MOSS_DARK), [x, top, z]));
    } else if (kind < 0.8) {
      meshes.push(put(ball(0.15 + random() * 0.08, 7, 4, SAND), [x, top + 0.05, z]));
    } else {
      meshes.push(
        put(cylinder(0.04, 0.95, 6, WOOD), [x, top, z]),
        put(ball(0.14, 9, 6, AMBER), [x, top + 1.02, z]),
        put(cone(0.17, 0.12, 6, WOOD), [x, top + 1.12, z]),
      );
    }
  }

  return meshes;
}

function ledgeMesh({ left, right, bottom, top }: Box): Mesh[] {
  const width = right - left;
  const height = top - bottom;
  const boards = Math.max(2, Math.round(width / 0.5));
  const step = width / boards;

  return [
    ...Array.from({ length: boards }, (_, index) =>
      block([step * 0.93, height * 0.62, DEPTH * 0.9], index % 2 === 0 ? PLANK : WOOD, [
        left + step * (index + 0.5),
        top - height * 0.62,
        0,
      ]),
    ),
    ...[-0.62, 0.62].map((z) =>
      block([width * 0.96, Math.max(0.04, height * 0.4), 0.2], ROCK, [
        (left + right) / 2,
        bottom,
        z,
      ]),
    ),
  ];
}

function wallMesh({ left, right, bottom, top }: Box): Mesh[] {
  const courses = Math.max(2, Math.round((top - bottom) / 0.42));
  const height = (top - bottom) / courses;

  return Array.from({ length: courses }, (_, index) =>
    block(
      [right - left - (index % 2) * 0.05, height * 0.95, DEPTH * 0.9 - (index % 2) * 0.05],
      index % 2 === 0 ? CORAL : mix(CORAL, EARTH, 0.35),
      [(left + right) / 2, bottom + index * height, 0],
    ),
  );
}

function slabMesh(solid: Box, random: () => number): Mesh[] {
  const { left, right, bottom, top } = solid;
  const width = right - left;
  const middle = (left + right) / 2;
  const turf = Math.min(0.22, (top - bottom) * 0.3);

  return [
    block([width, turf, DEPTH], MOSS, [middle, top - turf, 0]),
    block([width - 0.1, top - bottom - turf, DEPTH - 0.1], EARTH, [middle, bottom, 0]),
    ...(width > 0.8
      ? [
          block([width * 0.6, 0.4, DEPTH * 0.6], ROCK, [middle, bottom - 0.4, 0]),
          block([width * 0.3, 0.34, DEPTH * 0.34], shade(ROCK, -0.06), [middle, bottom - 0.74, 0]),
        ]
      : []),
    put(cone(0.11, 0.3, 5, MOSS_DARK), [
      left + 0.3 + random() * Math.max(0, width - 0.6),
      top,
      -DEPTH / 2 + 0.25,
    ]),
  ];
}

// Every solid of a level in one mesh, with the mat under its flag.
export function courseMesh(level: WorkshopLevel): Mesh {
  const random = mulberry32(31);
  const flag = flagOf(level);
  const wide = Math.min(level.goal.right, level.goal.left + 40) - Math.max(level.goal.left, -2);
  const solid = level.solids.at(level.goal.solid);

  return mergeMeshes([
    ...level.solids.flatMap(({ mesh }) => {
      switch (lookOfSolid(mesh)) {
        case "ground":
          return groundMesh(mesh, random);
        case "ledge":
          return ledgeMesh(mesh);
        case "wall":
          return wallMesh(mesh);
        case "slab":
          return slabMesh(mesh, random);
      }
    }),
    ...(solid !== undefined && Number.isFinite(wide) && level.exit === undefined
      ? [block([wide, 0.035, DEPTH * 0.72], CREAM, [flag.x, flag.bottom, 0])]
      : []),
    ...(level.spikes ?? []).flatMap((spike) =>
      [0.18, 0.5, 0.82].flatMap((share) =>
        [-0.5, 0, 0.5].map((z) =>
          put(cone(0.16, spike.top - spike.bottom, 5, CORAL), [
            spike.left + share * (spike.right - spike.left),
            spike.bottom,
            z,
          ]),
        ),
      ),
    ),
    ...(level.exit
      ? [
          put(
            extrude(pointedArch(1.3, 0.8, 0.75), 0.24, (surface) =>
              surface === "front" || surface === "back" ? TEAL : CREAM,
            ),
            [(level.exit.left + level.exit.right) / 2, level.exit.bottom, -0.55],
          ),
          put(extrude(pointedArch(0.86, 0.6, 0.55), 0.3, AMBER), [
            (level.exit.left + level.exit.right) / 2,
            level.exit.bottom,
            -0.55,
          ]),
        ]
      : []),
  ]);
}

// ---------------------------------------------------------------------------------------------
// What lives on it. Each stands on y = 0 unless it says otherwise.

// The hero: the lantern robot on one wheel, looking along +x, its body white for its runner's
// colour. As tall as the engine's hero, its lantern's knob aside.
export const hero = () =>
  mergeMeshes([
    put(cylinder(0.17, 0.2, 12, INK), [0, 0.17, 0.1], { rotation: [Math.PI / 2, 0, 0] }),
    put(cylinder(0.24, 0.34, 12, WHITE, { radiusTop: 0.2 }), [0, 0.16, 0]),
    put(torus(0.225, 0.024, 12, 6, CREAM), [0, 0.28, 0]),
    put(cylinder(0.2, 0.28, 10, hexToRgb("#ffd991")), [0, 0.52, 0]),
    ...[0, 1, 2, 3].map((side) => {
      const angle = Math.PI / 4 + (side * Math.PI) / 2;

      return block([0.045, 0.3, 0.045], INK, [Math.cos(angle) * 0.2, 0.51, Math.sin(angle) * 0.2]);
    }),
    block([0.04, 0.11, 0.22], INK, [0.2, 0.6, 0]),
    put(ball(0.032, 8, 6, WHITE), [0.23, 0.665, 0.06]),
    put(ball(0.032, 8, 6, WHITE), [0.23, 0.665, -0.06]),
    put(cone(0.27, 0.15, 8, WHITE), [0, 0.8, 0]),
    put(ball(0.045, 8, 6, CORAL), [0, 0.97, 0]),
    rod([0.05, 0.4, 0.24], [0.2, 0.28, 0.32], 0.04, 6, STEEL),
    rod([0.05, 0.4, -0.24], [0.2, 0.28, -0.32], 0.04, 6, STEEL),
  ]);

// By runner: the learner's own robot, then the ones that run beside it.
export const runnerPaints = {
  hero: "#58a7ae",
  fast: "#e27f6d",
  slow: "#f2b65a",
  novice: "#f2b65a",
  player: "#58a7ae",
  expert: "#9db565",
  walker: "#e27f6d",
} as const;

// An enemy of the level: a grumpy clay beetle, its feet on y = 0.
export const beetle = () =>
  mergeMeshes([
    put(ball(0.31, 10, 6, hexToRgb("#8c4a3c")), [0, 0.3, 0], { scale: [1, 0.85, 1] }),
    ...[-0.16, 0, 0.16].map((x) =>
      put(cone(0.07, 0.16, 5, CREAM), [x, 0.5 - Math.abs(x) * 0.5, 0]),
    ),
    ...[-0.1, 0.1].flatMap((x) => [
      put(ball(0.075, 8, 6, WHITE), [x, 0.34, 0.26]),
      put(ball(0.035, 7, 5, INK), [x, 0.33, 0.325]),
    ]),
    block([0.3, 0.035, 0.04], INK, [0, 0.42, 0.29], { rotation: [0, 0, 0.12] }),
    ...[-0.2, 0, 0.2].map((x) => put(cylinder(0.05, 0.1, 6, INK), [x, 0, 0.16])),
  ]);

// A coin, its middle on the origin, facing the camera.
export const coin = () =>
  mergeMeshes([
    put(cylinder(0.24, 0.08, 16, AMBER), [0, 0, -0.04], { rotation: [Math.PI / 2, 0, 0] }),
    put(torus(0.21, 0.035, 16, 6, hexToRgb("#ffe0a0")), [0, 0, 0], {
      rotation: [Math.PI / 2, 0, 0],
    }),
    block([0.07, 0.2, 0.11], CREAM, [0, -0.1, 0]),
  ]);

// A crate a metre wide, its left bottom corner's x on the origin.
export const crate = () =>
  mergeMeshes([
    block([0.94, 0.94, 0.94], PLANK, [0.5, 0.03, 0]),
    ...[0.06, 0.94].flatMap((x) =>
      [-0.44, 0.44].map((z) => block([0.12, 1, 0.12], ROCK, [x, 0, z])),
    ),
    ...[0.05, 0.95].map((y) => block([0.9, 0.11, 0.06], WOOD, [0.5, y - 0.05, 0.47])),
    block([1.12, 0.1, 0.05], WOOD, [0.5, 0.45, 0.48], { rotation: [0, 0, 0.78] }),
  ]);

// A placed lamp and a placed camera: scenery on one cell, from its middle.
export const lamp = () =>
  mergeMeshes([
    put(cylinder(0.16, 0.07, 8, ROCK), [0, 0, 0]),
    put(cylinder(0.045, 0.6, 7, WOOD), [0, 0.05, 0]),
    put(ball(0.19, 10, 7, hexToRgb("#ffd991")), [0, 0.76, 0]),
    put(cone(0.23, 0.14, 8, CORAL), [0, 0.88, 0]),
  ]);
export const filmCamera = () =>
  mergeMeshes([
    rod([0, 0.45, 0], [-0.22, 0, 0.18], 0.03, 5, WOOD),
    rod([0, 0.45, 0], [0.22, 0, 0.18], 0.03, 5, WOOD),
    rod([0, 0.45, 0], [0, 0, -0.24], 0.03, 5, WOOD),
    block([0.42, 0.3, 0.28], INK, [0, 0.45, 0]),
    put(cylinder(0.1, 0.18, 10, STEEL), [0.2, 0.6, 0], { rotation: [0, 0, -Math.PI / 2] }),
    put(cylinder(0.13, 0.07, 12, CORAL), [-0.1, 0.87, 0.04], { rotation: [Math.PI / 2, 0, 0] }),
    put(cylinder(0.13, 0.07, 12, CORAL), [0.14, 0.87, 0.04], { rotation: [Math.PI / 2, 0, 0] }),
  ]);

// The flag's pole; its cloth is a part of its own, which waves.
export const pole = () =>
  mergeMeshes([
    put(cylinder(0.12, 0.08, 10, ROCK), [0, 0, 0]),
    put(cylinder(0.035, 1.24, 7, CREAM), [0, 0, 0]),
    put(ball(0.07, 9, 6, AMBER), [0, 1.26, 0]),
  ]);
export const cloth = () =>
  mergeMeshes(
    Array.from({ length: 4 }, (_, index) =>
      block([0.16, 0.42 - index * 0.045, 0.035], index % 2 === 0 ? CORAL : CREAM, [
        0.1 + index * 0.155,
        -0.42 + index * 0.0225,
        Math.sin(index * 1.3) * 0.045,
      ]),
    ),
  );

// A checkpoint: a low post with a ring, white for the colour that says whether it counts.
export const checkpoint = () =>
  mergeMeshes([
    put(cylinder(0.13, 0.06, 8, ROCK), [0, 0, 0]),
    put(cylinder(0.04, 0.7, 6, WOOD), [0, 0, 0]),
    put(torus(0.17, 0.05, 12, 6, WHITE), [0, 0.86, 0], { rotation: [Math.PI / 2, 0, 0] }),
  ]);

// The pressure plate, a metre wide: the level gives its width. White for its colour.
export const plate = () =>
  mergeMeshes([
    block([1, 0.05, DEPTH * 0.8], WHITE, [0, 0, 0]),
    ...[-0.6, 0.6].map((z) => block([1.04, 0.09, 0.08], CREAM, [0, 0, z * DEPTH * 0.72])),
  ]);

export const dot = () => ball(0.055, 7, 5, WHITE);
export const puff = () => ball(0.12, 7, 5, CREAM);
export const shot = () => gem(0.12, WHITE, 0.15);

// ---------------------------------------------------------------------------------------------
// The portal of workshop-shader, its opening PORTAL wide and high, the panel's own middle at
// PORTAL_Y over the ground.
export const PORTAL = 3;
export const PORTAL_Y = 2.15;

export const portal = () =>
  mergeMeshes([
    block([PORTAL + 1.5, 0.36, 1.4], ROCK, [0, 0, 0]),
    block([PORTAL + 1.1, 0.16, 1.1], CREAM, [0, 0.36, 0]),
    ...[-1, 1].flatMap((side) => [
      block([0.5, PORTAL + 0.35, 0.62], TEAL, [side * (PORTAL / 2 + 0.25), 0.52, 0]),
      put(cylinder(0.2, PORTAL + 0.7, 10, CREAM), [side * (PORTAL / 2 + 0.62), 0.4, 0.1]),
      put(cone(0.28, 0.42, 10, AMBER), [side * (PORTAL / 2 + 0.62), PORTAL + 1.1, 0.1]),
    ]),
    block([PORTAL + 1, 0.46, 0.62], TEAL, [0, PORTAL_Y + PORTAL / 2, 0]),
    ...Array.from({ length: 7 }, (_, index) =>
      put(gem(0.11, index % 2 === 0 ? AMBER : CREAM, 0.15), [
        (index - 3) * 0.5,
        PORTAL_Y + PORTAL / 2 + 0.24,
        0.33,
      ]),
    ),
  ]);

// ---------------------------------------------------------------------------------------------
// The Lag: a time-monster of dark clay with a clock for a belly, looking down -x at the level. It
// stands on y = 0 and is about three metres tall.
const LAG: RGB = hexToRgb("#5b4a63");

export const lag = () => {
  const horn: Vec2[] = [
    [-0.16, 0],
    [0.16, 0],
    [0.03, 0.62],
  ];

  return mergeMeshes([
    put(ball(1.15, 14, 9, LAG), [0, 1.3, 0], { scale: [1, 1.1, 0.95] }),
    put(cylinder(0.74, 0.16, 20, CREAM), [0, 1.2, 0.98], { rotation: [Math.PI / 2 - 0.1, 0, 0] }),
    put(torus(0.74, 0.07, 20, 6, AMBER), [0, 1.2, 1.12], { rotation: [Math.PI / 2 - 0.1, 0, 0] }),
    ...Array.from({ length: 12 }, (_, hour) => {
      const angle = (hour / 12) * Math.PI * 2;

      return block([0.06, 0.06, 0.05], INK, [
        Math.sin(angle) * 0.58,
        1.17 + Math.cos(angle) * 0.58,
        1.13 + Math.cos(angle) * 0.06,
      ]);
    }),
    ...[-0.38, 0.38].flatMap((x) => [
      put(ball(0.24, 10, 7, WHITE), [x, 2.12, 0.72]),
      put(ball(0.11, 8, 6, INK), [x * 0.94, 2.08, 0.93]),
      block([0.42, 0.09, 0.14], INK, [x, 2.3, 0.82], { rotation: [0, 0, x > 0 ? 0.34 : -0.34] }),
      put(extrude(horn, 0.24, CORAL), [x * 1.5, 2.34, 0], {
        rotation: [0, 0, x > 0 ? -0.35 : 0.35],
      }),
      put(ball(0.34, 9, 6, LAG), [x * 3.3, 1.05, 0.3]),
      put(cylinder(0.32, 0.3, 9, INK), [x * 1.3, 0, 0.1]),
    ]),
  ]);
};
// The clock's hand, from the middle of the Lag's belly up.
export const lagHand = () => block([0.07, 0.5, 0.05], INK, [0, 0, 0]);
