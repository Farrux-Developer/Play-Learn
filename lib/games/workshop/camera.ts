// World Workshop's cameras as plain numbers (docs/superpowers/specs/2026-12-11-world-workshop-design.md,
// section 3, mission 12, and section 5): a perspective camera given by where it stands, where it
// looks, its field of view and its aspect, and the point of the screen where it shows a point of
// the level. The SVG picture and the 3D scene share these numbers, so the scene takes over without
// a jump; tests/lib/games/workshop/camera.test.ts checks the projection against three's own
// PerspectiveCamera, which this module never imports.
//
// The chase camera of workshop-camera follows the hero plus a look-ahead in the direction it runs,
// moving `smoothing` of the way to that target each tick. `framingOf` measures what mission 12's
// goals ask: the hero and the flag inside the view, how far the hero jumps across the screen in
// one tick, and how tall it stands on it.
// Units are metres; y points up; the level lies in the plane z = 0 and the camera stands in front,
// at z > 0.

import type { Settings, WorkshopLevel } from "@/content/workshop-schema";
import { type Frame, HALF_WIDTH, HEIGHT, colliderOf } from "@/lib/games/workshop/engine";

export type Vec3 = readonly [number, number, number];

// A perspective camera: three's PerspectiveCamera with `position`, `up` and `lookAt(target)`.
// `fov` is the vertical field of view in degrees.
export type Pose = {
  position: Vec3;
  target: Vec3;
  up: Vec3;
  fov: number;
  aspect: number;
  near: number;
  far: number;
};

// The Game view is 16 by 9, like every game's stage.
export const ASPECT = 16 / 9;
const NEAR = 0.1;
const FAR = 200;
const UP: Vec3 = [0, 1, 0];

// A point as the camera shows it: x and y in normalised device coordinates (-1 to 1 across the
// view, y up), z the depth from -1 at the near plane to 1 at the far one, and `ahead` the distance
// in front of the camera (not positive behind it).
export type Projected = { x: number; y: number; z: number; ahead: number };

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
function unit(a: Vec3): Vec3 {
  const length = Math.hypot(a[0], a[1], a[2]);

  return length === 0 ? [0, 0, 0] : [a[0] / length, a[1] / length, a[2] / length];
}

// The camera's axes: right, up and forward (towards the target), as three's lookAt builds them.
export function basisOf(pose: Pose): { right: Vec3; up: Vec3; forward: Vec3 } {
  const forward = unit(sub(pose.target, pose.position));
  const right = unit(cross(forward, pose.up));

  return { right, up: cross(right, forward), forward };
}

// Where `point` shows in the view: three's `Vector3.project(camera)`.
export function projectPoint(pose: Pose, point: Vec3): Projected {
  const { right, up, forward } = basisOf(pose);
  const offset = sub(point, pose.position);
  const ahead = dot(offset, forward);
  const half = Math.tan((pose.fov * Math.PI) / 360);
  const { near, far } = pose;

  return {
    x: dot(offset, right) / (ahead * half * pose.aspect),
    y: dot(offset, up) / (ahead * half),
    z: ((far + near) * ahead - 2 * far * near) / ((far - near) * ahead),
    ahead,
  };
}

// A point of the view as a share of the screen, from its top left corner: 0 to 1 across, 0 to 1
// down.
export const screenOf = (point: Projected) => ({ x: (point.x + 1) / 2, y: (1 - point.y) / 2 });

// ---------------------------------------------------------------------------------------------
// workshop-camera's chase camera.

// How far ahead of the hero the camera aims, in metres, in the direction the hero runs: fixed, and
// shown in the annotation.
export const LOOK_AHEAD = 3;

// The four sliders of mission 12, and what a mission without them uses: Physics Lab's view, fov 28
// at 16 m, a little above the hero, following gently.
export type Chase = { fov: number; height: number; distance: number; smoothing: number };
export const GAME_CHASE: Chase = { fov: 28, height: 2, distance: 16, smoothing: 0.15 };

export function chaseOf(settings: Settings, fallback: Chase = GAME_CHASE): Chase {
  return {
    fov: settings.fov ?? fallback.fov,
    height: settings.height ?? fallback.height,
    distance: settings.distance ?? fallback.distance,
    smoothing: settings.smoothing ?? fallback.smoothing,
  };
}

// The camera at every frame of a run. It aims at the middle of the hero plus LOOK_AHEAD in the
// direction the hero last ran (right at first), starts settled on its first aim, and then moves
// `smoothing` of the way there each frame. It stands `height` above its aim and `distance` in front
// of the level, looking at its aim.
export function chase(frames: readonly Frame[], camera: Chase, aspect = ASPECT): Pose[] {
  let direction = 1;
  let aim: [number, number] | null = null;

  return frames.map((frame) => {
    if (frame.vx > 1e-9) direction = 1;
    if (frame.vx < -1e-9) direction = -1;
    const wanted: [number, number] = [frame.x + LOOK_AHEAD * direction, frame.y + HEIGHT / 2];
    aim =
      aim === null
        ? wanted
        : [
            aim[0] + camera.smoothing * (wanted[0] - aim[0]),
            aim[1] + camera.smoothing * (wanted[1] - aim[1]),
          ];

    return {
      position: [aim[0], aim[1] + camera.height, camera.distance],
      target: [aim[0], aim[1], 0],
      up: UP,
      fov: camera.fov,
      aspect,
      near: NEAR,
      far: FAR,
    };
  });
}

// The goal's flag: a pole of FLAG_HEIGHT in the middle of the goal's stretch, on its solid.
export const FLAG_HEIGHT = 1.2;

export function flagOf(level: WorkshopLevel): { x: number; bottom: number; top: number } {
  const { goal } = level;
  const solid = level.solids.at(goal.solid);
  const box = solid === undefined ? { ...goal, bottom: 0, top: 0 } : colliderOf(solid);
  const left = Math.max(goal.left, box.left);
  const right = Math.min(goal.right, box.right);

  return { x: (left + right) / 2, bottom: box.top, top: box.top + FLAG_HEIGHT };
}

// How far inside the view's edges the hero and the flag must stay, as a share of the screen.
export const FRAME_MARGIN = 0.05;

export type Framing = {
  // The frames that show the hero and the flag inside the margin, of how many.
  inside: number;
  total: number;
  // The first frame that does not, or null.
  firstOut: number | null;
  // The most the hero's middle moves across the screen from one frame to the next, in per cent of
  // the screen along the axis it moves most on, and the frame it does it at.
  heroMove: number;
  jumpAt: number | null;
  // The least the hero stands tall on the screen, in per cent of its height.
  heroSize: number;
};

const shows = (point: Projected) => {
  if (point.ahead <= 0 || point.z > 1) return false;
  const screen = screenOf(point);

  return (
    screen.x >= FRAME_MARGIN &&
    screen.x <= 1 - FRAME_MARGIN &&
    screen.y >= FRAME_MARGIN &&
    screen.y <= 1 - FRAME_MARGIN
  );
};

// What the camera makes of a run, frame by frame.
export function framingOf(level: WorkshopLevel, frames: readonly Frame[], camera: Chase): Framing {
  const poses = chase(frames, camera);
  const flag = flagOf(level);
  let inside = 0;
  let firstOut: number | null = null;
  let heroMove = 0;
  let jumpAt: number | null = null;
  let heroSize = Infinity;
  let previous: { x: number; y: number } | null = null;
  frames.forEach((frame, index) => {
    const pose = poses.at(index);
    if (pose === undefined) return;
    const at = (x: number, y: number) => projectPoint(pose, [x, y, 0]);
    const corners = [
      at(frame.x - HALF_WIDTH, frame.y),
      at(frame.x + HALF_WIDTH, frame.y),
      at(frame.x - HALF_WIDTH, frame.y + HEIGHT),
      at(frame.x + HALF_WIDTH, frame.y + HEIGHT),
    ];
    const seen = [...corners, at(flag.x, flag.bottom), at(flag.x, flag.top)].every(shows);
    if (seen) inside += 1;
    else firstOut ??= index;

    const feet = screenOf(at(frame.x, frame.y));
    const head = screenOf(at(frame.x, frame.y + HEIGHT));
    const middle = { x: (feet.x + head.x) / 2, y: (feet.y + head.y) / 2 };
    heroSize = Math.min(heroSize, 100 * Math.abs(feet.y - head.y));
    if (previous !== null) {
      const move = 100 * Math.max(Math.abs(middle.x - previous.x), Math.abs(middle.y - previous.y));
      if (move > heroMove) {
        heroMove = move;
        jumpAt = index;
      }
    }
    previous = middle;
  });

  return {
    inside,
    total: frames.length,
    firstOut,
    heroMove,
    jumpAt,
    heroSize: Number.isFinite(heroSize) ? heroSize : 0,
  };
}
