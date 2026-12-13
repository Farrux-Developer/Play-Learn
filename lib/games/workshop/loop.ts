// The Game Loop station's engines (docs/superpowers/specs/2026-12-11-world-workshop-design.md,
// sections 3 and 4): the four-block pipeline of workshop-loop-order, the seeded frame-time traces
// and the accumulator harness of workshop-fixed-step. Pure and deterministic: no wall clock, no
// Math.random.

import { type PipelineStage, type Rules, type TraceSpec } from "@/content/workshop-schema";
import { type Body, HEIGHT, movement } from "@/lib/games/workshop/engine";
import { mulberry32 } from "@/lib/games/workshop/random";

const EPSILON = 1e-9;

// ---------------------------------------------------------------------------------------------
// workshop-loop-order: one tick runs the four blocks in the learner's order.
//
// - input reads the key the player holds at this tick;
// - update moves the hero by the keys it last read and by gravity;
// - collide checks the hero against the floor: it catches a fall that crossed the floor's top
//   since the tick began (a sweep), and pushes up feet it finds inside the floor (a discrete
//   check, which a fall faster than the floor is thick can skip past);
// - render draws the frame of this tick.
//
// Each order runs two scenes: a key pressed at a known tick (latency), and a fall from `drop`
// metres onto a plank `plank` metres thick (sinking, falling through).

const PIPELINE_RATE = 60;
const PIPELINE_GRAVITY = 9.8;
const PIPELINE_RUN = 4;
// The key scene: the hero stands on thick ground and the key is pressed at this tick.
const KEY_AT = 10;
const KEY_TICKS = 30;
// The drop scene lasts this long: long enough for any fall that lands to land.
const DROP_TICKS = 180;

export type PipelineFrame = { tick: number; x: number; y: number };

type Floor = { top: number; bottom: number };

// Runs `ticks` ticks of the pipeline in `order`. The hero starts at rest at `start`; `held` says
// whether the key is held at a tick.
export function runPipeline(
  order: readonly PipelineStage[],
  start: { x: number; y: number },
  floor: Floor,
  held: (tick: number) => boolean,
  ticks: number,
): PipelineFrame[] {
  const dt = 1 / PIPELINE_RATE;
  const body = { x: start.x, y: start.y, vx: 0, vy: 0 };
  let right = false;
  const frames: PipelineFrame[] = [];
  for (let tick = 0; tick < ticks; tick++) {
    const from = body.y;
    for (const stage of order) {
      switch (stage) {
        case "input":
          right = held(tick);
          break;
        case "update":
          body.vx = right ? PIPELINE_RUN : 0;
          body.vy -= PIPELINE_GRAVITY * dt;
          body.x += body.vx * dt;
          body.y += body.vy * dt;
          break;
        case "collide":
          if (from >= floor.top - EPSILON && body.y < floor.top) {
            body.y = floor.top;
            body.vy = 0;
          } else if (body.y < floor.top && body.y >= floor.bottom) {
            body.y = floor.top;
            body.vy = 0;
          }
          break;
        case "render":
          frames.push({ tick, x: body.x, y: body.y });
          break;
      }
    }
  }

  return frames;
}

// How deep into the floor a frame shows the hero: 0 when it stands on or above it, or has fallen
// clean through and below it.
const depthOf = (frame: PipelineFrame, floor: Floor) =>
  frame.y < floor.top - EPSILON && frame.y + HEIGHT > floor.bottom ? floor.top - frame.y : 0;

export type PipelineOutcome = {
  // In which frame the key shows, counting the frame of its own tick as 1; null if never.
  latency: number | null;
  // The deepest any rendered frame shows the hero inside the floor, in metres.
  sink: number;
  // Whether the fall went through the plank.
  fellThrough: boolean;
  // The two scenes' frames, for the Game view to play the artefacts.
  keyFrames: PipelineFrame[];
  dropFrames: PipelineFrame[];
};

export function pipelineOutcome(
  order: readonly PipelineStage[],
  drop: number,
  plank: number,
): PipelineOutcome {
  const ground: Floor = { top: 0, bottom: -10 };
  const keyFrames = runPipeline(order, { x: 0, y: 0 }, ground, (tick) => tick >= KEY_AT, KEY_TICKS);
  const shown = keyFrames.find((frame) => frame.tick >= KEY_AT && frame.x > EPSILON);
  const board: Floor = { top: 0, bottom: -plank };
  const dropFrames = runPipeline(order, { x: 0, y: drop }, board, () => false, DROP_TICKS);
  const last = dropFrames.at(-1);

  return {
    latency: shown === undefined ? null : shown.tick - KEY_AT + 1,
    sink: Math.max(
      0,
      ...keyFrames.map((frame) => depthOf(frame, ground)),
      ...dropFrames.map((frame) => depthOf(frame, board)),
    ),
    fellThrough: last === undefined || last.y < board.bottom,
    keyFrames,
    dropFrames,
  };
}

// Every order of the four blocks: 24.
export function ordersOf(stages: readonly PipelineStage[]): PipelineStage[][] {
  if (stages.length <= 1) return [[...stages]];

  return stages.flatMap((stage, index) =>
    ordersOf([...stages.slice(0, index), ...stages.slice(index + 1)]).map((rest) => [
      stage,
      ...rest,
    ]),
  );
}

// ---------------------------------------------------------------------------------------------
// workshop-fixed-step: the learner's `frame(state, elapsed)` is called once per rendered frame
// with the seconds since the last one; `state.step()` advances the game one fixed tick of STEP
// seconds, and `state.acc` is the learner's to keep the time not yet simulated in.

export const STEP = 1 / 60;
// The longest frame worth catching up on: a longer one is a hitch, and simulating all of it would
// take longer still (the spiral of death).
export const MAX_FRAME = 0.25;
// A frame that asks for more steps than this is a loop that never lowers the accumulator.
const RUNAWAY_STEPS = 1000;
// How much longer than the others a spike frame is.
const SPIKE = 4;

export type LoopState = { acc: number; step: () => void };
export type FrameFunction = (state: LoopState, elapsed: number) => void;

// The frames of a trace, in seconds; they add up to `spec.seconds`.
export function traceOf(spec: TraceSpec): number[] {
  const next = mulberry32(spec.seed);
  const base = 1 / spec.hz;
  const hitch = spec.hitch ?? 0;
  const ordinary = spec.seconds - hitch;
  const frames: number[] = [];
  let sum = 0;
  for (;;) {
    let frame = base * (1 + spec.jitter * (2 * next() - 1));
    if (next() < (spec.spikes ?? 0)) frame = base * SPIKE;
    if (sum + frame >= ordinary - base / 2) break;
    frames.push(frame);
    sum += frame;
  }
  frames.push(ordinary - sum);
  if (hitch > 0) frames.splice(Math.floor(frames.length / 2), 0, hitch);

  return frames;
}

// The game the steps advance: the hero runs right on flat ground and jumps every 50 ticks, so its
// position depends only on how many ticks ran.
const LOOP_RULES: Rules = { gravity: 9.8, jump: 6, run: 3, friction: 20, coyote: 0, buffer: 0 };
const JUMP_EVERY = 50;

export type TraceRun = {
  // How many steps ran in all, and in each frame.
  ticks: number;
  steps: number[];
  // Where the hero ended.
  x: number;
  y: number;
  // A frame asked for RUNAWAY_STEPS steps or more: a loop that never ends.
  runaway: boolean;
};

class Runaway extends Error {}

// Calls `frame` once per frame of `frames` on a fresh state. An error the learner's code throws
// goes to the caller; a loop that never ends is stopped and named.
export function runTrace(frame: FrameFunction, frames: readonly number[]): TraceRun {
  const move = movement(LOOP_RULES);
  const body: Body = { x: 0, y: 0, vx: 0, vy: 0, onGround: true };
  let ticks = 0;
  let inFrame = 0;
  const state: LoopState = {
    acc: 0,
    step: () => {
      inFrame += 1;
      if (inFrame >= RUNAWAY_STEPS) throw new Runaway();
      const jump = ticks % JUMP_EVERY === 0 && body.onGround;
      move(body, { left: false, right: true, jump }, STEP);
      body.onGround = body.y <= 0;
      if (body.onGround) {
        body.y = 0;
        body.vy = 0;
      }
      ticks += 1;
    },
  };
  const steps: number[] = [];
  for (const elapsed of frames) {
    inFrame = 0;
    try {
      frame(state, elapsed);
    } catch (error) {
      if (error instanceof Runaway) return { ticks, steps, x: body.x, y: body.y, runaway: true };
      throw error;
    }
    steps.push(inFrame);
  }

  return { ticks, steps, x: body.x, y: body.y, runaway: false };
}
