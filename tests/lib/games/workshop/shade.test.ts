// World Workshop's shader mission: the target rings, the sampler that compares the learner's
// fragment function with them (the solution passes, the starter and the likely half-fixes do not),
// the portal's texture filled in place, and the key light's contrast between the robot and the deck
// at each step of the slider (design document, section 3, mission 13).

import { describe, expect, it } from "vitest";
import { workshopTable } from "@/content/workshop-schema";
import {
  DECK,
  type Fragment,
  type Rgb,
  MADDER,
  MARIGOLD,
  ROBOT,
  colourOf,
  compare,
  contrastAt,
  lighting,
  luminance,
  mix,
  paintFilm,
  patternOf,
} from "@/lib/games/workshop/shade";

const goal = workshopTable[12].goals[0];
const sampled = (fragment: Fragment) => compare(fragment, "rings", goal.samples, goal.times);
const passes = (fragment: Fragment) => {
  const result = sampled(fragment);
  return (
    result.invalid === 0 && result.meanError <= goal.meanError && result.maxError <= goal.maxError
  );
};

const solution = (u: number, v: number, t: number): Rgb => {
  const d = 2 * Math.sqrt((u - 0.5) ** 2 + (v - 0.5) ** 2);
  return mix(MARIGOLD, MADDER, 0.5 + 0.5 * Math.sin(12 * d - 3 * t));
};
const starter: Fragment = () => [MARIGOLD[0], MARIGOLD[1], MARIGOLD[2]];

describe("the target", () => {
  it("is marigold to madder rings that drift outwards", () => {
    const rings = patternOf("rings");
    // At the centre, sin(0) is half way.
    expect(rings(0.5, 0.5, 0)).toEqual(mix(MARIGOLD, MADDER, 0.5));
    // What shows at d at t = 0 shows 0.0625 further out a quarter of a second later.
    const d = Math.PI / 24;
    const at = (distance: number, t: number) => rings(0.5 + distance / 2, 0.5, t);
    expect(at(d, 0)[0]).toBeCloseTo(at(d + 0.0625, 0.25)[0], 12);
  });
});

describe("the sampler", () => {
  it("takes the goal's 32 by 32 cell centres at each of its times", () => {
    expect(goal.times).toEqual([0, 0.5, 1]);
    const seen: [number, number][] = [];
    compare(
      (u, v) => {
        seen.push([u, v]);
        return [0, 0, 0];
      },
      "rings",
      2,
      [0],
    );
    expect(seen).toEqual([
      [0.25, 0.25],
      [0.75, 0.25],
      [0.25, 0.75],
      [0.75, 0.75],
    ]);
  });

  it("passes the solution, with Math.hypot or Math.sqrt alike", () => {
    expect(sampled(solution).maxError).toBeLessThan(1e-12);
    const withHypot: Fragment = (u, v, t) =>
      mix(MARIGOLD, MADDER, 0.5 + 0.5 * Math.sin(24 * Math.hypot(u - 0.5, v - 0.5) - 3 * t));
    expect(sampled(withHypot).maxError).toBeLessThan(1e-12);
    expect(passes(solution) && passes(withHypot)).toBe(true);
  });

  it("refuses the starter's flat colour", () => {
    const result = sampled(starter);
    expect(result.meanError).toBeCloseTo(0.1332, 4);
    expect(passes(starter)).toBe(false);
  });

  it("refuses the half-fixes: no time, the wrong way, too slow, the radius not doubled", () => {
    const still: Fragment = (u, v) => solution(u, v, 0);
    expect(compare(still, "rings", 32, [0]).maxError).toBeLessThan(1e-12);
    expect(sampled(still).meanError).toBeCloseTo(0.0951, 4);
    // Rings that drift inwards match at t = 1 within 0.066 (3 and -3 radians are 0.28 apart round
    // the circle): the sample at half a second is what tells them apart.
    const inwards: Fragment = (u, v, t) => solution(u, v, -t);
    expect(compare(inwards, "rings", 32, [0, 1]).maxError).toBeLessThan(goal.maxError);
    expect(sampled(inwards).maxError).toBeGreaterThan(0.4);
    const slow: Fragment = (u, v, t) => solution(u, v, (2 * t) / 3);
    const radius: Fragment = (u, v, t) => solution(0.5 + (u - 0.5) / 2, 0.5 + (v - 0.5) / 2, t);
    for (const fragment of [still, inwards, slow, radius]) expect(passes(fragment)).toBe(false);
  });

  it("counts what is not a colour as the worst error there is", () => {
    const unclamped: Fragment = (u, v, t) =>
      mix(MARIGOLD, MADDER, Math.sin(24 * Math.hypot(u - 0.5, v - 0.5) - 3 * t));
    const result = sampled(unclamped);
    expect(result.invalid).toBeGreaterThan(0);
    expect(result.maxError).toBe(1);
    expect(passes(unclamped)).toBe(false);
    expect(colourOf([0.5, 0.5])).toBeNull();
    expect(colourOf([0.5, Number.NaN, 0.5])).toBeNull();
    expect(colourOf(["0.5", 0.5, 0.5])).toBeNull();
    expect(colourOf({ 0: 0.5, 1: 0.5, 2: 0.5, length: 3 })).toBeNull();
    expect(colourOf([0, 1, 0.5])).toEqual([0, 1, 0.5]);
  });

  it("names the worst sample, and lets an error the code throws reach the caller", () => {
    const worst = sampled(starter).worst;
    expect(worst?.got).toEqual(MARIGOLD);
    expect(worst?.wanted).not.toEqual(MARIGOLD);
    expect(() =>
      compare(
        () => {
          throw new TypeError("broken");
        },
        "rings",
        4,
        [0],
      ),
    ).toThrow("broken");
  });
});

describe("the portal's film", () => {
  it("paints every picture in RGBA bytes, black where the code gives no colour", () => {
    const film = paintFilm((u) => (u < 0.5 ? [1, 0.5, 0.25] : null), 4, 2);
    expect(film.pixels).toHaveLength(4 * 4 * 4 * 2);
    expect([...film.pixels.slice(0, 4)]).toEqual([255, 128, 64, 255]);
    expect([...film.pixels.slice(8, 12)]).toEqual([0, 0, 0, 255]);
  });

  it("comes round: the picture after the last one is the first", () => {
    const { pixels, size, count } = paintFilm(solution);
    const long = size * size * 4;
    const apart = (a: number, b: number) =>
      Math.max(
        ...Array.from({ length: long }, (_, index) =>
          Math.abs((pixels[a * long + index] ?? 0) - (pixels[b * long + index] ?? 0)),
        ),
      );
    expect(apart(count - 1, 0)).toBeLessThanOrEqual(apart(0, 1) + 1);
  });
});

describe("the key light", () => {
  it("lights the robot's front and the deck's top by the cosine of their angle to it", () => {
    expect(luminance([1, 1, 1])).toBeCloseTo(1, 12);
    expect(lighting(0).robot).toBeCloseTo(luminance(ROBOT), 12);
    expect(lighting(90).deck).toBeCloseTo(luminance(DECK), 12);
    expect(lighting(0).deck).toBeCloseTo(0.3 * luminance(DECK), 12);
  });

  it("keeps 3:1 only with a low light: 15° is the solution, 45° the starter", () => {
    const ratios = [0, 15, 30, 45, 60, 75, 90].map((elevation) =>
      Number(contrastAt(elevation).toFixed(2)),
    );
    expect(ratios).toEqual([4.94, 3.67, 2.8, 2.16, 1.64, 1.2, 1.23]);
    expect(contrastAt(15)).toBeGreaterThanOrEqual(3);
    expect(contrastAt(45)).toBeLessThan(3);
  });
});
