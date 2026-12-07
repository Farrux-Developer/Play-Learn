// How Physics Lab looks at its course: one orthographic camera, tilted down a little, that the
// still SVG picture (components/games/game-dev/lab.tsx) and the 3D scene
// (components/three/physics-lab-scene.tsx) share, so that the scene takes over without a jump.
// Plain numbers, without Three.js.

import {
  type Course,
  type Frame,
  HALF_WIDTH,
  HEIGHT,
  type Run,
} from "@/lib/games/game-dev/physics";

// The picture is the 480 by 270 units of every game's stage: 30 units a metre, 16 by 9 metres.
const WIDTH = 480;
const HEIGHT_UNITS = 270;
const UNITS_PER_METRE = 30;
export const METRES_WIDE = WIDTH / UNITS_PER_METRE;

// The camera looks down by this angle, so that the tops of the platforms show.
const PITCH = (20 * Math.PI) / 180;
const COS = Math.cos(PITCH);
const SIN = Math.sin(PITCH);
// The height on screen, in metres, of the bottom edge of the picture.
const BOTTOM = -0.6;

// How deep the platforms and the beam are, from the back (-) to the front (+); the robot is thinner.
export const DEPTH = 1;
export const ROBOT_DEPTH = 0.3;

export type Point = readonly [number, number];

// A point of the course, in metres, where it shows in the picture.
export function project(x: number, y: number, z = 0): Point {
  return [x * UNITS_PER_METRE, HEIGHT_UNITS - (y * COS - z * SIN - BOTTOM) * UNITS_PER_METRE];
}

// The camera of the 3D scene: where it looks, the way up and where it stands, at `distance`
// metres. Its zoom is the canvas's width in pixels over METRES_WIDE.
export function camera(distance = 40) {
  const target = [METRES_WIDE / 2, (BOTTOM + HEIGHT_UNITS / UNITS_PER_METRE / 2) / COS, 0] as const;

  return {
    target,
    up: [0, COS, -SIN] as const,
    position: [target[0], target[1] + distance * SIN, target[2] + distance * COS] as const,
  };
}

// A box seen by the camera: its front face and its top, as polygons of the picture.
export type Faces = { front: Point[]; top: Point[] };

export function boxFaces(
  left: number,
  right: number,
  bottom: number,
  top: number,
  depth: number,
): Faces {
  return {
    front: [
      project(left, bottom, depth),
      project(right, bottom, depth),
      project(right, top, depth),
      project(left, top, depth),
    ],
    top: [
      project(left, top, depth),
      project(right, top, depth),
      project(right, top, -depth),
      project(left, top, -depth),
    ],
  };
}

// The robot standing at (x, y): its box.
export function robotFaces(x: number, y: number): Faces {
  return boxFaces(x - HALF_WIDTH, x + HALF_WIDTH, y, y + HEIGHT, ROBOT_DEPTH);
}

const within = (value: number, high: number) => Math.min(high, Math.max(0, value));

// A shape's points for SVG, held inside the picture. The picture clips what lies outside it, but
// axe judges what covers the text under the picture by the shapes' own outlines: a platform that
// reached below the picture would cover the legend for it.
export const points = (shape: readonly Point[]) =>
  shape
    .map(([x, y]) => `${within(x, WIDTH).toFixed(1)},${within(y, HEIGHT_UNITS).toFixed(1)}`)
    .join(" ");

// Where the robot is `time` seconds into a run: the last frame at or before it.
export function frameAt(run: Run, time: number): Frame {
  const index = Math.min(run.frames.length - 1, Math.max(0, Math.floor(time * run.rate + 1e-9)));

  return run.frames.at(index) ?? { t: 0, x: 0, y: 0, vx: 0, vy: 0, onGround: true };
}

// The path of a run, every so often: at most `count` points, at the middle of the robot.
export function pathOf(run: Run, count = 240): { x: number; y: number }[] {
  const every = Math.max(1, Math.ceil(run.frames.length / count));
  const picked = run.frames.filter((_, index) => index % every === 0);
  const last = run.frames.at(-1);
  if (last && picked.at(-1) !== last) picked.push(last);

  return picked.map((frame) => ({ x: frame.x, y: frame.y + HEIGHT / 2 }));
}

// How long a run lasts, in seconds.
export const durationOf = (run: Run) => run.frames.at(-1)?.t ?? 0;

// The lines drawn across the course where the robot jumps and where it lets go of "run": at `x`,
// on the platform under it, whose top is `top`.
export function marksOf(course: Course): { x: number; top: number }[] {
  const at = [course.jumpAt, course.brakeAt > 0 ? course.brakeAt : undefined];

  return at.flatMap((x) => {
    if (x === undefined) return [];
    const under = course.platforms.find((platform) => platform.left <= x && x <= platform.right);

    return under ? [{ x, top: under.top }] : [];
  });
}
