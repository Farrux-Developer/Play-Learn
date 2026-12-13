// World Workshop's cameras: the projection matches three's own PerspectiveCamera, the chase camera
// starts settled, aims ahead of the hero and eases by its smoothing, and mission 12's ghost run
// separates the starter from the solution by the three goals (in frame, smooth, hero size), with
// each slider's tension measured (design document, section 3, mission 12).

import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import type { InputScript, Rules, WorkshopLevel } from "@/content/workshop-schema";
import {
  type Chase,
  LOOK_AHEAD,
  type Pose,
  basisOf,
  chase,
  chaseOf,
  flagOf,
  framingOf,
  projectPoint,
  screenOf,
} from "@/lib/games/workshop/camera";
import { type Frame, HEIGHT, reachedGoal, replay, simulate } from "@/lib/games/workshop/engine";

const poses: Pose[] = [
  {
    position: [0, 0, 10],
    target: [0, 0, 0],
    up: [0, 1, 0],
    fov: 30,
    aspect: 16 / 9,
    near: 0.1,
    far: 200,
  },
  {
    position: [4, 3, 16],
    target: [4, 1, 0],
    up: [0, 1, 0],
    fov: 28,
    aspect: 16 / 9,
    near: 0.1,
    far: 200,
  },
  {
    position: [-2, 6, 8],
    target: [3, 0.5, -1],
    up: [0, 1, 0],
    fov: 60,
    aspect: 4 / 3,
    near: 0.5,
    far: 50,
  },
  {
    position: [10, 2, 30],
    target: [9, 2.5, 0],
    up: [0, 1, 0],
    fov: 15,
    aspect: 1,
    near: 0.1,
    far: 200,
  },
];
const points: [number, number, number][] = [
  [0, 0, 0],
  [3, 1.5, 0],
  [-4, 2, 1],
  [7.5, -0.5, -2],
  [9, 3, 0.25],
];

function close(got: readonly number[], wanted: readonly number[] | undefined) {
  expect(got).toHaveLength(3);
  got.forEach((value, index) => {
    expect(value).toBeCloseTo(wanted?.at(index) ?? Number.NaN, 9);
  });
}

function threeOf(pose: Pose) {
  const camera = new PerspectiveCamera(pose.fov, pose.aspect, pose.near, pose.far);
  camera.position.set(...pose.position);
  camera.up.set(...pose.up);
  camera.lookAt(...pose.target);
  camera.updateMatrixWorld();

  return camera;
}

describe("the projection", () => {
  it("shows every point where three's PerspectiveCamera shows it", () => {
    for (const pose of poses) {
      const camera = threeOf(pose);
      for (const point of points) {
        const expected = new Vector3(...point).project(camera);
        const got = projectPoint(pose, point);
        expect(got.x).toBeCloseTo(expected.x, 9);
        expect(got.y).toBeCloseTo(expected.y, 9);
        expect(got.z).toBeCloseTo(expected.z, 9);
      }
    }
  });

  it("builds the camera's axes as three's lookAt does", () => {
    for (const pose of poses) {
      const camera = threeOf(pose);
      const { right, up, forward } = basisOf(pose);
      const expected = [new Vector3(), new Vector3(), new Vector3()];
      camera.matrixWorld.extractBasis(expected[0], expected[1], expected[2]);
      const [x, y, z] = expected.map((axis) => axis.toArray());
      close(right, x);
      close(up, y);
      // three's camera looks down its own -z.
      close(
        forward.map((value) => -value),
        z,
      );
    }
  });

  it("puts the target in the middle of the screen and says what lies behind", () => {
    const pose = poses[1];
    expect(screenOf(projectPoint(pose, pose.target))).toEqual({ x: 0.5, y: 0.5 });
    expect(projectPoint(pose, [4, 3, 20]).ahead).toBeLessThan(0);
  });
});

const still = (x: number, vx: number): Frame => ({ t: 0, x, y: 0, vx, vy: 0, onGround: true });

describe("the chase camera", () => {
  const rigid: Chase = { fov: 30, height: 2, distance: 16, smoothing: 1 };

  it("starts settled on the hero plus the look-ahead, and stands above and in front of it", () => {
    const first = chase([still(5, 3)], rigid).at(0);
    expect(first?.target).toEqual([5 + LOOK_AHEAD, HEIGHT / 2, 0]);
    expect(first?.position).toEqual([5 + LOOK_AHEAD, HEIGHT / 2 + 2, 16]);
  });

  it("keeps aiming the way the hero last ran while it stands", () => {
    const aims = chase([still(5, -3), still(5, 0), still(5, 0)], rigid).map(
      (pose) => pose.target[0],
    );
    expect(aims).toEqual([5 - LOOK_AHEAD, 5 - LOOK_AHEAD, 5 - LOOK_AHEAD]);
  });

  it("moves its smoothing's share of the way each frame", () => {
    const aims = chase([still(0, 3), still(0, -3), still(0, -3)], {
      ...rigid,
      smoothing: 0.25,
    }).map((pose) => pose.target[0]);
    expect(aims[1]).toBeCloseTo(3 - 0.25 * 6, 12);
    expect(aims[2]).toBeCloseTo((aims[1] ?? 0) + 0.25 * (-3 - (aims[1] ?? 0)), 12);
  });

  it("falls back on the Game view's camera for the sliders a mission does not have", () => {
    expect(chaseOf({ fov: 40 })).toEqual({ fov: 40, height: 2, distance: 16, smoothing: 0.15 });
  });
});

// Mission 12's level and ghost (design document, section 3, "Measured (K4)"): the robot starts on
// a tower, runs right and drops off its edge, runs on under the high shelf, turns back at 10.8 m and
// jumps onto the shelf, where the flag stands.
const rules: Rules = { gravity: 9.8, jump: 7, run: 3, friction: 20, coyote: 0, buffer: 0 };
const level: WorkshopLevel = {
  width: 12,
  height: 7,
  solids: [
    { mesh: { left: 0, right: 2, bottom: -1, top: 5 } },
    { mesh: { left: 2, right: 12, bottom: -1, top: 0 } },
    { mesh: { left: 6, right: 8.5, bottom: 1.7, top: 2 } },
  ],
  start: { x: 0.8, y: 5 },
  goal: { solid: 2, left: 6, right: 8.5, rest: true },
};
const right = { left: false, right: true, jump: false };
const left = { left: true, right: false, jump: false };
const script: InputScript = [
  { tick: 0, keys: right },
  { tick: 200, keys: left },
  { tick: 207, keys: { ...left, jump: true } },
  { tick: 208, keys: left },
  { tick: 268, keys: { left: false, right: false, jump: false } },
];

describe("workshop-camera's ghost run", () => {
  const run = simulate(level, rules, replay(script));
  const framing = (fov: number, height: number, distance: number, smoothing: number) =>
    framingOf(level, run.frames, { fov, height, distance, smoothing });
  const passes = (measured: ReturnType<typeof framing>) =>
    measured.inside === measured.total && measured.heroMove <= 15 && measured.heroSize >= 7;

  it("drops from the tower, turns back and comes to rest under the flag", () => {
    expect(run.ending).toBe("stopped");
    expect(reachedGoal(level, run)).toBe(true);
    expect(run.x).toBeCloseTo(7.2, 6);
    expect(run.ticks).toBe(291);
    expect(run.bonked).toBe(false);
    expect(run.script).toEqual(script);
    expect(flagOf(level)).toEqual({ x: 7.25, bottom: 2, top: 3.2 });
  });

  it("fails the starter twice: the flag is out of a near, narrow view, and a rigid camera snaps", () => {
    const starter = framing(20, 0, 8, 1);
    expect(starter.inside).toBe(0);
    expect(starter.heroMove).toBeGreaterThan(100);
    expect(starter.jumpAt).toBe(201);
    expect(starter.heroSize).toBeGreaterThan(7);
  });

  it("passes the solution with room on every goal", () => {
    const solution = framing(30, 2, 16, 0.15);
    expect(solution.inside).toBe(solution.total);
    expect(solution.heroMove).toBeCloseTo(5.31, 2);
    expect(solution.heroSize).toBeCloseTo(9.07, 2);
    expect(passes(solution)).toBe(true);
  });

  it("refuses a camera that follows too tightly: the look-ahead flips across the screen", () => {
    expect(framing(30, 2, 16, 1).heroMove).toBeCloseTo(39.06, 2);
    expect(framing(30, 2, 16, 0.5).heroMove).toBeGreaterThan(15);
    expect(passes(framing(30, 2, 16, 0.3))).toBe(true);
  });

  it("loses the flag when the camera comes too near or narrows, and the hero when it goes far", () => {
    expect(framing(30, 2, 14, 0.15).firstOut).toBe(193);
    expect(framing(20, 2, 16, 0.15).inside).toBeLessThan(292);
    expect(framing(40, 2, 16, 0.15).heroSize).toBeLessThan(7);
    expect(framing(30, 2, 25, 0.15).heroSize).toBeLessThan(7);
    expect(passes(framing(30, 2, 20, 0.15))).toBe(true);
  });

  it("keeps a lazy camera on the hero at this level's speeds", () => {
    // Its lag, 0.82 m for every m/s at 0.02, stays inside the look-ahead and the view.
    expect(passes(framing(30, 2, 16, 0.02))).toBe(true);
  });
});
