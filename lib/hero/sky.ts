// What fills the sky behind the hero's islands: the stars of the night and the clouds of the day.
// They are placed once, the same on every run, by the rays of the resting camera of the CSS
// carousel's stage: a point of the stage, and how far behind the islands along its ray.
import { PerspectiveCamera, Vector3 } from "three";
import { CAMERA, canonicalPose } from "@/lib/hero/camera";
import { CANONICAL_ASPECT, type Vec3 } from "@/lib/hero/layout";

export type Star = {
  position: Vec3;
  // The radius on a stage 800 wide.
  size: number;
  // 0 to 1.
  brightness: number;
};

export type Cloud = {
  position: Vec3;
  // In scene units, at the cloud's own distance.
  width: number;
  height: number;
  opacity: number;
};

// How far from the camera the sky sits: the islands are about 7 to 15 away.
const STAR_DISTANCE = 40;
const CLOUD_DISTANCE = 28;
// The part of the stage the sky fills beyond its edges: a narrow stage, whose camera stands
// further back, sees more of it above and below.
const MARGIN = { x: 0.1, y: 0.35 };

// A small seeded generator (mulberry32): the sky must not change from run to run.
function random(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRestingCamera(): PerspectiveCamera {
  const camera = new PerspectiveCamera(CAMERA.fov, CANONICAL_ASPECT, CAMERA.near, CAMERA.far);
  camera.position.set(...canonicalPose.position);
  camera.lookAt(...canonicalPose.target);
  camera.updateMatrixWorld();

  return camera;
}

const camera = createRestingCamera();

// The point `distance` away from the camera on the ray through the stage point (u, v), as fractions
// from the top left corner.
function onRay(u: number, v: number, distance: number): Vec3 {
  const direction = new Vector3(u * 2 - 1, 1 - v * 2, 0.5)
    .unproject(camera)
    .sub(camera.position)
    .normalize();
  const point = camera.position.clone().addScaledVector(direction, distance);

  return [point.x, point.y, point.z];
}

const drawStars = (): readonly Star[] => {
  const next = random(20261206);

  return Array.from({ length: 80 }, () => {
    const u = -MARGIN.x + next() * (1 + 2 * MARGIN.x);
    const v = -MARGIN.y + next() * (1 + 2 * MARGIN.y);

    return {
      position: onRay(u, v, STAR_DISTANCE),
      size: 0.5 + next() * 1.0,
      brightness: 0.4 + next() * 0.6,
    };
  });
};

// Two banks of three puffs: one high on the left, one high on the right, above the ring.
const cloudSpots: readonly { u: number; v: number; width: number; height: number }[] = [
  { u: 0.07, v: 0.17, width: 4.2, height: 1.3 },
  { u: 0.19, v: 0.12, width: 3.4, height: 1.1 },
  { u: 0.28, v: 0.19, width: 3.0, height: 1.0 },
  { u: 0.74, v: 0.1, width: 3.6, height: 1.2 },
  { u: 0.86, v: 0.16, width: 4.2, height: 1.3 },
  { u: 0.96, v: 0.08, width: 3.0, height: 1.0 },
];

const drawClouds = (): readonly Cloud[] =>
  cloudSpots.map(({ u, v, width, height }, index) => ({
    position: onRay(u, v, CLOUD_DISTANCE),
    width,
    height,
    opacity: index % 3 === 1 ? 0.55 : 0.75,
  }));

export const stars = drawStars();
export const clouds = drawClouds();
