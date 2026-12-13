import { describe, expect, it } from "vitest";
import { meshBounds, triangleCount } from "@/lib/landmarks/mesh";
import {
  alongPath,
  copyTransforms,
  glowAt,
  type LandmarkModel,
  meshAt,
  modelDrawCalls,
  modelTriangles,
  type MovingPart,
  shownAt,
  spinAngle,
} from "@/lib/landmarks/model";
import { box, gem } from "@/lib/landmarks/primitives";
import { applyTransform, type Vec3 } from "@/lib/landmarks/vec";

const wood: Vec3 = [0.9, 0.8, 0.5];
const crate = box([0.1, 0.1, 0.1], wood);

const wheel: MovingPart = {
  name: "wheel",
  mesh: box([0.05, 0.6, 0.6], wood),
  pivot: [0.4, 0.5, 0],
  motion: { kind: "spin", axis: "x", turnSeconds: 8, steps: 8 },
};
const crates: MovingPart = {
  name: "crates",
  mesh: crate,
  pivot: [0, 0.05, 0],
  instances: [{}, {}, {}, {}],
  motion: {
    kind: "travel",
    path: [
      [0, 0, 1],
      [0, 0, -1],
    ],
    loopSeconds: 10,
  },
};
const nodes: MovingPart = {
  name: "nodes-2",
  mesh: gem(0.05, wood),
  pivot: [0, 1.2, 0],
  instances: [{ position: [0.2, 0, 0] }, { position: [-0.2, 0, 0] }],
  glow: true,
  motion: { kind: "pulse", periodSeconds: 4, delaySeconds: 1 },
};
const windows: MovingPart = {
  name: "windows",
  mesh: box([0.05, 0.08, 0.01], wood),
  pivot: [0, 0.3, 0.5],
  instances: [0, 1, 2].map((index) => ({ position: [index * 0.1, 0, 0] })),
  glow: true,
  motion: { kind: "sequence", periodSeconds: 4, effect: "glow" },
};
const sprite: MovingPart = {
  ...windows,
  name: "sprite",
  glow: false,
  motion: { kind: "sequence", periodSeconds: 4, effect: "show" },
};
const figure: MovingPart = {
  name: "figure",
  mesh: crate,
  pivot: [0, 0.1, 0],
  motion: { kind: "hop", to: [0.4, 0.2, 0], hopSeconds: 1, height: 0.3 },
};

const model: LandmarkModel = {
  id: "game-dev",
  lod: "scene",
  body: box([1, 0.2, 1], wood),
  parts: [wheel, crates, nodes, windows, sprite, figure],
};

const placed = (part: MovingPart, copy: number, seconds: number) =>
  copyTransforms(part, copy, seconds).reduce<Vec3>(
    (point, transform) => applyTransform(point, transform),
    [0, 0, 0],
  );

describe("spin", () => {
  it("turns in beats: a step per beat, resting between", () => {
    if (wheel.motion.kind !== "spin") throw new Error("not a spin");
    const beat = 1;

    expect(spinAngle(wheel.motion, 0)).toBe(0);
    expect(spinAngle(wheel.motion, 0.5 * beat)).toBeCloseTo(Math.PI / 4);
    expect(spinAngle(wheel.motion, 0.9 * beat)).toBeCloseTo(Math.PI / 4);
    expect(spinAngle(wheel.motion, 8)).toBeCloseTo(2 * Math.PI);
  });

  it("never turns backward", () => {
    if (wheel.motion.kind !== "spin") throw new Error("not a spin");
    let last = -Infinity;
    for (let tick = 0; tick < 200; tick += 1) {
      const angle = spinAngle(wheel.motion, tick / 20);

      expect(angle).toBeGreaterThanOrEqual(last);
      last = angle;
    }
  });
});

describe("travel", () => {
  it("spaces the copies evenly along the path and keeps them on it", () => {
    const zs = [0, 1, 2, 3].map((copy) => placed(crates, copy, 0)[2]);

    [1, 0.5, 0, -0.5].forEach((z, copy) => {
      expect(zs[copy]).toBeCloseTo(z, 10);
    });
    for (let tick = 0; tick < 100; tick += 1) {
      const z = placed(crates, 2, tick / 7)[2];

      expect(Math.abs(z)).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it("measures a point along a polyline", () => {
    const { at } = alongPath(
      [
        [0, 0, 0],
        [1, 0, 0],
        [1, 0, 1],
      ],
      0.75,
    );

    expect(at).toEqual([1, 0, 0.5]);
  });
});

describe("glow and sequence", () => {
  it("pulses a layer of nodes once per period, after its delay", () => {
    expect(glowAt(nodes, 0, 0.5)).toBe(0);
    expect(glowAt(nodes, 0, 1.5)).toBeCloseTo(1);
    expect(glowAt(nodes, 0, 3)).toBe(0);
    for (let tick = 0; tick < 100; tick += 1) {
      const level = glowAt(nodes, 1, tick / 9);

      expect(level).toBeGreaterThanOrEqual(0);
      expect(level).toBeLessThanOrEqual(1);
    }
  });

  it("lights windows one by one, then starts dark again", () => {
    const lit = (seconds: number) => [0, 1, 2].map((copy) => glowAt(windows, copy, seconds));

    expect(lit(0)).toEqual([0, 0, 0]);
    expect(lit(1.1)).toEqual([1, 0, 0]);
    expect(lit(3.5)).toEqual([1, 1, 1]);
    expect(lit(4)).toEqual([0, 0, 0]);
  });

  it("shows a sprite row by row, and gives no glow to a part that is not a lantern", () => {
    expect([0, 1, 2].map((copy) => shownAt(sprite, copy, 2.5))).toEqual([true, true, false]);
    expect(glowAt(sprite, 0, 2.5)).toBe(0);
  });
});

describe("hop", () => {
  it("leaves the ground, lands on the far platform, and comes back", () => {
    expect(placed(figure, 0, 0)).toEqual([0, 0.1, 0]);
    expect(placed(figure, 0, 0.5)[1]).toBeGreaterThan(0.3);
    expect(placed(figure, 0, 1)[0]).toBeCloseTo(0.4);
    expect(placed(figure, 0, 2)[0]).toBeCloseTo(0);
  });
});

describe("a landmark model", () => {
  it("counts its triangles copy by copy and its draw calls part by part", () => {
    const copies = 1 + 4 + 2 + 3 + 3 + 1;

    expect(modelDrawCalls(model)).toBe(7);
    expect(modelTriangles(model)).toBe(12 + 12 * (copies - 2) + 8 * 2);
    expect(triangleCount(crate)).toBe(12);
  });

  it("puts itself together at any moment without a number going wrong", () => {
    for (const seconds of [0, 0.37, 1, 2.5, 13, 47.9, 1000]) {
      const mesh = meshAt(model, seconds);

      expect(mesh.positions.every(Number.isFinite)).toBe(true);
      expect(meshBounds(mesh).max[1]).toBeLessThan(2);
    }
  });

  it("draws the sprite's rows only once they are woven", () => {
    expect(triangleCount(meshAt(model, 0))).toBeLessThan(triangleCount(meshAt(model, 3.9)));
  });
});
