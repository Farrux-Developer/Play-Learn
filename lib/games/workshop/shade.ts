// World Workshop's 3D Studio, workshop-shader (docs/superpowers/specs/2026-12-11-world-workshop-design.md,
// section 3, mission 13): the portal panel's target pattern, the sampler that runs the learner's
// `fragment(u, v, t)` over a grid and compares it with the target, the texture the portal shows,
// and the key light that lights the robot and the deck, with the contrast between them. The
// learner never writes GLSL: the portal is a DataTexture filled from these numbers.
//
// Pure arithmetic without imports: the worker samples the learner's function with it, the page
// lights the scene with it, and Node tests it. Colours are sRGB, each channel from 0 to 1.

export type Rgb = readonly [number, number, number];
export type Fragment = (u: number, v: number, t: number) => unknown;

// The Game Dev island's marigold, oklch(0.80 0.14 72), and its madder, oklch(0.52 0.16 25), in
// sRGB (the redesign's palette, section 2).
export const MARIGOLD: Rgb = [0.96, 0.681, 0.293];
export const MADDER: Rgb = [0.701, 0.216, 0.213];

// Between `a` and `b` by `amount`, as GLSL's mix.
export const mix = (a: Rgb, b: Rgb, amount: number): Rgb => [
  a[0] + (b[0] - a[0]) * amount,
  a[1] + (b[1] - a[1]) * amount,
  a[2] + (b[2] - a[2]) * amount,
];

// The target patterns. `rings`: marigold to madder rings round the panel's centre that drift
// outwards with time; `d` is twice the distance from the centre, so 1 at the middle of an edge.
const patterns = {
  rings: (u: number, v: number, t: number): Rgb => {
    const d = 2 * Math.hypot(u - 0.5, v - 0.5);

    return mix(MARIGOLD, MADDER, 0.5 + 0.5 * Math.sin(12 * d - 3 * t));
  },
} as const;
export type PatternName = keyof typeof patterns;
export const patternOf = (name: PatternName) => patterns[name];

// What the function returned, as a colour: three finite numbers from 0 to 1, or null.
export function colourOf(value: unknown): Rgb | null {
  if (!Array.isArray(value) || value.length !== 3) return null;
  const items: unknown[] = value;
  const [r, g, b] = items;
  const channel = (c: unknown) => typeof c === "number" && Number.isFinite(c) && c >= 0 && c <= 1;

  return channel(r) && channel(g) && channel(b) ? [r as number, g as number, b as number] : null;
}

// How far the learner's function is from the target, sampled at the centres of a `samples` by
// `samples` grid at each of `times`: the mean and the largest difference of a channel, and how many
// samples were not a colour (an array of three numbers from 0 to 1), which counts as the largest
// difference there is. An error the function throws goes to the caller.
export type Comparison = {
  meanError: number;
  maxError: number;
  invalid: number;
  samples: number;
  // The worst sample, for the verdict: where and when, what it gave and what was wanted.
  worst: { u: number; v: number; t: number; got: Rgb | null; wanted: Rgb } | null;
};

export function compare(
  fragment: Fragment,
  pattern: PatternName,
  samples: number,
  times: readonly number[],
): Comparison {
  const target = patternOf(pattern);
  let sum = 0;
  let maxError = 0;
  let invalid = 0;
  let count = 0;
  let worst: Comparison["worst"] = null;
  for (const t of times) {
    for (let row = 0; row < samples; row++) {
      for (let column = 0; column < samples; column++) {
        const u = (column + 0.5) / samples;
        const v = (row + 0.5) / samples;
        const wanted = target(u, v, t);
        const got = colourOf(fragment(u, v, t));
        count += 1;
        let error = 1;
        if (got === null) {
          invalid += 1;
          sum += 3;
        } else {
          const errors = [0, 1, 2].map((channel) =>
            Math.abs((got[channel] ?? 0) - wanted[channel]),
          );
          sum += errors.reduce((total, value) => total + value, 0);
          error = Math.max(...errors);
        }
        if (worst === null || error > maxError) {
          maxError = Math.max(maxError, error);
          worst = { u, v, t, got, wanted };
        }
      }
    }
  }

  return {
    meanError: count === 0 ? 0 : sum / (3 * count),
    maxError,
    invalid,
    samples: count,
    worst,
  };
}

// What the portal shows: `count` pictures of `size` by `size` pixels, one after another, over one
// turn of the target's pattern, in RGBA bytes (row 0 at the bottom, as v grows upwards). The worker
// paints it once with the learner's function and the page only plays it, so code that never ends
// cannot stop the page.
export type PortalFilm = { size: number; count: number; pixels: Uint8Array };

const FILM_SIZE = 48;
const FILM_FRAMES = 24;
// The rings come round again after this many seconds.
const FILM_SECONDS = (2 * Math.PI) / 3;

// A sample that is not a colour is black.
export function paintFilm(fragment: Fragment, size = FILM_SIZE, count = FILM_FRAMES): PortalFilm {
  const pixels = new Uint8Array(size * size * 4 * count);
  let at = 0;
  for (let frame = 0; frame < count; frame++) {
    const t = (frame / count) * FILM_SECONDS;
    for (let row = 0; row < size; row++) {
      for (let column = 0; column < size; column++) {
        const colour = colourOf(fragment((column + 0.5) / size, (row + 0.5) / size, t));
        pixels[at] = Math.round((colour?.[0] ?? 0) * 255);
        pixels[at + 1] = Math.round((colour?.[1] ?? 0) * 255);
        pixels[at + 2] = Math.round((colour?.[2] ?? 0) * 255);
        pixels[at + 3] = 255;
        at += 4;
      }
    }
  }

  return { size, count, pixels };
}

// ---------------------------------------------------------------------------------------------
// The key light. It shines from in front of the scene, `elevation` degrees above the deck, and a
// hemisphere light adds AMBIENT everywhere. The robot's front faces the camera, the deck's top
// faces up: a Lambert light gives each the cosine of its angle to the light.

// The robot's brass, oklch(0.78 0.12 85), and the deck's warm wood, the island's side colour
// oklch(0.58 0.13 55), in sRGB.
export const ROBOT: Rgb = [0.857, 0.694, 0.334];
export const DECK: Rgb = [0.704, 0.384, 0.119];
// The share of the light that comes from everywhere; the key light gives the rest.
const AMBIENT = 0.3;

const linear = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

// WCAG's relative luminance of an sRGB colour.
export function luminance(colour: Rgb): number {
  return 0.2126 * linear(colour[0]) + 0.7152 * linear(colour[1]) + 0.0722 * linear(colour[2]);
}

// How much light a face gets, from AMBIENT to 1, when its normal is `angle` degrees from the light.
const lit = (angle: number) =>
  AMBIENT + (1 - AMBIENT) * Math.max(0, Math.cos((angle * Math.PI) / 180));

// The luminance of the robot's front and of the deck's top under a light at `elevation` degrees.
export function lighting(elevation: number): { robot: number; deck: number } {
  return {
    robot: luminance(ROBOT) * lit(elevation),
    deck: luminance(DECK) * lit(90 - elevation),
  };
}

// WCAG's contrast ratio between the lit robot and the lit deck, the lighter over the darker.
export function contrastAt(elevation: number): number {
  const { robot, deck } = lighting(elevation);

  return (Math.max(robot, deck) + 0.05) / (Math.min(robot, deck) + 0.05);
}
