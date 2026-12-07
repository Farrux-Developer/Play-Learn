// The three stages of an island of Code Islands, as data. Every island plays the same three
// layouts; its biome (lib/game/biomes.ts) makes them look its own. Metres; x to the right, y up,
// and z towards the camera, so "forward" is negative z. tests/lib/game/stages.test.ts proves each
// can be finished.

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

// A block to push onto a plate: while it rests there, the bridge stands and can be walked on.
export type Puzzle = {
  // Where the block's base starts, and the middle of the plate; both on the same platform.
  block: Spot;
  plate: Spot;
  // The platform that is the bridge: an index into `platforms`.
  bridge: number;
};

export type Stage = {
  platforms: readonly Platform[];
  // The platforms to cross, in order, from the start to the portal: indexes into `platforms`.
  route: readonly number[];
  // Where the character's feet start.
  start: Spot;
  // One per module of the stage (lib/game/session.ts).
  modules: readonly Spot[];
  portal: Spot;
  // Falling below this height sends the character back to the start.
  fallLine: number;
  puzzle?: Puzzle;
  // Where the bug monster stands, on the last stage.
  boss?: Spot;
};

export const PLATFORM_THICKNESS = 0.5;
// How close the character's centre must come to open a module, meet the boss or enter the portal.
export const MODULE_REACH = 1.1;
export const BOSS_REACH = 1.9;
export const PORTAL_REACH = 1.2;
// The block is a cube this wide. It counts as on the plate while its middle is over the plate.
export const BLOCK_SIZE = 1;
export const PLATE_SIZE = 1.6;
// How far below its place a bridge waits until the plate raises it.
export const BRIDGE_DROP = 4;

// A module floats this high above the platform it belongs to.
const above = (platform: Platform, dx = 0, dz = 0): Spot => ({
  x: platform.x + dx,
  y: platform.top + 1,
  z: platform.z + dz,
});

type Extras = {
  modulesOn: readonly (readonly [platform: number, dx?: number, dz?: number])[];
  puzzle?: Puzzle;
  boss?: Spot;
  // The portal's place relative to the middle of the last platform.
  portalShift?: { dx: number; dz: number };
};

function stage(platforms: readonly Platform[], extras: Extras): Stage {
  const first = platforms[0];
  const last = platforms[platforms.length - 1];
  const shift = extras.portalShift ?? { dx: 0, dz: 0 };

  return {
    platforms,
    route: platforms.map((_, index) => index),
    start: { x: first.x, y: first.top, z: first.z + 1 },
    modules: extras.modulesOn.map(([index, dx, dz]) => above(platforms[index], dx, dz)),
    portal: { x: last.x + shift.dx, y: last.top + 1.2, z: last.z + shift.dz },
    fallLine: Math.min(...platforms.map((platform) => platform.top)) - 8,
    ...(extras.puzzle && { puzzle: extras.puzzle }),
    ...(extras.boss && { boss: extras.boss }),
  };
}

// Still, wide platforms. The first module is straight ahead, with nothing to jump.
const first = stage(
  [
    { x: 0, z: 0, top: 0, width: 6, depth: 6 },
    { x: 0, z: -8, top: 0, width: 6, depth: 6 },
    { x: 7, z: -8, top: 1, width: 5, depth: 5 },
    { x: 7, z: -15, top: 1.5, width: 5, depth: 5 },
  ],
  { modulesOn: [[0, 0, -2], [2]] },
);

// Two moving platforms, and a gap that only the bridge crosses: push the block onto the plate.
const second = stage(
  [
    { x: 0, z: 0, top: 0, width: 5, depth: 5 },
    { x: 0, z: -6.5, top: 0, width: 3, depth: 3, move: { axis: "z", distance: 4, period: 6 } },
    { x: 0, z: -13, top: 0, width: 6, depth: 6 },
    // The bridge.
    { x: 7, z: -13, top: 0, width: 5, depth: 2.5 },
    { x: 13, z: -13, top: 0.5, width: 4, depth: 4 },
    { x: 13, z: -19, top: 1.5, width: 3, depth: 3, move: { axis: "y", distance: 2, period: 5 } },
    { x: 13, z: -25, top: 2.5, width: 4, depth: 4 },
  ],
  {
    modulesOn: [[2, -1.5, -1.5], [4]],
    puzzle: { block: { x: 1.5, y: 0, z: -11.5 }, plate: { x: 1.5, y: 0, z: -14.5 }, bridge: 3 },
  },
);

// Three moving platforms, less room on each, and the bug monster before the portal.
const third = stage(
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
    { x: 11, z: -28, top: 4, width: 6, depth: 6 },
  ],
  {
    modulesOn: [[2]],
    boss: { x: 11, y: 4, z: -28.5 },
    portalShift: { dx: 0, dz: -2 },
  },
);

// Stage 1 first.
export const stages: readonly Stage[] = [first, second, third];

export function stageAt(number: number): Stage {
  return stages[Math.min(Math.max(Math.trunc(number), 1), stages.length) - 1];
}

// Whether the block, its base's middle at `block`, stands on the plate.
export function isOnPlate(puzzle: Puzzle, block: { x: number; y: number; z: number }): boolean {
  return (
    Math.abs(block.x - puzzle.plate.x) <= PLATE_SIZE / 2 &&
    Math.abs(block.z - puzzle.plate.z) <= PLATE_SIZE / 2 &&
    Math.abs(block.y - puzzle.plate.y) <= 0.3
  );
}
