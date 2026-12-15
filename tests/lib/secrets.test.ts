import { describe, expect, it } from "vitest";
import { KNOCKS, isSeed, knocksAfter, konamiAfter, seedIds } from "@/lib/secrets";

const code = [
  ...["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown"],
  ...["ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "KeyB", "KeyA"],
];
// How often the code was completed while these keys were typed.
const done = (keys: readonly string[]) => {
  let typed = 0;
  let times = 0;
  for (const key of keys) {
    const next = konamiAfter(typed, key);
    typed = next.typed;
    if (next.isDone) times += 1;
  }

  return times;
};

describe("the old code", () => {
  it("is complete after its ten keys, and can be typed again", () => {
    expect(done(code)).toBe(1);
    expect(done([...code, ...code])).toBe(2);
    expect(done(code.slice(0, -1))).toBe(0);
  });

  it("forgives a third press up, and nothing else", () => {
    expect(done(["ArrowUp", ...code])).toBe(1);
    expect(done([...code.slice(0, 5), "KeyX", ...code.slice(5)])).toBe(0);
  });
});

describe("knocks on the logo", () => {
  it("count while they are quick, and are forgotten after a pause", () => {
    let knocks: readonly number[] = [];
    for (let index = 0; index < KNOCKS; index += 1) knocks = knocksAfter(knocks, index * 300);
    expect(knocks).toHaveLength(KNOCKS);
    expect(knocksAfter(knocks, 60_000)).toEqual([60_000]);
  });
});

describe("the seeds", () => {
  it("are known by their ids alone", () => {
    expect(seedIds.every(isSeed)).toBe(true);
    expect(isSeed("garden")).toBe(false);
    expect(isSeed(1)).toBe(false);
  });
});
