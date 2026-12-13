// The machines of Warehouse-Server as plain meshes (lib/landmarks/): warm clay, wood and brass, in
// the colours of the Backend island. Modelled here from simple solids, so the game downloads no
// models. Every machine stands on the middle of its cell, its belt passing from -x to +x.

import { islandColors } from "@/lib/design-tokens";
import { type RGB, hexToRgb, shade } from "@/lib/landmarks/colour";
import { type Mesh, mergeMeshes, transformMesh } from "@/lib/landmarks/mesh";
import { ball, box, cone, cylinder, dome, rod, torus } from "@/lib/landmarks/primitives";
import type { Transform } from "@/lib/landmarks/vec";
import type { NodeKind } from "@/lib/games/warehouse/layout";

const WHITE: RGB = [1, 1, 1];
const CLAY = hexToRgb(islandColors.backend.top);
const BRICK = hexToRgb(islandColors.backend.side);
const CREAM = hexToRgb("#fbf0dc");
const WOOD = hexToRgb("#c99a63");
const INK = hexToRgb("#3a2c24");
const TEAL = hexToRgb(islandColors.ai.top);
const CORAL = hexToRgb(islandColors.web.top);
const MOSS = hexToRgb(islandColors["game-dev"].top);
const STEEL = hexToRgb("#8d8a83");

const put = (mesh: Mesh, position: Transform["position"], rest: Omit<Transform, "position"> = {}) =>
  transformMesh(mesh, { position, ...rest });

const block = (
  size: [number, number, number],
  paint: RGB,
  [x, y, z]: [number, number, number],
  rest: Omit<Transform, "position"> = {},
) => put(box(size, paint), [x, y + size[1] / 2, z], rest);

const plinth = (paint: RGB) => block([1.15, 0.14, 1.15], paint, [0, 0, 0]);

// A worker of the warehouse: a round-cornered body, a head with a lit screen, two arms.
export const robot = (paint: RGB) =>
  mergeMeshes([
    put(cylinder(0.24, 0.12, 12, INK), [0, 0, 0]),
    put(cylinder(0.23, 0.42, 12, paint, { radiusTop: 0.19 }), [0, 0.12, 0]),
    put(torus(0.215, 0.022, 12, 6, CREAM), [0, 0.32, 0]),
    put(cylinder(0.07, 0.08, 8, STEEL), [0, 0.54, 0]),
    block([0.42, 0.3, 0.32], CREAM, [0, 0.6, 0]),
    block([0.33, 0.19, 0.03], INK, [0, 0.655, 0.16]),
    put(ball(0.034, 8, 6, hexToRgb("#8fe3c8")), [0.075, 0.75, 0.18]),
    put(ball(0.034, 8, 6, hexToRgb("#8fe3c8")), [-0.075, 0.75, 0.18]),
    rod([0, 0.9, 0], [0, 1.04, 0], 0.015, 5, STEEL),
    put(ball(0.04, 7, 5, CORAL), [0, 1.06, 0]),
    rod([0.22, 0.45, 0], [0.31, 0.28, 0.16], 0.045, 6, STEEL),
    rod([-0.22, 0.45, 0], [-0.31, 0.28, 0.16], 0.045, 6, STEEL),
  ]);

const dock = () =>
  mergeMeshes([
    block([1.5, 0.22, 1.7], BRICK, [-0.1, 0, 0]),
    block([1.36, 0.06, 1.56], CREAM, [-0.1, 0.22, 0]),
    // The caravanserai's arch behind the belt, and its awning.
    block([0.26, 1.35, 0.26], CLAY, [-0.55, 0.28, -0.66]),
    block([0.26, 1.35, 0.26], CLAY, [-0.55, 0.28, 0.66]),
    block([0.32, 0.26, 1.62], BRICK, [-0.55, 1.6, 0]),
    ...[-0.6, -0.2, 0.2, 0.6].map((z, index) =>
      block([0.86, 0.06, 0.4], index % 2 === 0 ? CREAM : CORAL, [-0.12, 1.52, z], {
        rotation: [0, 0, -0.28],
      }),
    ),
    put(ball(0.09, 10, 7, CREAM), [-0.55, 1.92, -0.6]),
    put(ball(0.09, 10, 7, CREAM), [-0.55, 1.92, 0.6]),
  ]);

const gate = () =>
  mergeMeshes([
    plinth(BRICK),
    block([0.24, 1.2, 0.24], CLAY, [0, 0.14, -0.46]),
    block([0.24, 1.2, 0.24], CLAY, [0, 0.14, 0.46]),
    block([0.34, 0.2, 1.24], CREAM, [0, 1.34, 0]),
    // Three pointers: where a parcel may be sent.
    ...[-0.36, 0, 0.36].map((z, index) =>
      put(cone(0.11, 0.24, 4, index === 0 ? TEAL : index === 1 ? CORAL : MOSS), [0.2, 1.44, z], {
        rotation: [0, 0, -Math.PI / 2],
      }),
    ),
    put(dome({ radius: 0.24, height: 0.3, segments: 10, rows: 4, paint: TEAL }), [0, 1.54, 0]),
  ]);

const guard = () =>
  mergeMeshes([
    plinth(BRICK),
    block([0.5, 0.94, 0.42], CREAM, [-0.05, 0.14, -0.44]),
    block([0.4, 0.34, 0.03], INK, [-0.05, 0.58, -0.22]),
    put(cone(0.46, 0.34, 4, CORAL, Math.PI / 4), [-0.05, 1.08, -0.44]),
    put(robot(TEAL), [-0.05, 0.14, 0.42], { scale: 0.78, rotation: [0, -0.5, 0] }),
    // The barrier, half raised, striped.
    put(cylinder(0.07, 0.62, 8, STEEL), [0.42, 0.14, -0.4]),
    ...[0, 1, 2, 3, 4].map((part) =>
      block(
        [0.07, 0.07, 0.2],
        part % 2 === 0 ? CORAL : CREAM,
        [0.42, 0.72 + part * 0.07, -0.3 + part * 0.19],
        { rotation: [-0.35, 0, 0] },
      ),
    ),
  ]);

const desk = () =>
  mergeMeshes([
    plinth(BRICK),
    block([0.56, 0.5, 1.05], WOOD, [0.1, 0.14, 0]),
    block([0.68, 0.08, 1.16], CREAM, [0.08, 0.64, 0]),
    block([0.04, 0.26, 0.36], INK, [0.2, 0.74, 0.26], { rotation: [0, 0, -0.2] }),
    put(cylinder(0.06, 0.1, 8, CORAL), [0.02, 0.72, -0.4]),
    put(robot(CORAL), [0.48, 0.14, -0.06], { scale: 0.92, rotation: [0, -Math.PI / 2, 0] }),
  ]);

const cache = () =>
  mergeMeshes([
    plinth(BRICK),
    block([0.7, 0.08, 1.1], WOOD, [0, 0.46, 0]),
    block([0.7, 0.08, 1.1], WOOD, [0, 0.92, 0]),
    ...[-0.5, 0.5].map((z) => block([0.7, 1.0, 0.08], WOOD, [0, 0.14, z])),
    ...[-0.3, 0, 0.3].flatMap((z, index) => [
      block([0.28, 0.24, 0.24], [TEAL, CORAL, MOSS][index] ?? TEAL, [0.12, 0.54, z]),
      block([0.28, 0.22, 0.22], [MOSS, TEAL, CORAL][index] ?? TEAL, [-0.02, 0.18, z]),
    ]),
    put(cone(0.78, 0.36, 4, TEAL, Math.PI / 4), [0, 1.1, 0], { scale: [0.85, 1, 1.15] }),
    // A lightning sign: the quick shelf by the door.
    put(ball(0.1, 8, 6, hexToRgb("#f7d36b")), [0, 1.52, 0]),
  ]);

const queue = () =>
  mergeMeshes([
    block([1.5, 0.2, 1.4], STEEL, [-0.1, 0, 0]),
    ...Array.from({ length: 9 }, (_, index) =>
      put(cylinder(0.055, 1.2, 8, CREAM), [-0.72 + index * 0.155, 0.28, -0.6], {
        rotation: [Math.PI / 2, 0, 0],
      }),
    ),
    ...[-0.66, 0.66].map((z) => block([1.56, 0.16, 0.09], CORAL, [-0.1, 0.26, z])),
    ...[-0.8, 0.6].flatMap((x) =>
      [-0.66, 0.66].map((z) => put(ball(0.08, 8, 6, CREAM), [x, 0.48, z])),
    ),
  ]);

const worker = (paint: RGB, band: RGB) =>
  mergeMeshes([
    plinth(BRICK),
    block([0.62, 0.36, 0.9], STEEL, [-0.2, 0.14, 0]),
    block([0.7, 0.07, 0.98], CREAM, [-0.2, 0.5, 0]),
    put(robot(paint), [0.34, 0.14, 0], { scale: 1.12, rotation: [0, -Math.PI / 2, 0] }),
    put(torus(0.5, 0.04, 16, 6, band), [0.0, 0.16, 0]),
  ]);

const balancer = () =>
  mergeMeshes([
    plinth(BRICK),
    put(cylinder(0.5, 0.22, 16, STEEL), [0, 0.14, 0]),
    put(cylinder(0.44, 0.08, 16, CREAM), [0, 0.36, 0]),
    put(cylinder(0.07, 0.82, 8, WOOD), [0, 0.42, 0]),
    // The scales.
    rod([0, 1.18, -0.52], [0, 1.18, 0.52], 0.035, 6, WOOD),
    ...[-0.5, 0.5].flatMap((z) => [
      rod([0, 1.18, z], [0, 0.86, z], 0.012, 4, INK),
      put(cylinder(0.12, 0.05, 12, z < 0 ? TEAL : CORAL, { radiusTop: 0.18 }), [0, 0.82, z]),
    ]),
    put(ball(0.1, 10, 7, hexToRgb("#f7d36b")), [0, 1.28, 0]),
  ]);

const rack = () =>
  mergeMeshes([
    plinth(BRICK),
    ...[-0.5, 0.5].flatMap((z) =>
      [-0.28, 0.28].map((x) => block([0.07, 1.62, 0.07], STEEL, [x, 0.14, z])),
    ),
    ...[0, 1, 2].flatMap((tier) => [
      block([0.66, 0.06, 1.1], WOOD, [0, 0.34 + tier * 0.46, 0]),
      ...[-0.34, 0, 0.34].map((z, index) =>
        block(
          [0.36, 0.28, 0.26],
          [CLAY, TEAL, CORAL, MOSS, CREAM][(tier * 2 + index) % 5] ?? CLAY,
          [0, 0.4 + tier * 0.46, z],
        ),
      ),
    ]),
    put(dome({ radius: 0.42, height: 0.34, segments: 12, rows: 4, paint: TEAL }), [0, 1.72, 0]),
  ]);

export const machineModels: Readonly<Record<NodeKind, () => Mesh>> = {
  dock,
  gate,
  guard,
  desk,
  cache,
  queue,
  worker: () => worker(CLAY, CREAM),
  balancer,
  replica: () => worker(TEAL, TEAL),
  rack,
};

// An empty pad: the corners and the cross of a place where a machine may stand.
export const padMark = () =>
  mergeMeshes([
    block([1.3, 0.04, 1.3], shade(CREAM, -0.04), [0, 0, 0]),
    ...[0, 1, 2, 3].flatMap((turn) => {
      const angle = (turn * Math.PI) / 2;
      const at = (along: number, out: number): [number, number, number] => [
        Math.sin(angle) * out + Math.cos(angle) * along,
        0.04,
        Math.cos(angle) * out - Math.sin(angle) * along,
      ];

      return [-0.45, 0.45].map((along) =>
        block([0.34, 0.03, 0.08], CORAL, at(along, 0.58), { rotation: [0, angle, 0] }),
      );
    }),
    block([0.4, 0.03, 0.09], WOOD, [0, 0.04, 0]),
    block([0.09, 0.03, 0.4], WOOD, [0, 0.04, 0]),
  ]);

// A parcel: a box with its tape, tinted by its method.
export const parcel = () =>
  mergeMeshes([
    put(box([0.27, 0.22, 0.27], WHITE), [0, 0, 0]),
    put(box([0.28, 0.225, 0.06], CREAM), [0, 0, 0]),
  ]);

// The three lamps of the dock, told apart by shape: a ball, a cone, a cube.
export const lampShapes = {
  ok: () => ball(0.15, 12, 8, WHITE),
  client: () => put(cone(0.18, 0.3, 4, WHITE, Math.PI / 4), [0, -0.15, 0]),
  server: () => box([0.24, 0.24, 0.24], WHITE),
} as const;

export const lampColours = { ok: "#8fc46a", client: "#f2b65a", server: "#dd5f4c" } as const;

// By method, as the parcels come: GET, POST, PUT, DELETE.
export const methodColours = ["#58a7ae", "#f2b65a", "#9db565", "#e27f6d"] as const;

export const lampPost = () =>
  mergeMeshes([
    put(cylinder(0.05, 1.75, 8, STEEL), [0, 0, 0]),
    put(cylinder(0.13, 0.07, 10, WOOD), [0, 1.72, 0]),
    put(cylinder(0.16, 0.08, 10, BRICK), [0, 0, 0]),
  ]);

// One stretch of a belt a unit long, along x: the bed and its two rails.
export const beltStretch = () =>
  mergeMeshes([
    block([1, 0.12, 0.44], hexToRgb("#6b5a4d"), [0, BELT_BED, 0]),
    block([1, 0.17, 0.06], WHITE, [0, BELT_BED, -0.25]),
    block([1, 0.17, 0.06], WHITE, [0, BELT_BED, 0.25]),
  ]);
const BELT_BED = 0.2;
export const beltLeg = () => cylinder(0.05, BELT_BED, 6, STEEL);

// A chevron that rides the belt and shows which way it runs.
export const chevron = () =>
  mergeMeshes([
    put(box([0.16, 0.015, 0.05], WHITE), [0, 0, 0.05], { rotation: [0, 0.75, 0] }),
    put(box([0.16, 0.015, 0.05], WHITE), [0, 0, -0.05], { rotation: [0, -0.75, 0] }),
  ]);

// The yard: paving with a wooden edge, `half` units to each side of the middle.
export const yard = ([halfX, halfZ]: readonly [number, number]) =>
  mergeMeshes([
    block([halfX * 2, 0.12, halfZ * 2], hexToRgb("#ecd9b6"), [0, -0.12, 0]),
    ...[-1, 1].flatMap((side) => [
      block([halfX * 2 + 0.36, 0.16, 0.18], WOOD, [0, -0.06, side * (halfZ + 0.09)]),
      block([0.18, 0.16, halfZ * 2], WOOD, [side * (halfX + 0.09), -0.06, 0]),
    ]),
  ]);

// A long steel shelf for a table of the database, as wide and as high as its boxes need.
export function longShelf(width: number, tiers: number, tier: number): Mesh {
  const posts = Math.max(2, Math.ceil(width / 2.2) + 1);
  const size: [number, number, number] = [0.09, tiers * tier + 0.34, 0.09];

  return mergeMeshes([
    ...Array.from(
      { length: posts },
      (_, index) => -width / 2 + (index * width) / (posts - 1),
    ).flatMap((x) => [-0.3, 0.3].map((z) => block(size, BRICK, [x, 0, z]))),
    ...Array.from({ length: tiers }, (_, index) =>
      block([width + 0.12, 0.08, 0.72], WOOD, [0, 0.16 + index * tier, 0]),
    ),
  ]);
}

// The cabinet of cards: the index that the learner makes.
export const cabinet = () =>
  mergeMeshes([
    block([0.9, 1.15, 0.6], WOOD, [0, 0, 0]),
    ...[0, 1, 2].flatMap((row) =>
      [-0.22, 0.22].map((x) => block([0.36, 0.26, 0.04], CREAM, [x, 0.14 + row * 0.33, 0.3])),
    ),
    put(cone(0.66, 0.26, 4, TEAL, Math.PI / 4), [0, 1.15, 0]),
  ]);

// The counter over which the race's last lamp is sold.
export const pedestal = () =>
  mergeMeshes([
    put(cylinder(0.75, 0.2, 14, BRICK), [0, 0, 0]),
    put(cylinder(0.5, 0.75, 14, CREAM, { radiusTop: 0.42 }), [0, 0.2, 0]),
    put(cylinder(0.6, 0.1, 14, WOOD), [0, 0.95, 0]),
  ]);

// The lamp itself, its glass white for the lantern's colour.
export const lampGood = () =>
  mergeMeshes([
    put(cylinder(0.17, 0.06, 10, WOOD), [0, 0, 0]),
    put(ball(0.19, 12, 8, WHITE), [0, 0.24, 0]),
    put(cone(0.2, 0.14, 8, WOOD), [0, 0.38, 0]),
  ]);

export const robotPaints = [CLAY, TEAL] as const;
