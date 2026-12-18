import { test, expect } from "vitest";
import { islandOrder } from "@/lib/game/islands";
import {
  advance,
  createRace,
  cross,
  fork,
  gem,
  jump,
  laneWidth,
  length,
  rail,
  rounds,
  stars,
  steer,
  tick,
} from "@/lib/games/race";

for (const island of islandOrder) {
  test(`${island} has six reachable gates at both speeds and supports a perfect lap`, () => {
    for (const fast of [false, true]) {
      const r = createRace(island, fast);
      r.phase = "run";
      for (let n = 0; n < rounds; n++) {
        const f = fork(r);
        expect(f.order[f.lane]).toBe(f.target);
        steer(r, f.lane);
        for (let frame = 0; r.step === n && frame < 1500; frame++) {
          if (r.distance >= rail - 3 && r.distance < rail - 2.8) jump(r);
          advance(r);
        }
        expect(r.step).toBe(n + 1);
      }
      expect(stars(r)).toBe(3);
      expect(r.phase).toBe("won");
      expect(r.misses).toBe(0);
    }
  });
}
test("gravity, gems and the checkpoint slow-down apply once and respect pause", () => {
  const r = createRace("web");
  r.phase = "run";
  r.distance = gem - 2;
  jump(r);
  for (let i = 0; i < Math.round(1 / tick); i++) advance(r);
  expect(r.gems).toBe(1);
  expect(r.height).toBe(0);
  r.x = laneWidth;
  cross(r);
  expect(r.step).toBe(0);
  expect(r.slow).toBeGreaterThan(0);
  expect(r.grabbed).toBe(true);
  r.phase = "pause";
  const paused = { ...r };
  advance(r);
  jump(r);
  cross(r);
  expect(r).toEqual(paused);
});
test("hitting the barrier breaks the streak without ending a run", () => {
  const r = createRace("ai");
  r.step = 2;
  r.combo = 2;
  r.phase = "run";
  r.distance = rail - 0.01;
  advance(r);
  expect(r.vy).toBeGreaterThan(0);
  r.distance = length - 0.01;
  r.x = (fork(r).lane - 1) * laneWidth;
  advance(r);
  expect(r.step).toBe(3);
  expect(r.combo).toBe(0);
});

test("three clean gates unlock magnetic wings, but they still require a jump", () => {
  const r = createRace("web");
  r.phase = "run";
  for (let i = 0; i < 3; i++) {
    r.x = (fork(r).lane - 1) * laneWidth;
    cross(r);
  }
  expect(r.combo).toBe(3);
  r.distance = gem - 0.03;
  r.lane = 1;
  r.x = 0;
  advance(r);
  expect(r.grabbed).toBe(false);
  r.height = 1.5;
  advance(r);
  expect(r.grabbed).toBe(true);
});
