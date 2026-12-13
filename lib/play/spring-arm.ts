// The engine's camera as numbers, without Three.js: an arm that holds the camera behind the
// character, turns and zooms smoothly, shortens before a wall, sways a little with the steps and
// shakes when something hits hard. components/three/play/camera-rig.tsx drives it.
import { approach } from "@/lib/play/character";

const DEGREE = Math.PI / 180;

export const ARM = {
  length: { min: 3, rest: 7, max: 11 },
  // How low and how high the camera may look from.
  pitch: { min: -8 * DEGREE, rest: 18 * DEGREE, max: 68 * DEGREE },
  // The arm turns round a point this far above the character's middle.
  pivotHeight: 1.1,
  // How quickly things are followed, per second.
  follow: 11,
  turn: 18,
  zoom: 8,
  // Away from a wall quickly, back out again slowly.
  shorten: 40,
  lengthen: 4,
  // The camera's own size, which it keeps clear of walls.
  radius: 0.25,
  shortest: 0.8,
  // Radians for a pixel of drag, and for a second of a held key.
  drag: 0.0045,
  keyTurn: 1.9,
  // The sway: metres, and steps a second at full speed.
  sway: 0.035,
  swayRate: 2.3,
  // The shake: metres at its strongest, and how fast it dies away.
  shake: 0.2,
  shakeDecay: 1.9,
} as const;

// A fall shakes the camera from this speed on, and at the second one as much as it ever does.
const SOFT_LANDING = 10;
const HARD_LANDING = 20;

export type Arm = {
  yaw: number;
  pitch: number;
  length: number;
  // Where the turn and the zoom are heading.
  wantedYaw: number;
  wantedPitch: number;
  wantedLength: number;
  // The length the walls leave it.
  reach: number;
  // Where the sway is, and how strong the shake still is, 0 to 1.
  phase: number;
  trauma: number;
};

export const restingArm = (yaw = 0): Arm => ({
  yaw,
  pitch: ARM.pitch.rest,
  length: ARM.length.rest,
  wantedYaw: yaw,
  wantedPitch: ARM.pitch.rest,
  wantedLength: ARM.length.rest,
  reach: ARM.length.rest,
  phase: 0,
  trauma: 0,
});

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

// Turns the arm by a look: pixels of drag, already multiplied by the sensitivity.
export function lookBy(arm: Arm, dx: number, dy: number, isInverted: boolean): void {
  arm.wantedYaw -= dx * ARM.drag;
  arm.wantedPitch = clamp(
    arm.wantedPitch + dy * ARM.drag * (isInverted ? -1 : 1),
    ARM.pitch.min,
    ARM.pitch.max,
  );
}

// Zooms by a ratio: above 1 is further away.
export function zoomBy(arm: Arm, ratio: number): void {
  arm.wantedLength = clamp(arm.wantedLength * ratio, ARM.length.min, ARM.length.max);
}

// How strongly a landing at `speed` shakes the camera, 0 to 1.
export function landingTrauma(speed: number): number {
  return clamp((speed - SOFT_LANDING) / (HARD_LANDING - SOFT_LANDING), 0, 1);
}

export function shakeArm(arm: Arm, trauma: number): void {
  arm.trauma = clamp(Math.max(arm.trauma, trauma), 0, 1);
}

// One frame. `free` is how much of the arm the walls leave; `pace` is the character's speed as a
// part of its full one.
export function stepArm(arm: Arm, free: number, pace: number, dt: number): void {
  arm.yaw = approach(arm.yaw, arm.wantedYaw, ARM.turn, dt);
  arm.pitch = approach(arm.pitch, arm.wantedPitch, ARM.turn, dt);
  arm.length = approach(arm.length, arm.wantedLength, ARM.zoom, dt);
  const room = Math.max(ARM.shortest, free);
  const open = Math.min(arm.length, room);
  arm.reach = approach(arm.reach, open, open < arm.reach ? ARM.shorten : ARM.lengthen, dt);
  // Never through the wall, however quickly it came.
  arm.reach = Math.min(arm.reach, room);
  arm.phase += pace * ARM.swayRate * Math.PI * 2 * dt;
  arm.trauma = Math.max(0, arm.trauma - ARM.shakeDecay * dt);
}

// The way from the pivot to the camera, one long.
export function armDirection(arm: Pick<Arm, "yaw" | "pitch">): { x: number; y: number; z: number } {
  const flat = Math.cos(arm.pitch);

  return { x: Math.sin(arm.yaw) * flat, y: Math.sin(arm.pitch), z: Math.cos(arm.yaw) * flat };
}

// How far the picture is moved off the arm: sideways and up, in metres. `time` drives the shake.
export function armOffset(
  arm: Pick<Arm, "phase" | "trauma">,
  pace: number,
  time: number,
  { hasSway, hasShake }: { hasSway: boolean; hasShake: boolean },
): { side: number; up: number } {
  const sway = hasSway ? ARM.sway * pace : 0;
  // Squared, so that a small shake is hardly there and a big one is felt.
  const shake = hasShake ? ARM.shake * arm.trauma * arm.trauma : 0;

  return {
    side: Math.sin(arm.phase / 2) * sway + Math.sin(time * 47) * shake,
    up: Math.abs(Math.sin(arm.phase / 2)) * sway + Math.sin(time * 61 + 1.3) * shake,
  };
}

// The way to go on the ground for a stick pushed `x` right and `y` forward, seen from a camera
// turned by `yaw`.
export function groundWay(yaw: number, x: number, y: number): { x: number; z: number } {
  return {
    x: x * Math.cos(yaw) - y * Math.sin(yaw),
    z: -x * Math.sin(yaw) - y * Math.cos(yaw),
  };
}
