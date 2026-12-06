// The hero's carousel described as plain data, shared by the 3D scene and the CSS carousel that
// stands in for it. This module imports no Three.js code, so Client Components may import it.
import type { DirectionId } from "@/lib/content";
import { directionPalette } from "@/lib/design-tokens";

export type Vec3 = [number, number, number];

export type IslandLayout = {
  id: DirectionId;
  // The direction's colour: its glow, its light, the tint of its page.
  color: string;
  // Radians per second of the up-and-down cycle, and where in it the island starts.
  bobSpeed: number;
  bobPhase: number;
  // Shapes the rock.
  seed: number;
};

// In ring order: the first stands in front, the next to its right, and so on around.
export const islandLayouts: Record<DirectionId, IslandLayout> = {
  web: { id: "web", color: directionPalette.web, bobSpeed: 0.9, bobPhase: 0, seed: 11 },
  ai: { id: "ai", color: directionPalette.ai, bobSpeed: 0.75, bobPhase: 1.6, seed: 23 },
  backend: {
    id: "backend",
    color: directionPalette.backend,
    bobSpeed: 0.82,
    bobPhase: 3.1,
    seed: 37,
  },
  "game-dev": {
    id: "game-dev",
    color: directionPalette.game,
    bobSpeed: 0.95,
    bobPhase: 4.4,
    seed: 41,
  },
};

// The ring the islands stand on: its radius, the height of the islands' tops, how large an island
// and its object are drawn, and the half width that the camera keeps in view at the ring's centre,
// whatever the shape of the stage.
export const RING = { radius: 3.2, y: -0.1, scale: 0.8, halfWidth: 6 } as const;

// How the CSS carousel is laid out: as the 3D camera sees the ring on a stage of this shape. The
// 3D camera keeps the ring as wide on any stage, so the cards and the objects line up across.
export const CANONICAL_ASPECT = 16 / 9;

// The lights of the 3D scene.
export const LIGHT: { ambient: number; sun: number; sunPosition: Vec3 } = {
  ambient: 1.3,
  sun: 2.6,
  sunPosition: [4, 7, 6],
};

// Where the sun stands in the day: low, in the front and to the side.
export const SUNSET_POSITION: Vec3 = [7, 3, 5];

// The soft light under each island.
export const GLOW = { y: -1.25, width: 3.4, height: 1.7, opacity: 0.55 } as const;
