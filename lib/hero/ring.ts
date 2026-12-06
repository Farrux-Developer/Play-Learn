// The carousel's ring: where each island stands for a turn of the ring, which one is in front, and
// where the CSS carousel draws each card. Plain numbers, without Three.js.
import { canonicalPose, project } from "@/lib/hero/camera";
import { CANONICAL_ASPECT, RING, type Vec3 } from "@/lib/hero/layout";

export const SLOTS = 4;
export const QUARTER = (2 * Math.PI) / SLOTS;

// The angle of slot `index` on a ring turned by `rotation`: 0 is in front, a quarter turn is on
// the right.
export function slotAngle(index: number, rotation: number): number {
  return index * QUARTER + rotation;
}

// Where an island at `angle` stands, `spread` times as far from the centre as the ring's radius.
export function slotPosition(angle: number, spread = 1): Vec3 {
  const radius = RING.radius * spread;

  return [Math.sin(angle) * radius, RING.y, Math.cos(angle) * radius];
}

function wrap(index: number): number {
  return ((index % SLOTS) + SLOTS) % SLOTS;
}

// Which slot is nearest the front.
export function frontIndex(rotation: number): number {
  return wrap(Math.round(-rotation / QUARTER));
}

// The rotation nearest `rotation` that brings slot `index` to the front.
export function rotationFor(index: number, rotation: number): number {
  const exact = -index * QUARTER;
  const turns = Math.round((rotation - exact) / (2 * Math.PI));

  return exact + turns * 2 * Math.PI;
}

// One slot further around: 1 brings the island on the right to the front, -1 the one on the left.
export function stepRotation(rotation: number, direction: 1 | -1): number {
  return Math.round(rotation / QUARTER) * QUARTER - direction * QUARTER;
}

export type CardPose = {
  // The card's centre, as fractions of the stage.
  x: number;
  y: number;
  scale: number;
  // 0 at the back of the ring, 1 in front.
  depth: number;
};

// The distance from the camera to the ring's centre, at which a card has its natural size.
const centreDistance = project([0, RING.y, 0], canonicalPose, CANONICAL_ASPECT).distance;

// Where the CSS carousel draws the card of an island at `angle`: as the 3D camera sees the
// island's centre, scaled by its distance.
export function cardPose(angle: number, spread = 1): CardPose {
  const [x, , z] = slotPosition(angle, spread);
  // The middle of the island's object, half way up it.
  const point = project([x, RING.y + 0.55 * RING.scale, z], canonicalPose, CANONICAL_ASPECT);

  return {
    x: point.x,
    y: point.y,
    scale: centreDistance / point.distance,
    depth: (Math.cos(angle) + 1) / 2,
  };
}

// The CSS transform that puts a card where `pose` says, on a stage that is a size container, the
// card's centre on the point. `zoom` scales it further.
export function cardTransform(pose: CardPose, zoom = 1): string {
  const x = (pose.x * 100).toFixed(3);
  const y = (pose.y * 100).toFixed(3);

  return `translate(-50%, -50%) translate(${x}cqw, ${y}cqh) scale(${(pose.scale * zoom).toFixed(4)})`;
}
