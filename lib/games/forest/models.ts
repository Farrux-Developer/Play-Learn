// The things of Neuro-Forest as plain meshes (lib/landmarks/): trees, mushrooms, the creatures, the
// berries' dishes, the totems and the hollows. Modelled here from simple solids, so the game
// downloads no models. A mesh that a scene tints per copy is painted white.

import { type RGB, hexToRgb, mix, shade } from "@/lib/landmarks/colour";
import { type Mesh, mergeMeshes, transformMesh } from "@/lib/landmarks/mesh";
import { ball, box, cone, cylinder, lathe, torus } from "@/lib/landmarks/primitives";
import type { Transform } from "@/lib/landmarks/vec";

const WHITE: RGB = [1, 1, 1];
const BARK = hexToRgb("#8a5f41");
const CREAM = hexToRgb("#fbf0dc");
const INK = hexToRgb("#33261f");
const WOOD = hexToRgb("#c99a63");
const BLUSH = hexToRgb("#f0a58c");

const put = (mesh: Mesh, position: Transform["position"], rest: Omit<Transform, "position"> = {}) =>
  transformMesh(mesh, { position, ...rest });

// A round-headed tree: three balls of leaves on a trunk. Tinted per copy, the trunk with it.
export const roundTree = () =>
  mergeMeshes([
    cylinder(0.09, 0.62, 7, BARK, { radiusTop: 0.06 }),
    put(ball(0.46, 10, 7, WHITE), [0, 0.92, 0]),
    put(ball(0.32, 9, 6, shade(WHITE, -0.06)), [0.3, 0.72, 0.1]),
    put(ball(0.3, 9, 6, shade(WHITE, -0.1)), [-0.28, 0.76, -0.12]),
  ]);

// A fir of three skirts.
export const firTree = () =>
  mergeMeshes([
    cylinder(0.08, 0.4, 7, BARK),
    put(cone(0.52, 0.72, 9, shade(WHITE, -0.1)), [0, 0.28, 0]),
    put(cone(0.41, 0.64, 9, shade(WHITE, -0.04)), [0, 0.66, 0]),
    put(cone(0.28, 0.56, 9, WHITE), [0, 1.04, 0]),
  ]);

// A mushroom: its cap takes the copy's colour.
export const mushroom = () =>
  mergeMeshes([
    cylinder(0.07, 0.2, 8, CREAM, { radiusTop: 0.055 }),
    put(
      lathe(
        [
          [0, 0],
          [0.2, 0.0],
          [0.17, 0.09],
          [0.09, 0.15],
          [0, 0.17],
        ],
        10,
        { paint: WHITE },
      ),
      [0, 0.17, 0],
    ),
    put(ball(0.03, 6, 4, CREAM), [0.09, 0.29, 0.06]),
    put(ball(0.025, 6, 4, CREAM), [-0.07, 0.31, 0.05]),
  ]);

// A creature of the forest, facing +z: a soft round body, tall ears, a light belly, two dark eyes.
export const creature = () => {
  const eye = (x: number) => put(ball(0.032, 7, 5, INK), [x, 0.27, 0.185]);
  const ear = (x: number, lean: number) =>
    mergeMeshes([
      put(cone(0.06, 0.24, 7, WHITE), [x, 0.35, 0.0], { rotation: [0, 0, lean] }),
      put(cone(0.03, 0.15, 6, BLUSH), [x * 0.98, 0.36, 0.035], { rotation: [0, 0, lean] }),
    ]);

  return mergeMeshes([
    put(ball(0.21, 12, 9, WHITE), [0, 0.2, 0], { scale: [1, 0.98, 0.95] }),
    put(ball(0.14, 10, 7, CREAM), [0, 0.14, 0.1], { scale: [1, 0.95, 0.8] }),
    ear(0.09, -0.22),
    ear(-0.09, 0.22),
    eye(0.075),
    eye(-0.075),
    put(ball(0.022, 6, 4, BLUSH), [0, 0.215, 0.212]),
    put(ball(0.055, 7, 5, CREAM), [0.09, 0.03, 0.08], { scale: [1, 0.6, 1.3] }),
    put(ball(0.055, 7, 5, CREAM), [-0.09, 0.03, 0.08], { scale: [1, 0.6, 1.3] }),
    put(ball(0.06, 7, 5, CREAM), [0, 0.13, -0.2]),
  ]);
};

// The dish of a berry said to be edible: round, with a rim. The poisonous one's is square.
export const roundDish = () =>
  mergeMeshes([
    cylinder(0.25, 0.05, 16, WHITE),
    put(torus(0.24, 0.025, 16, 6, shade(WHITE, -0.12)), [0, 0.05, 0]),
  ]);
export const squareDish = () =>
  mergeMeshes([
    put(box([0.44, 0.05, 0.44], WHITE), [0, 0.025, 0]),
    ...[0, 1, 2, 3].map((side) =>
      put(
        box([0.44, 0.05, 0.05], shade(WHITE, -0.14)),
        [Math.sin((side * Math.PI) / 2) * 0.2, 0.07, Math.cos((side * Math.PI) / 2) * 0.2],
        { rotation: [0, (side * Math.PI) / 2, 0] },
      ),
    ),
  ]);

// A berry: a ball with a small leaf, tinted by its hue; the leaf darkens with it.
export const berryBall = () =>
  mergeMeshes([
    ball(1, 14, 10, WHITE),
    put(cone(0.18, 0.36, 5, mix(WHITE, INK, 0.45)), [0, 0.92, 0]),
  ]);

export const dot = () => ball(1, 7, 5, WHITE);

// The totem of a kind: a carved pillar under a round head (edible) or a pointed one (poisonous).
export const totem = (isEdible: boolean) =>
  mergeMeshes([
    cylinder(0.26, 0.12, 10, shade(WOOD, -0.15)),
    put(cylinder(0.16, 0.7, 10, WOOD, { radiusTop: 0.13 }), [0, 0.1, 0]),
    put(torus(0.17, 0.03, 12, 6, CREAM), [0, 0.34, 0]),
    put(torus(0.16, 0.03, 12, 6, CREAM), [0, 0.6, 0]),
    isEdible
      ? put(ball(0.23, 12, 9, WHITE), [0, 0.98, 0])
      : put(cone(0.25, 0.5, 4, WHITE, Math.PI / 4), [0, 0.8, 0]),
  ]);

// A grove's flag: the cloth takes the copy's colour.
export const flag = () =>
  mergeMeshes([
    cylinder(0.04, 1.15, 8, WOOD),
    put(box([0.5, 0.3, 0.04], WHITE), [0.27, 0.95, 0]),
    put(ball(0.065, 8, 6, CREAM), [0, 1.18, 0]),
  ]);

// One of the Oracle Tree's hollows: a wide clay pot whose belly takes the copy's colour.
export const hollow = () =>
  lathe(
    [
      [0, 0],
      [0.3, 0],
      [0.46, 0.24],
      [0.4, 0.46],
      [0.45, 0.54],
      [0.34, 0.54],
      [0.3, 0.42],
      [0, 0.4],
    ],
    14,
    { paint: (_, __, row) => (row === 3 || row === 4 ? CREAM : WHITE) },
  );

// A phrase card: a small rolled scroll.
export const scroll = () =>
  mergeMeshes([
    put(cylinder(0.055, 0.5, 8, CREAM), [0, 0, 0]),
    put(torus(0.06, 0.018, 10, 5, WHITE), [0, 0.25, 0]),
  ]);

// The frame round the floor the berries lie on: `half` is half the floor's width.
export const gardenFrame = (half: number) => {
  const side = half * 2 + 0.36;

  return mergeMeshes(
    [0, 1, 2, 3].flatMap((turn) => {
      const angle = (turn * Math.PI) / 2;
      const at = (along: number, out: number): [number, number, number] => [
        Math.sin(angle) * out + Math.cos(angle) * along,
        0.09,
        Math.cos(angle) * out - Math.sin(angle) * along,
      ];

      return [
        put(
          box([side, 0.2, 0.18], turn % 2 === 0 ? WOOD : shade(WOOD, -0.08)),
          at(0, half + 0.09),
          {
            rotation: [0, angle, 0],
          },
        ),
        put(cylinder(0.14, 0.28, 10, shade(WOOD, -0.18)), [
          at(half + 0.09, half + 0.09)[0],
          0,
          at(half + 0.09, half + 0.09)[2],
        ]),
      ];
    }),
  );
};

// The panel of the Starfield: a dark slate in a wooden frame, standing behind the fireflies.
export const slate = (width: number, height: number) => {
  const edge = 0.16;
  const beam = (size: [number, number, number], at: [number, number, number]) =>
    put(box(size, WOOD), at);

  return mergeMeshes([
    put(box([width, height, 0.12], hexToRgb("#2d4750")), [0, height / 2, 0]),
    beam([width + edge * 2, edge, 0.26], [0, -edge / 2, 0.02]),
    beam([width + edge * 2, edge, 0.26], [0, height + edge / 2, 0.02]),
    beam([edge, height, 0.26], [-width / 2 - edge / 2, height / 2, 0.02]),
    beam([edge, height, 0.26], [width / 2 + edge / 2, height / 2, 0.02]),
    put(cylinder(0.12, 0.5, 8, shade(WOOD, -0.2)), [-width / 2 + 0.2, -0.62, 0]),
    put(cylinder(0.12, 0.5, 8, shade(WOOD, -0.2)), [width / 2 - 0.2, -0.62, 0]),
  ]);
};

// Where the forest's trees, mushrooms and bushes stand: round the edge of the island, never in
// front of the floor. The same wood on every visit.
export type Planting = { x: number; z: number; scale: number; turn: number; tone: number };

export function ringPlanting(
  count: number,
  random: () => number,
  { near, far, gap }: { near: number; far: number; gap: number },
): Planting[] {
  return Array.from({ length: count }, (_, index) => {
    // Angles run from the front, round the back, to the front again; `gap` is left open there.
    const share = (index + 0.2 + random() * 0.6) / count;
    const angle = gap / 2 + share * (Math.PI * 2 - gap);
    const reach = near + random() * (far - near);

    return {
      x: Math.sin(angle) * reach,
      z: Math.cos(angle) * reach,
      scale: 0.75 + random() * 0.6,
      turn: random() * Math.PI * 2,
      tone: random(),
    };
  });
}
