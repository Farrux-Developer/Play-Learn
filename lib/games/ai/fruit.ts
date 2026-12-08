// The fruit the pet learns from. A fruit is a point: its colour from green (-1) to red (1), and
// its softness from hard (-1) to soft (1). Each set is made by a seeded generator, or written out,
// so that every visit and every test sees the same fruit.

import type { Fruit } from "@/lib/games/ai/network";

function random(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const fruit = (points: readonly (readonly [number, number, 0 | 1])[]): Fruit[] =>
  points.map(([x, y, ripe]) => ({ x, y, ripe }));

// Ripe fruit is red and soft: one straight line can tell them apart.
export const orchard: readonly Fruit[] = fruit([
  [-0.8, -0.6, 0],
  [-0.6, 0.2, 0],
  [-0.3, -0.7, 0],
  [-0.5, 0.7, 0],
  [0.0, -0.8, 0],
  [-0.9, 0.1, 0],
  [0.7, 0.5, 1],
  [0.4, 0.6, 1],
  [0.9, -0.1, 1],
  [0.2, 0.8, 1],
  [0.6, -0.2, 1],
  [0.85, 0.85, 1],
]);

// The same orchard with more fruit, two of which are odd ones out: no line is perfect, so how
// well the pet learns depends on how it learns.
export const market: readonly Fruit[] = fruit([
  [-0.8, -0.6, 0],
  [-0.6, 0.2, 0],
  [-0.3, -0.7, 0],
  [-0.5, 0.7, 0],
  [0.0, -0.8, 0],
  [-0.9, 0.1, 0],
  [0.1, -0.4, 0],
  [0.25, -0.75, 0],
  [0.7, 0.5, 1],
  [0.4, 0.6, 1],
  [0.9, -0.1, 1],
  [0.2, 0.8, 1],
  [0.6, -0.2, 1],
  [0.5, 0.2, 1],
  [0.85, 0.85, 1],
  [0.0, 0.45, 1],
  [0.3, -0.1, 0],
  [-0.2, 0.3, 1],
]);

const RADIUS = 0.6;
// No fruit lies this close to the circle, so the answer is never a matter of rounding.
const MARGIN = 0.1;

// Tasty fruit is neither too green nor too red, too hard nor too soft: it lies inside a circle,
// which no single line can cut out. Half are tasty; `flips` of them carry the wrong label, as
// real examples sometimes do.
export function ringFruit(count: number, seed: number, flips = 0): Fruit[] {
  const next = random(seed);
  const points: Fruit[] = [];
  while (points.length < count) {
    const wanted = points.length % 2;
    const x = next() * 1.9 - 0.95;
    const y = next() * 1.9 - 0.95;
    const distance = Math.hypot(x, y);
    if (Math.abs(distance - RADIUS) < MARGIN) continue;
    const ripe = distance < RADIUS ? 1 : 0;
    if (ripe !== wanted) continue;
    points.push({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), ripe });
  }
  const pick = random(seed + 9);
  const flipped = new Set<number>();
  while (flipped.size < flips) {
    const index = Math.floor(pick() * count);
    if (flipped.has(index)) continue;
    const point = points[index];
    flipped.add(index);
    points[index] = { ...point, ripe: point.ripe === 1 ? 0 : 1 };
  }

  return points;
}
