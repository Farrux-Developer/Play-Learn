// The hero scene described as plain data, shared by the 3D scene and the SVG illustration.
// This module imports no Three.js code, so Client Components may import it.
import type { DirectionId } from "@/lib/content";
import { palette } from "@/lib/design-tokens";

export type Vec3 = [number, number, number];

export type IslandLayout = {
  id: DirectionId;
  color: string;
  // Where the centre of the island's flat top rests.
  position: Vec3;
  // Resting rotation around the vertical axis, in radians.
  yaw: number;
  // Radians per second: the slow spin, and the up-and-down cycle.
  spinSpeed: number;
  bobSpeed: number;
  // Shapes the rock.
  seed: number;
};

export const islandLayouts: Record<DirectionId, IslandLayout> = {
  web: {
    id: "web",
    color: palette.primary,
    position: [-3.3, -0.15, 0.3],
    yaw: 0.35,
    spinSpeed: 0.14,
    bobSpeed: 0.7,
    seed: 11,
  },
  ai: {
    id: "ai",
    color: palette.secondary,
    position: [-0.15, 1.3, -1.8],
    yaw: -0.4,
    spinSpeed: -0.11,
    bobSpeed: 0.55,
    seed: 23,
  },
  backend: {
    id: "backend",
    color: palette.success,
    position: [0.2, -1.2, 1.7],
    yaw: 0.55,
    spinSpeed: 0.1,
    bobSpeed: 0.62,
    seed: 37,
  },
  "game-dev": {
    id: "game-dev",
    color: palette.warning,
    position: [3.25, 0.1, 0.1],
    yaw: -0.25,
    spinSpeed: -0.13,
    bobSpeed: 0.8,
    seed: 41,
  },
};

// The glowing paths: a ring around the four islands, and one path across.
export const pathLinks: readonly (readonly [DirectionId, DirectionId])[] = [
  ["web", "ai"],
  ["ai", "game-dev"],
  ["game-dev", "backend"],
  ["backend", "web"],
  ["ai", "backend"],
];

// The illustration's viewBox. Its aspect ratio is also that of the box the resting camera frames.
export const STAGE = { width: 800, height: 600 } as const;

// The lights of the 3D scene. The illustration computes its shading from the same numbers.
export const LIGHT: { ambient: number; sun: number; sunPosition: Vec3 } = {
  ambient: 1.5,
  sun: 2.4,
  sunPosition: [4, 7, 5],
};

// Where the sun stands in the day: low, in the front and to the side, so that it lights the islands
// from the side and throws their faces into a warm shade.
export const SUNSET_POSITION: Vec3 = [7, 3, 3.5];

// Heights relative to an island's top: where its label sits and where paths attach.
export const LABEL_HEIGHT = 1.65;
export const PATH_ANCHOR_Y = -0.35;

// The paths' strokes on a stage STAGE.width wide: a wide faint glow, and the line on top of it.
export const PATH_STROKE = { glow: 7, line: 1.8, glowOpacity: 0.18 } as const;

// The soft light under each island.
export const GLOW = { y: -1.25, width: 3.4, height: 1.7, opacity: 0.55 } as const;
