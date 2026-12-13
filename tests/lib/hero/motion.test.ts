import { describe, expect, it } from "vitest";
import { arrangements } from "@/lib/hero/layout";
import {
  BOB_HEIGHT,
  landmarkPose,
  MAX_FRAME_SECONDS,
  QUICK_TURN_SECONDS,
  RETE_TURN_SECONDS,
  reteAngle,
  restTurn,
  restYaw,
  slotTransform,
  stepTurn,
  TURN_SECONDS,
  yawAt,
} from "@/lib/hero/motion";

describe("landmarkPose", () => {
  const indices = [0, 1, 2, 3];
  const sweep = Array.from({ length: 1200 }, (_, tick) => tick / 10);

  it("starts in the resting pose the still draws: at the resting height, a quarter turn apart", () => {
    for (const index of indices) {
      const { y, yaw } = landmarkPose(index, 0);

      expect(Math.abs(y)).toBe(0);
      expect(yaw).toBe(restYaw(index));
    }
    for (const index of [1, 2, 3]) {
      expect(restYaw(index) - restYaw(index - 1)).toBeCloseTo(Math.PI / 2);
    }
  });

  it("turns each island right round in 48 seconds, at a constant speed", () => {
    expect(TURN_SECONDS).toBe(48);
    for (const index of indices) {
      expect(landmarkPose(index, TURN_SECONDS).yaw - restYaw(index)).toBeCloseTo(2 * Math.PI);
      const steps = sweep
        .slice(1)
        .map((t, step) => landmarkPose(index, t).yaw - landmarkPose(index, sweep[step] ?? 0).yaw);
      for (const step of steps) expect(step).toBeCloseTo(steps[0] ?? 0, 12);
    }
  });

  it("turns slowly: every full turn takes at least 20 seconds", () => {
    for (const seconds of [TURN_SECONDS, RETE_TURN_SECONDS])
      expect(seconds).toBeGreaterThanOrEqual(20);
    for (const index of indices) {
      expect(landmarkPose(index, 20).yaw - restYaw(index)).toBeLessThan(2 * Math.PI);
    }
    expect(reteAngle(20)).toBeLessThan(2 * Math.PI);
    expect(reteAngle(RETE_TURN_SECONDS)).toBeCloseTo(2 * Math.PI);
  });

  it("bobs within BOB_HEIGHT, 0.06, on a 6 second period, neighbours in opposition", () => {
    expect(BOB_HEIGHT).toBe(0.06);
    for (const index of indices) {
      const heights = sweep.map((t) => landmarkPose(index, t).y);

      expect(Math.max(...heights.map(Math.abs))).toBeLessThanOrEqual(BOB_HEIGHT);
      expect(Math.max(...heights)).toBeGreaterThan(BOB_HEIGHT * 0.99);
      expect(landmarkPose(index, 6).y).toBeCloseTo(0, 12);
      expect(landmarkPose(index, 1.5).y).toBeCloseTo(index % 2 === 0 ? BOB_HEIGHT : -BOB_HEIGHT);
    }
  });

  it("never gives a number that is not one", () => {
    for (const index of indices) {
      for (const t of [...sweep, 1e6]) {
        const { y, yaw } = landmarkPose(index, t);

        expect(Number.isFinite(y) && Number.isFinite(yaw)).toBe(true);
      }
    }
  });
});

describe("stepTurn", () => {
  const FRAME = 1 / 60;
  const full = 2 * Math.PI;
  // How far apart two angles are, round the circle: 0 to π.
  const apart = (a: number, b: number) => {
    const d = (((a - b) % full) + full) % full;

    return Math.min(d, full - d);
  };

  // Plays island `index` frame by frame from rest: hovered from `from` for `hover` seconds, then
  // left alone until `until`. Returns its turn at the end.
  function play(index: number, hover: { from: number; seconds: number }, until: number) {
    const turn = restTurn(index);
    const frames = Math.round(until / FRAME);
    for (let frame = 1; frame <= frames; frame += 1) {
      const t = frame * FRAME;
      const quick = t > hover.from && t <= hover.from + hover.seconds;
      stepTurn(turn, FRAME, quick, yawAt(index, t));
    }

    return turn;
  }

  it("keeps the 48 second turn frame by frame while nothing is hovered", () => {
    const turn = play(2, { from: 0, seconds: 0 }, 10);

    expect(turn.yaw).toBeCloseTo(landmarkPose(2, 10).yaw, 9);
    expect(turn.rate).toBeCloseTo((2 * Math.PI) / TURN_SECONDS, 12);
  });

  it("quickens to a 6 second turn while hovered, easing in", () => {
    const turn = restTurn(0);
    const rates: number[] = [];
    for (let frame = 1; frame <= 180; frame += 1) {
      stepTurn(turn, FRAME, true, yawAt(0, frame * FRAME));
      rates.push(turn.rate);
    }

    expect(turn.rate).toBeCloseTo((2 * Math.PI) / QUICK_TURN_SECONDS, 3);
    for (const [index, rate] of rates.slice(1).entries()) {
      expect(rate).toBeGreaterThanOrEqual(rates[index] ?? 0);
    }
  });

  // The longest catch-up: a whole lap gained at the quick speed against the slow one, and the
  // settling onto the schedule after it.
  const CATCH_UP_SECONDS = full / ((2 * Math.PI) / QUICK_TURN_SECONDS - full / TURN_SECONDS) + 4;

  it.each([0.2, 1.4, 3, 5.5, 12])(
    "after a hover of %s s, finishes its lap and is back on its quarter-turn schedule",
    (seconds) => {
      const until = 2 + seconds + CATCH_UP_SECONDS;
      const turns = [0, 1, 2, 3].map((index) => {
        const hovered = { from: 2, seconds: index === 1 ? seconds : 0 };

        return play(index, hovered, until);
      });
      for (const [index, turn] of turns.entries()) {
        expect(apart(turn.yaw, landmarkPose(index, until).yaw), String(index)).toBeLessThan(1e-3);
        expect(turn.rate).toBeCloseTo(full / TURN_SECONDS, 12);
      }
      for (const index of [1, 2, 3]) {
        const step = (turns[index]?.yaw ?? 0) - (turns[index - 1]?.yaw ?? 0);
        expect(apart(step, Math.PI / 2)).toBeLessThan(1e-3);
      }
    },
  );

  it("never turns backwards, nor passes its schedule on the way back to it", () => {
    const turn = restTurn(3);
    let last = turn.yaw;
    const frames = Math.round((2 + CATCH_UP_SECONDS) / FRAME);
    for (let frame = 1; frame <= frames; frame += 1) {
      const t = frame * FRAME;
      stepTurn(turn, FRAME, t <= 2, yawAt(3, t));
      expect(turn.yaw).toBeGreaterThanOrEqual(last);
      last = turn.yaw;
      // After the hover it is ahead of its schedule, by less than a lap, until it is on it.
      if (t > 2) {
        const lead = turn.yaw - yawAt(3, t);
        expect(lead).toBeGreaterThan(-1e-3);
        expect(lead).toBeLessThan(full + 1e-3);
      }
    }
  });

  it("cuts a long frame short, and ignores a frame that runs backwards", () => {
    const long = restTurn(1);
    const short = restTurn(1);
    stepTurn(long, 5, true, yawAt(1, MAX_FRAME_SECONDS));
    stepTurn(short, MAX_FRAME_SECONDS, true, yawAt(1, MAX_FRAME_SECONDS));
    expect(long).toEqual(short);

    const still = restTurn(1);
    stepTurn(still, -1, false, yawAt(1, 0));
    expect(still.yaw).toBe(restYaw(1));
  });
});

describe("slotTransform", () => {
  it("places each landmark at its slot, raised by its bob and turned by its yaw", () => {
    for (const slot of arrangements.arc.slots) {
      const transform = slotTransform(slot, 1.5);
      const pose = landmarkPose(slot.index, 1.5);

      expect(transform.position).toEqual([
        slot.position[0],
        slot.position[1] + pose.y,
        slot.position[2],
      ]);
      expect(transform.rotation).toEqual([0, pose.yaw, 0]);
      expect(slotTransform(slot, 1.5, 0.25).rotation).toEqual([0, 0.25, 0]);
    }
  });
});
