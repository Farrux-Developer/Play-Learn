import type { Slot } from "@/lib/hero/layout";
import type { Transform } from "@/lib/landmarks/vec";

// How far an island rises and sinks from its resting height.
export const BOB_HEIGHT = 0.06;

// Longer frames, such as the first one after a pause, are cut short so that nothing jumps.
export const MAX_FRAME_SECONDS = 0.1;

// The Koshin hero: each landmark turns on its own axis at a constant speed and bobs gently; the
// positions never move, so the names under them never do. Motion is a turning astrolabe:
// measured and constant, no bounce, no overshoot.

// A full turn of an island, and of the rete under them all.
export const TURN_SECONDS = 48;
export const RETE_TURN_SECONDS = 120;
// While a fine pointer rests on an island's name, the island above it turns this fast instead.
export const QUICK_TURN_SECONDS = 6;
// One rise and fall.
const BOB_SECONDS = 6;
// How long a change of turning speed takes to settle (a time constant): the quickening eases in
// and out rather than jumping, and an island that has finished its quick lap settles onto its
// schedule over as long.
const RATE_EASE_SECONDS = 0.35;
// Closer than this to its schedule (in radians), an island is on it.
const ON_SCHEDULE = 1e-4;

// At rest each island shows a three-quarter view, a quarter turn on from the one before it, so
// that a different face of each is always toward the viewer.
const REST_YAW = -Math.PI / 6;

export const restYaw = (index: number) => REST_YAW + (index * Math.PI) / 2;

const turnRate = (quick: boolean) => (2 * Math.PI) / (quick ? QUICK_TURN_SECONDS : TURN_SECONDS);

// Island `index`'s rise from its resting height after `seconds`. Neighbours bob in opposition;
// every island is at its resting height at 0, which is the pose the still draws.
export const bobAt = (index: number, seconds: number) =>
  (index % 2 === 0 ? 1 : -1) * BOB_HEIGHT * Math.sin((2 * Math.PI * seconds) / BOB_SECONDS);

// Island `index`'s scheduled turn about its own vertical axis after `seconds`: a quarter turn from
// its neighbours, always.
export const yawAt = (index: number, seconds: number) => restYaw(index) + turnRate(false) * seconds;

// The pose of island `index` after `seconds`: its rise from the resting height and its turn.
export function landmarkPose(index: number, seconds: number) {
  return { y: bobAt(index, seconds), yaw: yawAt(index, seconds) };
}

// The rete's turn after `seconds`, in radians.
export const reteAngle = (seconds: number) => (2 * Math.PI * seconds) / RETE_TURN_SECONDS;

// An island's turn as the scene keeps it frame by frame, so that hovering its name can quicken
// it: the angle, and the speed in radians per second. The scene changes it in place.
export type Turn = { yaw: number; rate: number };

export const restTurn = (index: number): Turn => ({ yaw: restYaw(index), rate: turnRate(false) });

// Moves `turn` on by one frame of `deltaSeconds`, in place; `scheduled` is where the island's
// schedule (yawAt) stands at the end of that frame. While `quick` holds it eases toward the quick
// speed. After, an island that has been hovered is ahead of its schedule: it keeps the quick speed
// until it has finished its lap and is back on the schedule, settling onto it without passing it,
// so the quarter turns between the islands come back. A long frame, such as the first after a
// pause, is cut short.
export function stepTurn(turn: Turn, deltaSeconds: number, quick: boolean, scheduled: number) {
  const delta = Math.min(Math.max(deltaSeconds, 0), MAX_FRAME_SECONDS);
  const slow = turnRate(false);
  const full = 2 * Math.PI;
  // How much more than the schedule's own step the island has to turn this frame to be on its
  // schedule again: what is left of its lap, 0 to a full turn.
  const behind = scheduled - slow * delta - turn.yaw;
  const gap = behind - Math.floor(behind / full) * full;
  if (!quick && (gap < ON_SCHEDULE || full - gap < ON_SCHEDULE)) {
    // Pinned to the schedule, so that sums of frames never drift from it.
    turn.yaw += slow * delta + (gap > Math.PI ? gap - full : gap);
    turn.rate = slow;

    return;
  }
  const target = turnRate(true);
  let rate = target + (turn.rate - target) * Math.exp(-delta / RATE_EASE_SECONDS);
  // Off the pointer, the last stretch of the lap slows in proportion to what is left of it.
  if (!quick) rate = Math.min(rate, slow + gap / RATE_EASE_SECONDS);
  const step = ((turn.rate + rate) / 2) * delta;
  turn.yaw += quick ? step : Math.min(step, slow * delta + gap);
  turn.rate = rate;
}

// Where island `slot` stands after `seconds`, as a placement for its landmark's meshes.
export function slotTransform(slot: Slot, seconds: number, yaw?: number): Transform {
  const pose = landmarkPose(slot.index, seconds);
  const [x, y, z] = slot.position;

  return { position: [x, y + pose.y, z], rotation: [0, yaw ?? pose.yaw, 0] };
}
