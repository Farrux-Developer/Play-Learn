// What the creatures of Neuro-Forest learn from: berries, and the fireflies of the Starfield. A
// berry is a point of four features, each from -1 to 1: its hue (blue to red), its spots (none to
// covered), its size (small to big) and its smell (none to strong). It is edible (1) or
// poisonous (0); some also say which grove of the Fog Forest they grew in, or which moss they grew
// on. Every set is written out or made by a seeded generator that uses only arithmetic (no
// `Math.random`, no `Math.sin` or `Math.log`, whose last digit may differ between engines), and its
// numbers are rounded to two decimals, so every visit, every device and every test sees the same
// berries. Pure, with no React and no Three.js.

import type { Example } from "@/lib/games/forest/network";
import { mulberry32 } from "@/lib/games/forest/random";

export const features = ["hue", "spots", "size", "smell"] as const;
export type Feature = (typeof features)[number];

// The two mosses of the Fair Forest.
export type Moss = "blue" | "red";

export type Berry = {
  hue: number;
  spots: number;
  size: number;
  smell: number;
  edible: 0 | 1;
  // The grove of the Fog Forest it grew in, from 0 (forest-gather).
  grove?: number;
  // The moss it grew on (forest-fair).
  moss?: Moss;
};

// A firefly of the Starfield, for the line missions: its age (x, from 0 to 1) and the height it
// flies at (y). The learner's `mse(points, w, b)` reads exactly these two names.
export type Firefly = { x: number; y: number };

const round = (value: number) => Number(value.toFixed(2));

const clampUnit = (value: number) => Math.max(-0.95, Math.min(0.95, value));

const berry = (
  hue: number,
  spots: number,
  edible: 0 | 1,
  rest: Partial<Omit<Berry, "hue" | "spots" | "edible">> = {},
): Berry => ({ hue, spots, size: 0, smell: 0, edible, ...rest });

// What the creature sees of a berry: the chosen features, in the order of `features`, and its class.
export function exampleOf(
  { edible, ...seen }: Berry,
  chosen: readonly Feature[] = ["hue", "spots"],
): Example {
  return { input: features.filter((f) => chosen.includes(f)).map((f) => seen[f]), label: edible };
}

export function examplesOf(berries: readonly Berry[], chosen?: readonly Feature[]): Example[] {
  return berries.map((b) => exampleOf(b, chosen));
}

const written = (points: readonly (readonly [number, number, 0 | 1])[]): Berry[] =>
  points.map(([hue, spots, edible]) => berry(hue, spots, edible));

// The Clearing's first twelve berries: edible ones are red and spotted, and one straight line can
// tell them apart. Neuro-Pet's orchard (colour, softness), berry for fruit.
export const clearing: readonly Berry[] = written([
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

// The same clearing with more berries, two of which are odd ones out: no line is perfect, so how
// well the creatures learn depends on how they learn. Neuro-Pet's market.
export const meadow: readonly Berry[] = written([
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

// The berries with `count` labels turned wrong, picked by the seed: someone else's careless
// sorting (forest-mislabel), or the noise real examples carry (forest-knn). `wrong` lists the
// indices that were turned, in order.
export function mislabel(
  berries: readonly Berry[],
  count: number,
  seed: number,
): { berries: Berry[]; wrong: number[] } {
  const pick = mulberry32(seed);
  const result = [...berries];
  const wrong = new Set<number>();
  const wanted = Math.min(count, berries.length);
  while (wrong.size < wanted) {
    const index = Math.floor(pick() * berries.length);
    const current = result[index];
    if (wrong.has(index)) continue;
    wrong.add(index);
    result[index] = { ...current, edible: current.edible === 1 ? 0 : 1 };
  }

  return { berries: result, wrong: [...wrong].sort((a, b) => a - b) };
}

// Noise about the mean, from -spread to spread: the mean of four draws (Irwin-Hall), which
// gathers near the middle as a bell does, with arithmetic only.
function bell(next: () => number, spread: number): number {
  return (next() + next() + next() + next() - 2) * 0.5 * spread;
}

// Where the two kinds of berry gather in the Clearing, on hue and spots.
export const EDIBLE_CENTRE = { hue: 0.45, spots: 0.35 } as const;
export const POISON_CENTRE = { hue: -0.4, spots: -0.3 } as const;

// Two clouds of berries about the two centres, edible and poisonous by turns: the means and the
// nearest neighbours of the Clearing (forest-centroid, forest-knn). The larger `spread`, the more
// the clouds overlap.
export function clusterBerries(count: number, seed: number, spread: number): Berry[] {
  const next = mulberry32(seed);

  return Array.from({ length: count }, (_, index) => {
    const edible = index % 2 === 1 ? 1 : 0;
    const centre = edible === 1 ? EDIBLE_CENTRE : POISON_CENTRE;

    return berry(
      round(clampUnit(centre.hue + bell(next, spread))),
      round(clampUnit(centre.spots + bell(next, spread))),
      edible,
    );
  });
}

const RING_RADIUS = 0.6;
// No ring berry lies this close to the circle, so its class is never a matter of rounding.
const RING_MARGIN = 0.1;

// Edible berries lie inside a circle, which no single line can cut out (forest-ring, forest-fog).
// Half are edible; `flips` of them carry the wrong label, as real examples sometimes do.
// Neuro-Pet's ringFruit: the same seed gives the same berries.
export function ringBerries(count: number, seed: number, flips = 0): Berry[] {
  const next = mulberry32(seed);
  const points: Berry[] = [];
  while (points.length < count) {
    const wanted = points.length % 2;
    const hue = next() * 1.9 - 0.95;
    const spots = next() * 1.9 - 0.95;
    const distance = Math.sqrt(hue * hue + spots * spots);
    if (Math.abs(distance - RING_RADIUS) < RING_MARGIN) continue;
    const edible = distance < RING_RADIUS ? 1 : 0;
    if (edible !== wanted) continue;
    points.push(berry(round(hue), round(spots), edible));
  }

  return flips === 0 ? points : mislabel(points, flips, seed + 9).berries;
}

// The Fog Forest's groves, on the circle where edible berries end: each grove holds only part of
// the circle's edge, so creatures that learned in one grove guess wrong in the others.
export const groveCentres: readonly { hue: number; spots: number }[] = [
  { hue: 0.55, spots: 0 },
  { hue: 0.17, spots: 0.52 },
  { hue: -0.45, spots: 0.32 },
  { hue: -0.45, spots: -0.32 },
  { hue: 0.17, spots: -0.52 },
];
const GROVE_HALF_WIDTH = 0.35;
const GROVE_MARGIN = 0.06;

// The berries of one grove (forest-gather): within a square about its centre, labelled by the same
// circle as the ring.
export function groveBerries(grove: number, count: number, seed: number): Berry[] {
  const centre = groveCentres[grove] ?? { hue: 0, spots: 0 };
  const next = mulberry32(seed + grove * 31);
  const points: Berry[] = [];
  while (points.length < count) {
    const hue = clampUnit(centre.hue + (next() * 2 - 1) * GROVE_HALF_WIDTH);
    const spots = clampUnit(centre.spots + (next() * 2 - 1) * GROVE_HALF_WIDTH);
    const distance = Math.sqrt(hue * hue + spots * spots);
    if (Math.abs(distance - RING_RADIUS) < GROVE_MARGIN) continue;
    points.push(berry(round(hue), round(spots), distance < RING_RADIUS ? 1 : 0, { grove }));
  }

  return points;
}

// The Fair Forest. Berries on blue moss are bluish (hue below zero), on red moss reddish. The rule
// is the same for both: a berry is edible when its spots lie above a V, `spots > 0.9 |hue| - 0.35`.
// Taught on blue moss alone, the creatures learn only the V's left arm and carry it on into the
// red moss, where it is wrong (forest-fair).
const MOSS_MARGIN = 0.1;

const mossEdge = (hue: number) => 0.9 * Math.abs(hue) - 0.35;

export function mossBerries(moss: Moss, count: number, seed: number): Berry[] {
  const next = mulberry32(seed + (moss === "red" ? 7919 : 0));
  const points: Berry[] = [];
  while (points.length < count) {
    const wanted = points.length % 2;
    const side = 0.1 + next() * 0.85;
    const hue = round(moss === "red" ? side : -side);
    const spots = round(next() * 1.9 - 0.95);
    const above = spots - mossEdge(hue);
    if (Math.abs(above) < MOSS_MARGIN) continue;
    const edible = above > 0 ? 1 : 0;
    if (edible !== wanted) continue;
    points.push(berry(hue, spots, edible, { moss }));
  }

  return points;
}

// The berries of forest-features: all four features show, but only hue, spots and smell decide
// (`hue + smell - spots > 0`); size is noise. Colour alone is right only about two times in three.
// With `misleading` above 0, that share of the berries happen to be big when edible and small when
// poisonous, as a small sample can make a feature look useful when it is not: creatures that look
// at size then judge new berries worse.
const SCENT_MARGIN = 0.15;

export function scentBerries(count: number, seed: number, misleading = 0): Berry[] {
  const next = mulberry32(seed);
  const points: Berry[] = [];
  while (points.length < count) {
    const wanted = points.length % 2;
    const [hue, spots, size, smell] = [next(), next(), next(), next()].map((value) =>
      round(value * 1.9 - 0.95),
    ) as [number, number, number, number];
    const misleads = next() < misleading;
    const score = hue + smell - spots;
    if (Math.abs(score) < SCENT_MARGIN) continue;
    const edible = score > 0 ? 1 : 0;
    if (edible !== wanted) continue;
    const shown = misleads ? (edible === 1 ? Math.abs(size) : -Math.abs(size)) : size;
    points.push({ hue, spots, size: shown, smell, edible });
  }

  return points;
}

// The line the fireflies follow, which the learner looks for: height = SLOPE * age + INTERCEPT.
export const FIREFLY_SLOPE = 0.6;
export const FIREFLY_INTERCEPT = 0.2;

// A cloud of fireflies about that line, each a little above or below it (forest-line,
// forest-valley, forest-mse).
export function fireflies(count: number, seed: number, spread = 0.2): Firefly[] {
  const next = mulberry32(seed);

  return Array.from({ length: count }, () => {
    const x = round(0.05 + next() * 0.9);

    return { x, y: round(FIREFLY_SLOPE * x + FIREFLY_INTERCEPT + bell(next, spread)) };
  });
}
