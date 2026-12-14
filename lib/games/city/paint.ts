// The colours of Coder City's kit, shared by the still picture and the 3D scene. They are the
// city's own, like a toy's: the same in either theme. A building the learner painted takes their
// colour instead.

import type { Building } from "@/lib/games/city/model";

// Unstyled: what a building is before CSS gives it a background.
export const CONCRETE = "#b3aa9c";
const ROAD = "#57504a";
export const LIGHT_RED = "#d65a4a";
export const LIGHT_GREEN = "#6da65c";
export const LAMP_ON = "#ffd98f";
export const LAMP_OFF = "#7a7268";
export const WATER = "#86c5d2";
export const TREE = "#86a356";
// The ground that no element covers, its wooden frame, and the land of an element with others in it.
export const PLOT = "#ecd9b6";
export const FRAME = "#a9764a";
export const LINE = "#dcc59c";
export const LAND = "#dccaa6";
// The dashes of a road.
export const DASH = "#e9dcc0";
export const EDGE = "#00000026";

// A #rrggbb colour made darker (below 1) or lighter.
export function shade(hex: string, by: number): string {
  const channel = (index: number) =>
    Math.round(Math.min(255, parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) * by))
      .toString(16)
      .padStart(2, "0");

  return `#${channel(0)}${channel(1)}${channel(2)}`;
}

// The colour of a building's walls and of its lid.
export function paintOf(building: Pick<Building, "kind" | "wall" | "glow" | "isOn">): {
  wall: string;
  lid: string;
} {
  switch (building.kind) {
    case "road":
      return { wall: ROAD, lid: ROAD };
    case "tree":
      return { wall: building.wall ?? TREE, lid: building.wall ?? TREE };
    case "lamp":
      return { wall: CONCRETE, lid: building.isOn ? LAMP_ON : LAMP_OFF };
    case "light":
      return { wall: CONCRETE, lid: building.isOn ? LIGHT_GREEN : LIGHT_RED };
    case "fountain":
      return { wall: building.wall ?? CONCRETE, lid: building.isOn ? WATER : shade(WATER, 0.6) };
    default: {
      const wall = building.wall ?? CONCRETE;
      return { wall, lid: building.glow ?? wall };
    }
  }
}
