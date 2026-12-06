// Where the hero's camera stands. Plain numbers, so that the CSS carousel can place its cards as
// the camera would see them without loading Three.js.
import { CANONICAL_ASPECT, RING, type Vec3 } from "@/lib/hero/layout";

export const CAMERA = {
  // Vertical field of view, in degrees.
  fov: 30,
  near: 0.5,
  far: 80,
  height: 3.4,
  target: [0, -0.3, 0] as Vec3,
} as const;

const tanHalf = Math.tan(((CAMERA.fov / 2) * Math.PI) / 180);

// How far back the camera stands on a stage of this shape: far enough that the ring's half width
// fits beside its centre. A narrow stage puts the camera further back.
export function cameraDistance(aspect: number): number {
  return RING.halfWidth / (tanHalf * Math.max(aspect, 0.5));
}

export type CameraPose = { position: Vec3; target: Vec3 };

export function restingPose(aspect: number): CameraPose {
  return { position: [0, CAMERA.height, cameraDistance(aspect)], target: CAMERA.target };
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function normalize(a: Vec3): Vec3 {
  const length = Math.hypot(...a);

  return [a[0] / length, a[1] / length, a[2] / length];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

export type Projected = {
  // Fractions of the stage from its top left corner.
  x: number;
  y: number;
  // How far along the camera's view the point lies.
  distance: number;
};

// Where `point` appears to a camera in `pose` on a stage of `aspect`, as Three.js's
// `Vector3.project` would put it.
export function project(point: Vec3, pose: CameraPose, aspect: number): Projected {
  const forward = normalize(sub(pose.target, pose.position));
  const right = normalize(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const offset = sub(point, pose.position);
  const distance = dot(offset, forward);
  const ndcX = dot(offset, right) / (distance * tanHalf * aspect);
  const ndcY = dot(offset, up) / (distance * tanHalf);

  return { x: (ndcX + 1) / 2, y: (1 - ndcY) / 2, distance };
}

// The camera of the CSS carousel, which never moves.
export const canonicalPose = restingPose(CANONICAL_ASPECT);
