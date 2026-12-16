// A building as the instanced pieces the 3D scene draws it with: one InstancedMesh per shape, so the
// whole city is a handful of draw calls however many buildings stand. Pure, without Three.js.

import type { Building } from "@/lib/games/city/model";
import {
  CONCRETE,
  DASH,
  LAMP_OFF,
  LAND,
  LAMP_ON,
  LIGHT_GREEN,
  LIGHT_RED,
  TREE,
  WATER,
  paintOf,
  shade,
} from "@/lib/games/city/paint";

// Lit shapes take light; glowing ones show their own colour, whatever the hour.
export const SHAPES = [
  "box",
  "cylinder",
  "dome",
  "ball",
  "glowBox",
  "glowCylinder",
  "bulb",
] as const;
export type Shape = (typeof SHAPES)[number];

export type Part = {
  shape: Shape;
  // The centre of the bottom of the piece, its size, and its turn.
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  turn: number;
  colour: string;
  // The building it belongs to.
  owner: string;
};

// What the scene animates of a building: its place and size as they ease, and how far it has risen
// out of the ground (0 to a little over 1).
export type Posed = Pick<
  Building,
  | "key"
  | "kind"
  | "x"
  | "z"
  | "width"
  | "depth"
  | "base"
  | "height"
  | "wall"
  | "glow"
  | "round"
  | "turn"
  | "isOn"
>;

const ROUND = 0.99;
// A building stands back from the edge of its land: two elements that touch stay two buildings.
export const SETBACK = 0.2;
const TRUNK = "#8a6240";
// A window's size and how far it stands out of its wall, the least wall that has one, and the most
// windows in a row.
const PANE = { width: 0.42, height: 0.46, out: 0.05, wall: 1.1, row: 3, storey: 0.95 } as const;
const DASH_EVERY = 1.3;

// The four walls of a box: the outward way, and whether the wall runs along the box's width.
const WALLS = [
  { out: [0, 1], isWide: true },
  { out: [0, -1], isWide: true },
  { out: [1, 0], isWide: false },
  { out: [-1, 0], isWide: false },
] as const;

export function partsOf(building: Posed, rise = 1): Part[] {
  const { key, kind, x, z, width, depth, base, turn, isOn } = building;
  const height = building.height * Math.max(0, rise);
  const smaller = Math.min(width, depth);
  const piece = (
    shape: Shape,
    colour: string,
    y: number,
    size: [number, number, number],
    at: [number, number] = [x, z],
  ): Part => ({
    shape,
    x: at[0],
    y,
    z: at[1],
    sx: size[0],
    sy: size[1],
    sz: size[2],
    turn,
    colour,
    owner: key,
  });
  const { wall, lid } = paintOf(building);
  // A place given along the building's own width and depth.
  const beside = (across: number, along: number): [number, number] => [
    x + across * Math.cos(turn) + along * Math.sin(turn),
    z - across * Math.sin(turn) + along * Math.cos(turn),
  ];

  switch (kind) {
    case "plot":
      return [piece("box", building.wall ?? LAND, base, [width, height, depth])];
    case "road": {
      const isWide = width >= depth;
      const long = isWide ? width : depth;
      const dashes = Math.floor(long / DASH_EVERY);

      return [
        piece("box", wall, base, [width, height, depth]),
        ...Array.from({ length: dashes }, (_, index) => {
          const at = (index + 0.5 - dashes / 2) * DASH_EVERY;

          return piece(
            "box",
            DASH,
            base + height,
            isWide ? [0.6, 0.02, 0.1] : [0.1, 0.02, 0.6],
            isWide ? beside(at, 0) : beside(0, at),
          );
        }),
      ];
    }
    case "tree": {
      const leaf = building.wall ?? TREE;

      return [
        piece("cylinder", TRUNK, base, [smaller * 0.16, height * 0.5, smaller * 0.16]),
        piece("ball", leaf, base + height * 0.3, [width * 0.86, height * 0.72, depth * 0.86]),
        piece(
          "ball",
          shade(leaf, 0.9),
          base + height * 0.24,
          [width * 0.56, height * 0.46, depth * 0.56],
          beside(width * 0.24, depth * 0.14),
        ),
      ];
    }
    case "lamp":
      return [
        piece("cylinder", shade(TRUNK, 0.8), base, [0.24, 0.1, 0.24]),
        piece("box", TRUNK, base, [0.09, height, 0.09]),
        piece("bulb", isOn ? LAMP_ON : LAMP_OFF, base + height, [0.36, 0.36, 0.36]),
      ];
    case "light":
      return [
        piece("box", TRUNK, base, [0.1, height * 0.6, 0.1]),
        piece("box", shade(CONCRETE, 0.5), base + height * 0.55, [0.4, height * 0.5, 0.3]),
        piece("bulb", isOn ? LAMP_OFF : LIGHT_RED, base + height * 0.9, [0.26, 0.26, 0.4]),
        piece("bulb", isOn ? LIGHT_GREEN : LAMP_OFF, base + height * 0.69, [0.26, 0.26, 0.4]),
      ];
    case "fountain": {
      const rim = Math.min(1, rise);
      const basin = [
        piece("cylinder", wall, base, [width, 0.28 * rim, depth]),
        piece("cylinder", isOn ? WATER : shade(WATER, 0.7), base, [
          width * 0.82,
          0.31 * rim,
          depth * 0.82,
        ]),
        piece("cylinder", shade(wall, 0.9), base, [width * 0.2, 0.6 * rim, depth * 0.2]),
        piece("cylinder", wall, base + 0.6 * rim, [width * 0.42, 0.1, depth * 0.42]),
      ];

      return isOn
        ? [
            ...basin,
            piece("glowCylinder", WATER, base + 0.7, [width * 0.12, height * 1.4, depth * 0.12]),
            piece("ball", lid, base + 0.62 + height * 1.4, [width * 0.3, 0.3, depth * 0.3]),
          ]
        : basin;
    }
    case "lift":
      return [piece("glowBox", isOn ? LAMP_ON : shade(WATER, 0.8), base, [width, height, depth])];
    default: {
      const width = Math.max(building.width - SETBACK, 0.1);
      const depth = Math.max(building.depth - SETBACK, 0.1);
      const smaller = Math.min(width, depth);
      const isRound = building.round >= ROUND;
      const top = base + height;
      const parts = [piece(isRound ? "cylinder" : "box", wall, base, [width, height, depth])];
      // The roof: a slab that stands out a little, under a dome when the corners are rounded.
      parts.push(
        piece(isRound ? "cylinder" : "box", shade(wall, 1.1), top - 0.02, [
          width + 0.14,
          0.12,
          depth + 0.14,
        ]),
      );
      if (building.round > 0) {
        parts.push(
          piece("dome", wall, top + 0.08, [
            width * 0.94,
            smaller * 0.5 * Math.min(1, building.round),
            depth * 0.94,
          ]),
        );
      }
      if (isRound) {
        for (const level of [0.36, 0.68]) {
          parts.push(
            piece(
              building.glow ? "glowCylinder" : "cylinder",
              building.glow ?? shade(wall, 0.78),
              base + height * level,
              [width * 1.02, Math.min(0.2, height * 0.12), depth * 1.02],
            ),
          );
        }

        return parts;
      }
      const grown = Math.max(0, rise);
      const storeys = Math.max(1, Math.floor(building.height / PANE.storey));
      if (building.height < 0.8) return parts;
      for (const { out, isWide } of WALLS) {
        const long = isWide ? width : depth;
        const deep = (isWide ? depth : width) / 2;
        if (long < PANE.wall) continue;
        const row = Math.min(PANE.row, Math.max(1, Math.floor(long / 0.9)));
        for (let storey = 0; storey < storeys; storey += 1) {
          for (let place = 0; place < row; place += 1) {
            const along = ((place + 0.5) / row - 0.5) * long * 0.92;
            // The front door stands in the middle of the first storey.
            const isDoor = storey === 0 && out[1] === 1 && place === Math.floor(row / 2);
            const size = isDoor ? PANE.height * 1.5 : PANE.height;
            const bottom = isDoor
              ? 0
              : ((storey + 0.5) / storeys) * building.height -
                size / 2 +
                (storeys === 1 ? 0.08 : 0);
            parts.push(
              piece(
                building.glow && !isDoor ? "glowBox" : "box",
                isDoor ? shade(wall, 0.5) : (building.glow ?? shade(wall, 0.68)),
                base + bottom * grown,
                isWide
                  ? [PANE.width, size * grown, PANE.out * 2]
                  : [PANE.out * 2, size * grown, PANE.width],
                beside(isWide ? along : out[0] * deep, isWide ? out[1] * deep : along),
              ),
            );
          }
        }
      }

      return parts;
    }
  }
}
