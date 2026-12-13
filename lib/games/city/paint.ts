// The colours of Coder City's kit, shared by the still picture and the 3D scene. They are the
// city's own, like a toy's: the same in either theme. A building the learner painted takes their
// colour instead.

import type { Building } from "@/lib/games/city/model";

// Unstyled: what a building is before CSS gives it a background.
export const CONCRETE = "#8d95a3";
const ROAD = "#2b2f3a";
export const LIGHT_RED = "#ef4444";
export const LIGHT_GREEN = "#22c55e";
export const LAMP_ON = "#fde68a";
export const LAMP_OFF = "#4b5563";
export const WATER = "#38bdf8";
export const TREE = "#16a34a";
export const FIREFLY = "#fef08a";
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
