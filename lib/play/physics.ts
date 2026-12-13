// The one physics config of the 3D games' engine (components/three/play/): everything that decides
// how the world feels is a number here. The settings panel shows it, and a game that allows it lets
// the learner change the part called `PhysicsTuning`. Plain data, without Rapier or Three.js.
// Lengths are metres, times are seconds.

export const PHYSICS = {
  // The simulation's step. Frames come when they come; the world always moves in these steps, and
  // the picture is interpolated between the last two.
  step: 1 / 60,
  // The most dynamic bodies a scene keeps. One that drops more takes the oldest away.
  maxBodies: 24,
  // How many times a fast body may be swept within one step, so it never passes through a wall.
  ccdSubsteps: 4,
  // Below this height a body has left the world.
  floorOfWorld: -14,
} as const;

// What a learner may change, where the game allows it.
export type PhysicsTuning = {
  // Metres a second, each second, downwards.
  gravity: number;
  // How high a held jump takes the character.
  jumpHeight: number;
  // How much of their speed crates keep when they bounce, 0 to 1.
  bounce: number;
};

export const DEFAULT_TUNING: PhysicsTuning = { gravity: 20, jumpHeight: 1.9, bounce: 0.1 };

export const TUNING_RANGE = {
  gravity: { min: 4, max: 32, step: 1 },
  jumpHeight: { min: 0.8, max: 4, step: 0.1 },
  bounce: { min: 0, max: 0.9, step: 0.05 },
} as const satisfies Record<keyof PhysicsTuning, { min: number; max: number; step: number }>;

// Surfaces: how they grip and how they throw back what falls on them.
export const SURFACES = {
  clay: { friction: 0.9, restitution: 0.02 },
  wood: { friction: 0.65, restitution: 0.1 },
  stone: { friction: 0.8, restitution: 0.04 },
  rubber: { friction: 1.1, restitution: 0.7 },
} as const;

export type Surface = keyof typeof SURFACES;

// A dynamic body loses speed to the air, so nothing rolls or spins for ever.
export const DAMPING = { linear: 0.18, angular: 0.55 } as const;

export const CHARACTER = {
  // A capsule: the half height of its straight part, and its radius.
  halfHeight: 0.35,
  radius: 0.32,
  // The gap the controller keeps to what it touches.
  skin: 0.02,
  mass: 4,
  speed: 5.2,
  // How fast it reaches its speed and loses it, on the ground and in the air (per second).
  groundResponse: 14,
  airResponse: 5,
  maxFallSpeed: 22,
  // Falling is a little quicker than rising, and a released key ends the rise early.
  fallGravity: 1.35,
  releasedGravity: 2.6,
  // A jump still counts this long after leaving the ground...
  coyote: 0.1,
  // ...and this long before reaching it.
  buffer: 0.12,
  autostep: { maxHeight: 0.35, minWidth: 0.2 },
  snapToGround: 0.3,
  // Steeper than this it cannot climb, and it slides down.
  maxSlope: (48 * Math.PI) / 180,
  minSlide: (54 * Math.PI) / 180,
} as const;

// Who touches whom: each group has a bit, and a filter of the groups it meets.
const BITS = { world: 1, character: 2, crate: 4, sensor: 8 } as const;

type PhysicsGroup = keyof typeof BITS;

const MEETS: Record<Exclude<PhysicsGroup, "sensor">, readonly PhysicsGroup[]> = {
  world: ["character", "crate"],
  character: ["world", "crate", "sensor"],
  crate: ["world", "character", "crate", "sensor"],
};

// Rapier's packed form: the membership in the high 16 bits, the filter in the low 16.
export function groupsOf(group: Exclude<PhysicsGroup, "sensor">): number {
  const filter = MEETS[group].reduce((bits, other) => bits | BITS[other], 0);

  return ((BITS[group] << 16) | filter) >>> 0;
}

// What a place that waits for somebody asks for (Zone, components/three/play/engine.tsx).
export function zoneGroups(by: readonly ("character" | "crate")[]): number {
  return ((BITS.sensor << 16) | by.reduce((bits, other) => bits | BITS[other], 0)) >>> 0;
}

// What stops the camera's arm: the world alone. It asks as a character, which the world meets.
export const CAMERA_GROUPS = ((BITS.character << 16) | BITS.world) >>> 0;
