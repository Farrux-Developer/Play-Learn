// The Starfield's straight line (forest-line, forest-valley, forest-mse): a line height = w * age
// + b through the fireflies, how wrong it is (the mean of the squared residuals), and gradient
// descent, which rolls the line downhill on that error, a learning rate at a time. Pure, with no
// React and no Three.js: the worker computes the loss relief with it, Node tests it, and its `mse`
// is the reference the learner's own code is compared with.

import type { Line } from "@/content/forest-schema";
import type { Firefly } from "@/lib/games/forest/berries";

// The mean squared error of the line on the fireflies: each firefly's residual (how far the line
// passes above or below it), squared, then averaged. 0 for no fireflies.
export function mse(points: readonly Firefly[], w: number, b: number): number {
  if (points.length === 0) return 0;
  let total = 0;
  for (const { x, y } of points) {
    const residual = w * x + b - y;
    total += residual * residual;
  }

  return total / points.length;
}

// Which way the error grows fastest, for w and for b.
export function gradient(points: readonly Firefly[], { w, b }: Line): Line {
  if (points.length === 0) return { w: 0, b: 0 };
  let dw = 0;
  let db = 0;
  for (const { x, y } of points) {
    const residual = w * x + b - y;
    dw += residual * x;
    db += residual;
  }

  return { w: (2 * dw) / points.length, b: (2 * db) / points.length };
}

// The line with the least error, by the formula of least squares.
export function leastSquares(points: readonly Firefly[]): Line {
  const n = points.length;
  if (n === 0) return { w: 0, b: 0 };
  let sx = 0;
  let sy = 0;
  for (const { x, y } of points) {
    sx += x;
    sy += y;
  }
  const mx = sx / n;
  const my = sy / n;
  let sxx = 0;
  let sxy = 0;
  for (const { x, y } of points) {
    sxx += (x - mx) * (x - mx);
    sxy += (x - mx) * (y - my);
  }
  const w = sxx === 0 ? 0 : sxy / sxx;

  return { w, b: my - w * mx };
}

// A roll down the valley: the line after each step (the first is `start`) and its error.
export type Descent = { path: readonly Line[]; curve: readonly number[] };

// Gradient descent from `start`, `epochs` steps of `rate`. A rate too large throws the line further
// out at every step; once the error is no longer a finite number the roll stops there.
export function descend(
  points: readonly Firefly[],
  start: Line,
  rate: number,
  epochs: number,
): Descent {
  let line = start;
  const path: Line[] = [line];
  const curve: number[] = [mse(points, line.w, line.b)];
  for (let epoch = 0; epoch < epochs; epoch++) {
    const g = gradient(points, line);
    line = { w: line.w - rate * g.w, b: line.b - rate * g.b };
    const error = mse(points, line.w, line.b);
    path.push(line);
    curve.push(error);
    if (!Number.isFinite(error)) break;
  }

  return { path, curve };
}

// How much the error may rise from one step to the next and still count as not rising: on the
// valley's floor, rounding moves it by about 1e-18.
const ROUNDING = 1e-12;

// Whether the error never grew from one step to the next: the ball stayed in the valley.
export function isSteady(curve: readonly number[]): boolean {
  return curve.every(
    (value, index) =>
      Number.isFinite(value) && (index === 0 || value <= (curve[index - 1] ?? 0) + ROUNDING),
  );
}

// The ranges of w and b the loss relief spans, and how many points it has on each side.
export type Grid = { w: readonly [number, number]; b: readonly [number, number]; size: number };

export const RELIEF: Grid = { w: [-0.6, 1.8], b: [-0.6, 1], size: 48 };

// The error at every point of the grid, row by row (b grows down the rows, w along them): the
// valley the ball rolls on.
export function lossSurface(points: readonly Firefly[], grid: Grid = RELIEF): number[] {
  const { size } = grid;
  const at = (range: readonly [number, number], i: number) =>
    range[0] + ((range[1] - range[0]) * i) / (size - 1);
  const heights: number[] = [];
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      heights.push(mse(points, at(grid.w, column), at(grid.b, row)));
    }
  }

  return heights;
}
