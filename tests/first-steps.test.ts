import { expect, test } from "vitest";
import { baskets, foundations, gateProgress } from "@/lib/games/first-steps";
import { droppedHeight, jumpLatch, returnHeight } from "@/lib/games/motion";

test("building from a partial page repairs empty blocks, never overwrites authored HTML", () => {
  const header = "<header></header>\n";
  const partial = foundations(header + "<footer></footer>");
  expect(partial?.missing).toBe("main");
  const finished = partial?.insert("main");
  expect(finished).toBe(header + "<main></main>\n<footer></footer>\n");
  expect(foundations(header + "<footer></footer><main></main>")?.repair).toBe(true);
  for (const value of [
    header + header,
    header + "<!-- keep -->",
    "<header>Logo</header>",
    header + "<main id='page'></main>",
  ]) {
    expect(foundations(value)).toBeUndefined();
  }
});

test("correcting a misplaced berry takes priority over advancing, including after reload", () => {
  const targets = [0, 1, 0] as const;
  const next = baskets([null, null, null], targets, 0).place(1);
  const retry = baskets(next.labels, targets, 2);
  expect(retry.current).toBe(0);
  expect(retry.correcting).toBe(true);
  const fixed = retry.place(0);
  expect(fixed).toEqual({ labels: [0, null, null], selected: 1 });
  expect(baskets(targets, targets, 0)).toMatchObject({ current: -1, count: 3 });
});

test("the gate must exist and accept the intended route", () => {
  const draft = { pieces: [{ pad: "gate", kind: "gate" }] } as const;
  expect(gateProgress({ pieces: [] }).gate).toBe(false);
  const gate = gateProgress(draft);
  expect(gateProgress(gate.route("/orders")).connected).toBe(false);
  expect(gateProgress(gate.route("/users")).connected).toBe(true);
});

test("return arcs are symmetric and a parcel settles after a smaller bounce", () => {
  expect(returnHeight(0)).toBeCloseTo(returnHeight(1));
  expect(returnHeight(0.5)).toBeGreaterThan(returnHeight(0.25));
  const height = (time: number) => droppedHeight(time, 1.5);
  expect(height(0)).toBe(1.5);
  expect(height(0.57)).toBeCloseTo(0.14);
  expect(height(0.73)).toBeGreaterThan(0.14);
  expect(height(0.73)).toBeLessThan(height(0));
  expect(height(1)).toBeCloseTo(0.14);
});

test("short jump taps survive one frame, and leaving play clears queued input", () => {
  const latch = jumpLatch();
  latch.press();
  expect(latch.sample(false)).toBe(true);
  expect(latch.sample(false)).toBe(false);
  latch.press();
  latch.clear();
  expect(latch.sample(false)).toBe(false);
  expect(latch.sample(true)).toBe(true);
});
