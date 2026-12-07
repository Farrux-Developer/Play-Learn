// How things move in Code Islands: the character's jump and the platforms' travel. Pure, and free
// of Three.js and Rapier, so that tests can prove every stage can be finished.

import type { Platform, Stage } from "@/lib/game/stages";

// The physics runs at this fixed step, whatever the frame rate.
export const STEP_SECONDS = 1 / 60;
// Metres per second, and metres per second squared.
export const WALK_SPEED = 5;
export const JUMP_SPEED = 8;
export const GRAVITY = 20;

// The robot stands in a capsule: its centre is this far above its feet, and this wide.
export const CHARACTER_HALF_HEIGHT = 0.8;
export const CHARACTER_RADIUS = 0.4;

// A jump is still accepted this long after walking off an edge, and a press this long before
// landing still jumps.
export const COYOTE_SECONDS = 0.1;

export function jumpHeight(): number {
  return JUMP_SPEED ** 2 / (2 * GRAVITY);
}

// How far a jump carries the character before it comes down to a floor `rise` metres higher
// (lower, when negative). Zero when the floor is out of reach.
export function jumpReach(rise: number): number {
  const underRoot = JUMP_SPEED ** 2 - 2 * GRAVITY * rise;
  if (underRoot < 0) return 0;

  return (WALK_SPEED * (JUMP_SPEED + Math.sqrt(underRoot))) / GRAVITY;
}

export type Vector = { x: number; y: number; z: number };

function travel(platform: Platform, seconds: number): { offset: number; speed: number } {
  if (!platform.move) return { offset: 0, speed: 0 };
  const { distance, period, shift = 0 } = platform.move;
  const turn = 2 * Math.PI * (seconds / period + shift);

  return {
    offset: (distance / 2) * Math.sin(turn),
    speed: ((distance / 2) * 2 * Math.PI * Math.cos(turn)) / period,
  };
}

function along(platform: Platform, amount: number): Vector {
  const axis = platform.move?.axis;

  return {
    x: axis === "x" ? amount : 0,
    y: axis === "y" ? amount : 0,
    z: axis === "z" ? amount : 0,
  };
}

// The middle of a platform's top surface at a moment.
export function platformTop(platform: Platform, seconds: number): Vector {
  const moved = along(platform, travel(platform, seconds).offset);

  return { x: platform.x + moved.x, y: platform.top + moved.y, z: platform.z + moved.z };
}

export function platformVelocity(platform: Platform, seconds: number): Vector {
  return along(platform, travel(platform, seconds).speed);
}

export type Ground = {
  platform: Platform;
  velocity: Vector;
};

// How far above or below a surface the feet may be and still count as standing on it.
const STANDING_ABOVE = 0.12;
const STANDING_BELOW = 0.2;

// The platform under the character's feet, if it stands on one. `centre` is the capsule's centre.
// `isSolid` leaves out a platform that cannot be stood on at the moment: a bridge not yet raised.
export function groundUnder(
  stage: Stage,
  seconds: number,
  centre: Vector,
  isSolid: (index: number) => boolean = () => true,
): Ground | undefined {
  const feet = centre.y - CHARACTER_HALF_HEIGHT;
  for (const [index, platform] of stage.platforms.entries()) {
    if (!isSolid(index)) continue;
    const top = platformTop(platform, seconds);
    const isOver =
      Math.abs(centre.x - top.x) <= platform.width / 2 + CHARACTER_RADIUS / 2 &&
      Math.abs(centre.z - top.z) <= platform.depth / 2 + CHARACTER_RADIUS / 2;
    if (isOver && feet <= top.y + STANDING_ABOVE && feet >= top.y - STANDING_BELOW) {
      return { platform, velocity: platformVelocity(platform, seconds) };
    }
  }

  return undefined;
}

// The gap to jump from one platform to another at a moment: the empty distance between their
// edges on the ground plane, and how much higher the second one is.
export function gapBetween(
  from: Platform,
  to: Platform,
  seconds: number,
): { distance: number; rise: number } {
  const start = platformTop(from, seconds);
  const end = platformTop(to, seconds);
  const apartX = Math.max(Math.abs(end.x - start.x) - (from.width + to.width) / 2, 0);
  const apartZ = Math.max(Math.abs(end.z - start.z) - (from.depth + to.depth) / 2, 0);

  return { distance: Math.hypot(apartX, apartZ), rise: end.y - start.y };
}

// The top of the highest platform under a point that is not above it: where the robot's shadow
// lies, and where it will land. Undefined over the void.
export function surfaceBelow(
  stage: Stage,
  seconds: number,
  point: Vector,
  isSolid: (index: number) => boolean = () => true,
): number | undefined {
  let highest: number | undefined;
  for (const [index, platform] of stage.platforms.entries()) {
    if (!isSolid(index)) continue;
    const top = platformTop(platform, seconds);
    const isOver =
      Math.abs(point.x - top.x) <= platform.width / 2 &&
      Math.abs(point.z - top.z) <= platform.depth / 2;
    if (isOver && top.y <= point.y + STANDING_ABOVE && (highest === undefined || top.y > highest)) {
      highest = top.y;
    }
  }

  return highest;
}
