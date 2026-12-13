// A building as the instanced pieces the 3D scene draws it with: one InstancedMesh per shape, so the
// whole city is a handful of draw calls however many buildings stand. Pure, without Three.js.

import type { Building } from "@/lib/games/city/model";
import {
  CONCRETE,
  LAMP_OFF,
  LAMP_ON,
  LIGHT_GREEN,
  LIGHT_RED,
  TREE,
  WATER,
  paintOf,
  shade,
} from "@/lib/games/city/paint";

// Lit shapes take light; glowing ones shine by themselves, and the bloom spills them.
export const SHAPES = [
  "box",
  "cylinder",
  "dome",
  "cone",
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
const TRUNK = "#7c4a24";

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

  switch (kind) {
    case "plot":
      return [piece("box", building.wall ?? shade(CONCRETE, 1.12), base, [width, height, depth])];
    case "road":
      return [piece("box", wall, base, [width, height, depth])];
    case "tree":
      return [
        piece("box", TRUNK, base, [smaller * 0.18, height * 0.3, smaller * 0.18]),
        piece("cone", building.wall ?? TREE, base + height * 0.25, [width, height * 0.75, depth]),
      ];
    case "lamp":
      return [
        piece("box", CONCRETE, base, [0.08, height, 0.08]),
        piece("bulb", isOn ? LAMP_ON : LAMP_OFF, base + height, [0.32, 0.32, 0.32]),
      ];
    case "light":
      return [
        piece("box", CONCRETE, base, [0.1, height * 0.7, 0.1]),
        piece("box", shade(CONCRETE, 0.5), base + height * 0.7, [0.36, height * 0.35, 0.26]),
        piece("bulb", isOn ? LIGHT_GREEN : LIGHT_RED, base + height * 0.8, [0.26, 0.26, 0.26]),
      ];
    case "fountain":
      return [
        piece("cylinder", wall, base, [width, 0.25 * Math.min(1, rise), depth]),
        isOn
          ? piece("glowCylinder", WATER, base, [width * 0.25, height * 2, depth * 0.25])
          : piece("cylinder", lid, base, [width * 0.8, 0.27 * Math.min(1, rise), depth * 0.8]),
      ];
    case "lift":
      return [piece("glowBox", isOn ? LAMP_ON : shade(WATER, 0.7), base, [width, height, depth])];
    default: {
      const isRound = building.round >= ROUND;
      const parts = [piece(isRound ? "cylinder" : "box", wall, base, [width, height, depth])];
      if (!isRound && building.round > 0) {
        parts.push(
          piece("dome", wall, base + height, [width, smaller * 0.6 * building.round, depth]),
        );
      }
      if (building.glow) {
        const band = isRound ? "glowCylinder" : "glowBox";
        for (const level of [0.38, 0.68]) {
          parts.push(
            piece(band, building.glow, base + height * level, [
              width * 1.02,
              Math.min(0.14, height * 0.1),
              depth * 1.02,
            ]),
          );
        }
      }
      return parts;
    }
  }
}
