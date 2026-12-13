import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { mulberry32 } from "@/lib/random";

// The signed form that lib/checks/answers.ts and lib/hero/ kept: `| 0` where lib/random.ts writes
// `>>> 0`. The bits are the same, so the shuffles and the rocks they made do not change.
function signedCopy(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;

    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

const draw = (next: () => number, count: number) => Array.from({ length: count }, next);

describe("mulberry32", () => {
  it("gives the published numbers of mulberry32", () => {
    const next = mulberry32(1);

    expect(next()).toBe(0.6270739405881613);
    expect(next()).toBe(0.002735721180215478);
    expect(next()).toBe(0.5274470399599522);
    expect(mulberry32(0)()).toBe(0.26642920868471265);
  });

  it("is the same for the same seed and differs for another", () => {
    expect(draw(mulberry32(42), 50)).toEqual(draw(mulberry32(42), 50));
    expect(draw(mulberry32(42), 50)).not.toEqual(draw(mulberry32(43), 50));
  });

  it("matches the signed copies it replaced, for every whole seed they were given", () => {
    for (const seed of [0, 1, 7, 266, 2_166_136_261, 0x7fffffff, 0xffffffff]) {
      expect(draw(mulberry32(seed), 200)).toEqual(draw(signedCopy(seed), 200));
    }
  });

  it("reads a seed as an unsigned 32-bit integer", () => {
    expect(draw(mulberry32(-1), 10)).toEqual(draw(mulberry32(0xffffffff), 10));
    expect(draw(mulberry32(2 ** 32 + 5), 10)).toEqual(draw(mulberry32(5), 10));
  });

  it("stays in [0, 1) and spreads evenly", () => {
    const numbers = draw(mulberry32(2026), 20_000);
    const tenths = Array.from({ length: 10 }, () => 0);
    for (const number of numbers) {
      expect(number).toBeGreaterThanOrEqual(0);
      expect(number).toBeLessThan(1);
      tenths[Math.floor(number * 10)] = (tenths[Math.floor(number * 10)] ?? 0) + 1;
    }
    for (const count of tenths) expect(Math.abs(count - 2000)).toBeLessThan(200);
  });
});

// Every copy of the generator outside lib/random.ts. The ones listed belong to work in progress
// (the hero's landmarks and the three new games); their builders switch them to lib/random.ts.
const pendingCopies = new Set([
  "lib/landmarks/random.ts",
  "lib/games/forest/random.ts",
  "lib/games/warehouse/traffic.ts",
  "lib/games/workshop/random.ts",
]);

describe("the one seeded generator", () => {
  it("has no other copy in the application's code", () => {
    const copies = ["app", "components", "hooks", "lib", "store", "content"].flatMap((root) =>
      readdirSync(root, { recursive: true, encoding: "utf8" })
        .map((file) => path.join(root, file).split(path.sep).join("/"))
        .filter((file) => /\.tsx?$/.test(file))
        .filter((file) => readFileSync(file, "utf8").includes("0x6d2b79f5")),
    );

    expect(copies.filter((file) => file !== "lib/random.ts" && !pendingCopies.has(file))).toEqual(
      [],
    );
  });
});
