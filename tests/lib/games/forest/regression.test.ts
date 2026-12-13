// The Starfield's line: its error, the formula of least squares, and gradient descent, which rolls
// down the valley at a good rate and is thrown out of it at too large a one.

import { describe, expect, it } from "vitest";
import { fireflies } from "@/lib/games/forest/berries";
import {
  RELIEF,
  descend,
  gradient,
  isSteady,
  leastSquares,
  lossSurface,
  mse,
} from "@/lib/games/forest/regression";

const cloud = fireflies(30, 51);

describe("the error of a line", () => {
  it("is the mean of the squared residuals", () => {
    expect(mse([{ x: 0.5, y: 0.7 }], 0.6, 0.2)).toBeCloseTo(0.04, 12);
    expect(
      mse(
        [
          { x: 0, y: 1 },
          { x: 1, y: 0 },
        ],
        0,
        0,
      ),
    ).toBeCloseTo(0.5, 12);
    expect(mse([], 1, 1)).toBe(0);
  });

  it("has the gradient a nudge measures", () => {
    const h = 1e-6;
    const line = { w: 0.3, b: 0.1 };
    const g = gradient(cloud, line);
    const base = mse(cloud, line.w, line.b);
    expect(g.w).toBeCloseTo((mse(cloud, line.w + h, line.b) - base) / h, 4);
    expect(g.b).toBeCloseTo((mse(cloud, line.w, line.b + h) - base) / h, 4);
    expect(gradient([], line)).toEqual({ w: 0, b: 0 });
  });

  it("is least for the line of least squares", () => {
    const best = leastSquares(cloud);
    const least = mse(cloud, best.w, best.b);
    for (const [dw, db] of [
      [0.01, 0],
      [-0.01, 0],
      [0, 0.01],
      [0, -0.01],
    ] as const) {
      expect(mse(cloud, best.w + dw, best.b + db)).toBeGreaterThan(least);
    }
    expect(leastSquares([{ x: 0.5, y: 0.3 }])).toEqual({ w: 0, b: 0.3 });
    expect(leastSquares([])).toEqual({ w: 0, b: 0 });
  });
});

describe("gradient descent", () => {
  it("rolls down to the line of least squares at a good rate", () => {
    const { path, curve } = descend(cloud, { w: 0, b: 0 }, 0.6, 2000);
    const best = leastSquares(cloud);
    expect(path.at(-1)?.w).toBeCloseTo(best.w, 6);
    expect(path.at(-1)?.b).toBeCloseTo(best.b, 6);
    expect(isSteady(curve)).toBe(true);
    expect(curve).toHaveLength(2001);
  });

  it("stalls on the slope at too small a rate", () => {
    const { curve } = descend(cloud, { w: 0, b: 0 }, 0.01, 40);
    expect(isSteady(curve)).toBe(true);
    expect(curve.at(-1)).toBeGreaterThan(0.04);
  });

  it("is thrown out of the valley at too large a rate, and stops once the error overflows", () => {
    const { curve } = descend(cloud, { w: 0, b: 0 }, 1, 40);
    expect(isSteady(curve)).toBe(false);
    expect(curve.at(-1)).toBeGreaterThan(1e12);
    const wild = descend(cloud, { w: 0, b: 0 }, 50, 400);
    expect(Number.isFinite(wild.curve.at(-1))).toBe(false);
    expect(wild.curve.length).toBeLessThan(401);
    expect(isSteady(wild.curve)).toBe(false);
  });

  it("is the same on every run", () => {
    expect(descend(cloud, { w: 0, b: 0 }, 0.3, 40)).toEqual(
      descend(cloud, { w: 0, b: 0 }, 0.3, 40),
    );
  });
});

describe("the loss relief", () => {
  it("has one height per point of the grid, least near the best line", () => {
    const heights = lossSurface(cloud);
    expect(heights).toHaveLength(RELIEF.size * RELIEF.size);
    const lowest = heights.indexOf(Math.min(...heights));
    const step = (range: readonly [number, number]) => (range[1] - range[0]) / (RELIEF.size - 1);
    const w = RELIEF.w[0] + (lowest % RELIEF.size) * step(RELIEF.w);
    const b = RELIEF.b[0] + Math.floor(lowest / RELIEF.size) * step(RELIEF.b);
    const best = leastSquares(cloud);
    expect(Math.abs(w - best.w)).toBeLessThanOrEqual(step(RELIEF.w));
    expect(Math.abs(b - best.b)).toBeLessThanOrEqual(step(RELIEF.b));
  });

  it("spans the valley's start and its floor", () => {
    expect(RELIEF.w[0]).toBeLessThanOrEqual(0);
    expect(RELIEF.b[0]).toBeLessThanOrEqual(0);
    expect(RELIEF.w[1]).toBeGreaterThan(0.6);
  });
});

describe("steady", () => {
  it("holds while the error never grows", () => {
    expect(isSteady([3, 2, 2, 1])).toBe(true);
    expect(isSteady([3, 2, 2.1, 1])).toBe(false);
    expect(isSteady([1, Number.NaN])).toBe(false);
    expect(isSteady([])).toBe(true);
  });
});
