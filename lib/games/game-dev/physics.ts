// The physics of Physics Lab: a robot on a course of platforms, seen from the side, stepped at a
// fixed rate. Plain arithmetic without imports, so a worker runs it with the learner's code and
// Node runs it in the tests; the same course and the same numbers give the same run everywhere.
// Units are metres and seconds; y points up, and the robot's position is the middle of its feet.

type Platform = { left: number; right: number; top: number };

// A beam overhead that the robot can bump its head on.
type Beam = { left: number; right: number; bottom: number; top: number };

export type Course = {
  platforms: readonly Platform[];
  beams: readonly Beam[];
  // Where the robot starts, standing on a platform.
  start: { x: number; y: number };
  // Where it presses jump, once; none for a course without a jump.
  jumpAt?: number;
  // Where it lets go of "run", once it stands on the ground again after its jump.
  brakeAt: number;
  // Where it must come to rest: the stretch of platform `platform` between `left` and `right`.
  goal: { platform: number; left: number; right: number };
};

export type Body = { x: number; y: number; vx: number; vy: number; onGround: boolean };

type Input = { right: boolean; jump: boolean };

// What a step does to the robot, apart from bumping into things: the stage's own rules, or the
// learner's code. It changes `body` in place.
export type Move = (body: Body, input: Input, dt: number) => void;

// The robot's size.
export const HALF_WIDTH = 0.3;
export const HEIGHT = 0.8;
// Below this the robot has fallen; this far away it has flown off; this long and the run stops.
const FLOOR = -1;
const AWAY = 40;
const MAX_SECONDS = 10;
// How long it must stand still to count as stopped.
const REST_SECONDS = 0.25;
// A little slack for numbers that should be equal.
const EPSILON = 1e-6;

// One moment of a run, for drawing it.
export type Frame = { t: number; x: number; y: number; vx: number; vy: number; onGround: boolean };

type Ending =
  // It came to rest standing on a platform.
  | "stopped"
  // It fell below the platforms.
  | "fell"
  // It left the course upwards or sideways and never came back.
  | "flew"
  // It was still going when the run ran out of time.
  | "timeout"
  // The code made a number that is not a number.
  | "broken";

export type Run = {
  frames: Frame[];
  ending: Ending;
  // Where it ended: its last position.
  x: number;
  y: number;
  // The platform it stands on at the end, if any (its index).
  platform: number | null;
  // Whether it bumped its head on a beam.
  bonked: boolean;
  // Where it took off for its jump, if it jumped.
  jumpedFrom: number | null;
  // When it first stood on the goal's platform, in seconds, if it did.
  landedAt: number | null;
  // The steps a second it ran at.
  rate: number;
};

const overlaps = (x: number, left: number, right: number) =>
  x + HALF_WIDTH > left + EPSILON && x - HALF_WIDTH < right - EPSILON;

// What standing, landing and bumping do, after the move: the course's own rules, never the
// learner's. Returns the platform the robot stands on, if any.
function collide(body: Body, before: Body, course: Course, onBeam: () => void): number | null {
  let standing: number | null = null;
  course.platforms.forEach((platform, index) => {
    if (!overlaps(body.x, platform.left, platform.right)) return;
    if (body.y >= platform.top - EPSILON) {
      if (Math.abs(body.y - platform.top) < EPSILON && body.vy <= 0) standing = index;
      return;
    }
    // Feet below the top: it came down onto the platform from above, or it ran into its side.
    if (before.y >= platform.top - EPSILON) {
      body.y = platform.top;
      body.vy = 0;
      standing = index;
    } else if (!overlaps(before.x, platform.left, platform.right)) {
      body.x = body.x > before.x ? platform.left - HALF_WIDTH : platform.right + HALF_WIDTH;
      body.vx = 0;
    }
  });
  for (const beam of course.beams) {
    if (!overlaps(body.x, beam.left, beam.right)) continue;
    const head = body.y + HEIGHT;
    if (before.y + HEIGHT <= beam.bottom + EPSILON && head > beam.bottom) {
      body.y = beam.bottom - HEIGHT;
      body.vy = Math.min(0, body.vy);
      onBeam();
    }
  }

  return standing;
}

// Runs the course at `rate` steps a second, with `move` for the robot's rules. A move that throws
// stops the run with its error, which the caller reports.
export function simulate(course: Course, move: Move, rate = 60): Run {
  const dt = 1 / rate;
  const body: Body = { x: course.start.x, y: course.start.y, vx: 0, vy: 0, onGround: true };
  const frames: Frame[] = [{ t: 0, ...body }];
  let jumped = course.jumpAt === undefined;
  let jumpedFrom: number | null = null;
  let braked = false;
  let bonked = false;
  let still = 0;
  let platform: number | null = null;
  let landedAt: number | null = null;
  let ending: Ending = "timeout";
  const steps = Math.round(MAX_SECONDS * rate);
  for (let step = 1; step <= steps; step++) {
    const pressJump = !jumped && course.jumpAt !== undefined && body.x >= course.jumpAt;
    if (pressJump) {
      jumped = true;
      jumpedFrom = body.x;
    }
    if (!braked && jumped && body.onGround && body.x >= course.brakeAt && !pressJump) {
      braked = true;
    }
    const before = { ...body };
    // The move sees a copy: whatever else it puts on the object, only these five numbers count.
    const moved = { ...body };
    move(moved, { right: !braked, jump: pressJump }, dt);
    body.x = moved.x;
    body.y = moved.y;
    body.vx = moved.vx;
    body.vy = moved.vy;
    if (![body.x, body.y, body.vx, body.vy].every(Number.isFinite)) {
      ending = "broken";
      break;
    }
    platform = collide(body, before, course, () => {
      bonked = true;
    });
    body.onGround = platform !== null;
    if (landedAt === null && platform === course.goal.platform && jumped) landedAt = step * dt;
    frames.push({ t: step * dt, ...body });
    if (body.y < FLOOR) {
      ending = "fell";
      break;
    }
    if (body.y > AWAY || Math.abs(body.x) > AWAY) {
      ending = "flew";
      break;
    }
    still = braked && body.onGround && Math.abs(body.vx) < EPSILON ? still + dt : 0;
    if (still >= REST_SECONDS - EPSILON) {
      ending = "stopped";
      break;
    }
  }

  return {
    frames,
    ending,
    x: body.x,
    y: body.y,
    platform: ending === "stopped" ? platform : null,
    bonked,
    jumpedFrom,
    landedAt,
    rate,
  };
}

// Whether a run ended at rest in the course's goal, without bumping into a beam on the way.
export function reachedGoal(course: Course, run: Run): boolean {
  const { goal } = course;

  return (
    run.ending === "stopped" &&
    !run.bonked &&
    run.platform === goal.platform &&
    run.x >= goal.left - EPSILON &&
    run.x <= goal.right + EPSILON
  );
}

// How far from the goal a run ended, in metres along the course: 0 inside it.
export function missOf(course: Course, run: Run): number {
  const { goal } = course;
  if (run.ending === "flew" || run.ending === "timeout" || run.ending === "broken") return Infinity;
  if (run.x < goal.left) return goal.left - run.x;
  if (run.x > goal.right) return run.x - goal.right;

  // Inside the goal's stretch, but not at rest on its platform: it fell past it.
  return reachedGoal(course, run) ? 0 : 1;
}

// The rules a stage with sliders gives the robot: it runs at `run` while it may, brakes with
// `friction` on the ground, jumps at `jump`, and falls with `gravity`. The boss's solution is the
// same rules written as code.
export type Rules = { gravity: number; jump: number; run: number; friction: number };

export function movement(rules: Rules): Move {
  return (body, input, dt) => {
    if (input.right) {
      body.vx = rules.run;
    } else if (body.onGround) {
      body.vx = Math.max(0, body.vx - rules.friction * dt);
    }
    if (input.jump && body.onGround) body.vy = rules.jump;
    body.vy -= rules.gravity * dt;
    body.x += body.vx * dt;
    body.y += body.vy * dt;
  };
}

// The part of the rules that stays with the engine on the stage where the learner writes the rest:
// running, braking and jumping set the speeds; `step` moves the robot by them.
export function controls(rules: Rules, step: (body: Body, dt: number) => void): Move {
  return (body, input, dt) => {
    if (input.right) {
      body.vx = rules.run;
    } else if (body.onGround) {
      body.vx = Math.max(0, body.vx - rules.friction * dt);
    }
    if (input.jump && body.onGround) body.vy = rules.jump;
    step(body, dt);
  };
}
