// World Workshop's Game Loop station: of the 24 orders of the four blocks, exactly input → update →
// collide → render shows a key in its own frame, never shows the hero inside the floor and stops a
// fast fall on a thin plank; the seeded frame-time traces add up to their length; the accumulator
// runs the same ticks over every trace and clamps a hitch, and the starter and the half-fixes each
// fail a goal.

import { describe, expect, it } from "vitest";
import { type PipelineStage, type TraceSpec, pipelineStages } from "@/content/workshop-schema";
import {
  type FrameFunction,
  MAX_FRAME,
  STEP,
  ordersOf,
  pipelineOutcome,
  runTrace,
  traceOf,
} from "@/lib/games/workshop/loop";

// The mission's fall: 12 m onto a plank 0.1 m thick (about 0.26 m a tick at the impact).
const DROP = 12;
const PLANK = 0.1;

const passes = (order: readonly PipelineStage[]) => {
  const outcome = pipelineOutcome(order, DROP, PLANK);
  return outcome.latency === 1 && outcome.sink === 0 && !outcome.fellThrough;
};

describe("the pipeline of workshop-loop-order", () => {
  it("has 24 orders, and exactly one passes all three goals", () => {
    const orders = ordersOf(pipelineStages);
    expect(orders).toHaveLength(24);
    expect(new Set(orders.map((order) => order.join())).size).toBe(24);
    expect(orders.filter(passes)).toEqual([["input", "update", "collide", "render"]]);
  });

  it("fails the starter on all three: late, sunk and through the plank", () => {
    const outcome = pipelineOutcome(["render", "input", "collide", "update"], DROP, PLANK);
    expect(outcome.latency).toBe(2);
    expect(outcome.sink).toBeGreaterThan(0.5);
    expect(outcome.fellThrough).toBe(true);
  });

  it("needs input before update before render for a key to show in its own frame", () => {
    for (const order of ordersOf(pipelineStages)) {
      const at = (stage: PipelineStage) => order.indexOf(stage);
      const quick = at("input") < at("update") && at("update") < at("render");
      expect(pipelineOutcome(order, DROP, PLANK).latency === 1).toBe(quick);
    }
  });

  it("shows the sinking of an order that renders between update and collide", () => {
    const outcome = pipelineOutcome(["input", "update", "render", "collide"], DROP, PLANK);
    expect(outcome.latency).toBe(1);
    expect(outcome.fellThrough).toBe(false);
    expect(outcome.sink).toBeCloseTo(0.155, 3);
  });

  it("lets a fall through a thin plank when collide comes before update, and not a thick one", () => {
    const early: PipelineStage[] = ["input", "collide", "update", "render"];
    expect(pipelineOutcome(early, DROP, PLANK).fellThrough).toBe(true);
    expect(pipelineOutcome(early, DROP, 1).fellThrough).toBe(false);
  });
});

// The mission's traces, each 6 s and half a step: 360 ticks with no rounding at the end.
const LENGTH = 6 + STEP / 2;
const traces: TraceSpec[] = [
  { seed: 7, hz: 60, jitter: 0.3, seconds: LENGTH },
  { seed: 11, hz: 30, jitter: 0.2, seconds: LENGTH },
  { seed: 13, hz: 144, jitter: 0.1, seconds: LENGTH, spikes: 0.05 },
];
const hitch: TraceSpec = { seed: 17, hz: 60, jitter: 0.2, seconds: LENGTH, hitch: 2 };

const solution: FrameFunction = (state, elapsed) => {
  state.acc += Math.min(elapsed, MAX_FRAME);
  while (state.acc >= STEP) {
    state.step();
    state.acc -= STEP;
  }
};
const starter: FrameFunction = (state) => {
  state.step();
};
const noClamp: FrameFunction = (state, elapsed) => {
  state.acc += elapsed;
  while (state.acc >= STEP) {
    state.step();
    state.acc -= STEP;
  }
};
const dropsRemainder: FrameFunction = (state, elapsed) => {
  state.acc += Math.min(elapsed, MAX_FRAME);
  while (state.acc >= STEP) {
    state.step();
    state.acc -= STEP;
  }
  state.acc = 0;
};

const steady = (frame: FrameFunction) => {
  const runs = traces.map((spec) => runTrace(frame, traceOf(spec)));
  return runs.every(
    (run) => run.ticks === runs[0]?.ticks && run.x === runs[0].x && run.y === runs[0].y,
  );
};
const hitchSteps = (frame: FrameFunction) => Math.max(...runTrace(frame, traceOf(hitch)).steps);

describe("frame-time traces", () => {
  it("add up to their length, and are the same for the same seed", () => {
    for (const spec of [...traces, hitch]) {
      const frames = traceOf(spec);
      expect(frames.reduce((sum, frame) => sum + frame, 0)).toBeCloseTo(LENGTH, 12);
      expect(traceOf(spec)).toEqual(frames);
      expect(Math.min(...frames)).toBeGreaterThan(0);
    }
  });

  it("jitter about their rate, with spikes and a hitch where asked", () => {
    const sixty = traceOf(traces[0] ?? hitch);
    expect(Math.min(...sixty)).toBeGreaterThanOrEqual((1 / 60) * 0.7 - 1e-12);
    expect(Math.max(...sixty)).toBeLessThanOrEqual((1 / 60) * 1.3 + 1e-12);
    const spiky = traceOf(traces[2] ?? hitch);
    expect(spiky.filter((frame) => frame > 3 / 144)).not.toHaveLength(0);
    expect(traceOf(hitch).filter((frame) => frame === 2)).toHaveLength(1);
  });
});

describe("the accumulator of workshop-fixed-step", () => {
  it("runs 360 ticks to the same place over every trace, and at most 15 steps in a hitch", () => {
    const runs = traces.map((spec) => runTrace(solution, traceOf(spec)));
    expect(runs.map((run) => run.ticks)).toEqual([360, 360, 360]);
    expect(steady(solution)).toBe(true);
    expect(hitchSteps(solution)).toBe(15);
  });

  it("fails the starter, one step a frame: the tick count follows the frame rate", () => {
    expect(traces.map((spec) => runTrace(starter, traceOf(spec)).ticks)).toEqual([360, 182, 751]);
    expect(steady(starter)).toBe(false);
  });

  it("fails each half-fix on one goal: no clamp on the hitch, a dropped remainder on steadiness", () => {
    expect(steady(noClamp)).toBe(true);
    expect(hitchSteps(noClamp)).toBe(120);
    expect(steady(dropsRemainder)).toBe(false);
    expect(hitchSteps(dropsRemainder)).toBeLessThanOrEqual(15);
  });

  it("stops a loop that never lowers the accumulator, and passes the learner's errors on", () => {
    const endless: FrameFunction = (state, elapsed) => {
      state.acc += elapsed;
      while (state.acc >= STEP) state.step();
    };
    expect(runTrace(endless, traceOf(hitch)).runaway).toBe(true);
    expect(() =>
      runTrace(() => {
        throw new Error("oops");
      }, [0.1]),
    ).toThrow("oops");
  });
});
