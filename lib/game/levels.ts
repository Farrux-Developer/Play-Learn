// The three levels of Code Quest, as data. Metres; x to the right, y up, and z towards the
// camera, so "forward" is negative z. tests/lib/game/levels.test.ts proves each can be finished.

export type Platform = {
  // The middle of the top surface, where the platform rests.
  x: number;
  z: number;
  top: number;
  width: number;
  depth: number;
  // A moving platform swings `distance` metres in all along one axis, around its resting place,
  // once per `period` seconds. `shift` is where in that swing it starts, from 0 to 1.
  move?: { axis: "x" | "y" | "z"; distance: number; period: number; shift?: number };
};

export type Spot = { x: number; y: number; z: number };

export type Level = {
  platforms: readonly Platform[];
  // The platforms to cross, in order, from the start to the portal: indexes into `platforms`.
  route: readonly number[];
  // Where the character's feet start.
  start: Spot;
  // One per question of the level (lib/game/session.ts).
  fragments: readonly Spot[];
  portal: Spot;
  // Falling below this height sends the character back to the start.
  fallLine: number;
};

export const PLATFORM_THICKNESS = 0.5;
// How close the character's centre must come to collect a fragment or enter the portal.
export const FRAGMENT_REACH = 1.1;
export const PORTAL_REACH = 1.2;

// A fragment floats this high above the platform it belongs to.
const above = (platform: Platform, dx = 0, dz = 0): Spot => ({
  x: platform.x + dx,
  y: platform.top + 1,
  z: platform.z + dz,
});

function level(
  platforms: readonly Platform[],
  fragmentsOn: readonly (readonly [platform: number, dx?: number, dz?: number])[],
): Level {
  const first = platforms[0];
  const last = platforms[platforms.length - 1];

  return {
    platforms,
    route: platforms.map((_, index) => index),
    start: { x: first.x, y: first.top, z: first.z + 1 },
    fragments: fragmentsOn.map(([index, dx, dz]) => above(platforms[index], dx, dz)),
    portal: { x: last.x, y: last.top + 1.2, z: last.z },
    fallLine: Math.min(...platforms.map((platform) => platform.top)) - 8,
  };
}

// Still, wide platforms. The first fragment is straight ahead, with nothing to jump.
const first = level(
  [
    { x: 0, z: 0, top: 0, width: 6, depth: 6 },
    { x: 0, z: -8, top: 0, width: 6, depth: 6 },
    { x: 7, z: -8, top: 1, width: 5, depth: 5 },
    { x: 7, z: -15, top: 1.5, width: 5, depth: 5 },
  ],
  [[0, 0, -2], [1], [2]],
);

// Two moving platforms: one carries across a gap, one lifts to the upper floor.
const second = level(
  [
    { x: 0, z: 0, top: 0, width: 5, depth: 5 },
    { x: 0, z: -6.5, top: 0, width: 3, depth: 3, move: { axis: "z", distance: 4, period: 6 } },
    { x: 0, z: -13, top: 0, width: 5, depth: 5 },
    { x: -6.5, z: -13, top: 1, width: 4, depth: 4 },
    { x: -6.5, z: -19, top: 2, width: 3, depth: 3, move: { axis: "y", distance: 2, period: 5 } },
    { x: -6.5, z: -25, top: 3, width: 4, depth: 4 },
    { x: 0, z: -25, top: 3, width: 4, depth: 4 },
    { x: 6, z: -25, top: 3.5, width: 4, depth: 4 },
  ],
  [[2], [3], [5], [6]],
);

// Four moving platforms, and less room on every one.
const third = level(
  [
    { x: 0, z: 0, top: 0, width: 4, depth: 4 },
    { x: 0, z: -5.5, top: 0, width: 2.5, depth: 2.5, move: { axis: "x", distance: 6, period: 5 } },
    { x: 0, z: -10.75, top: 0.5, width: 3, depth: 3 },
    {
      x: 5,
      z: -10.75,
      top: 0.5,
      width: 2.5,
      depth: 2.5,
      move: { axis: "x", distance: 3, period: 4 },
    },
    { x: 11, z: -10.75, top: 0.5, width: 3, depth: 3 },
    { x: 11, z: -16, top: 2, width: 2.5, depth: 2.5, move: { axis: "y", distance: 3, period: 6 } },
    { x: 11, z: -21.5, top: 3.5, width: 3, depth: 3 },
    { x: 5.5, z: -21.5, top: 4, width: 3, depth: 3 },
    {
      x: 0.5,
      z: -24,
      top: 4,
      width: 2.5,
      depth: 2.5,
      move: { axis: "z", distance: 5, period: 5 },
    },
    { x: 0.5, z: -31.5, top: 4, width: 3, depth: 3 },
    { x: 0.5, z: -37, top: 4.5, width: 3, depth: 3 },
  ],
  [[2], [4], [6], [7], [9]],
);

// Level 1 first.
export const levels: readonly Level[] = [first, second, third];

export function levelAt(number: number): Level {
  return levels[Math.min(Math.max(Math.trunc(number), 1), levels.length) - 1];
}
