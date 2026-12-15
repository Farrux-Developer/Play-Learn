// The stages of Physics Lab, the Game Dev island's game: the course of each, what the learner may
// change, where each stage starts and what counts as done. The same in every language; the words
// are in content/<language>/games/game-dev.ts. tests/lib/games/game-dev/stages.test.ts runs every
// starter and every solution: no starter passes, every solution does.

import type { Course, Rules } from "@/lib/games/game-dev/physics";

// What a slider stage lets the learner change, and the values each slider steps through.
export type Knob = "gravity" | "jump" | "grip" | "speed";

const steps = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, index) =>
    Number((from + index * step).toFixed(2)),
  );

// Gravity is a planet's: the Moon, Mars, the Earth and Jupiter, in m/s².
export const PLANETS = ["moon", "mars", "earth", "jupiter"] as const;
export const GRAVITIES = [1.6, 3.7, 9.8, 24.8] as const;

export const KNOB_VALUES: Record<Knob, readonly number[]> = {
  gravity: GRAVITIES,
  // The speed of the jump, in m/s.
  jump: steps(2, 12, 0.5),
  // How much the ground grips: the robot slows down by grip × 9.8 m/s every second.
  grip: steps(0, 1, 0.05),
  // The speed of the run, in m/s.
  speed: steps(2, 10, 1),
};

export type Settings = Partial<Record<Knob, number>>;

// The Earth's gravity, which every stage but the first keeps.
const EARTH = 9.8;

type StageBase = {
  course: Course;
  // The rules the stage starts from; a slider or the learner's code changes some of them.
  rules: Rules;
  // The solution's own lines or numbers, which would give the answer away: no hint may name them
  // (tests/content/games.test.ts).
  keyLines: readonly string[];
};

export type TuneStage = StageBase & {
  kind: "tune";
  knobs: readonly [Knob, Knob];
  starter: Settings;
  solution: Settings;
};

export type CodeStage = StageBase & {
  kind: "code";
  // The function the learner writes: `move(body, dt)` moves the robot by its speeds; the engine
  // sets them. `update(body, input, dt)` is the robot's whole rules.
  fn: "move" | "update";
  // The steps a second the course runs at. With more than one, the robot must land at the same
  // moment at each, as it does with the rules done right.
  rates: readonly number[];
  starter: string;
  solution: string;
  // In seconds, for the boss.
  timeLimit?: number;
};

export type PhysicsStage = TuneStage | CodeStage;

// How far, in seconds, a landing may be from the moment the rules done right land at.
export const SAME_TIME = 0.15;

// The first course: a ledge, a gap under a beam, and a higher platform beyond it. The robot runs,
// jumps at the edge and, once it lands, lets go and stops.
const gap: Course = {
  platforms: [
    { left: 0, right: 5, top: 2 },
    { left: 9, right: 12, top: 3 },
  ],
  beams: [{ left: 5.5, right: 8.5, bottom: 5.8, top: 6.3 }],
  start: { x: 1.5, y: 2 },
  jumpAt: 4.6,
  brakeAt: 0,
  goal: { platform: 1, left: 9, right: 12 },
};

// The second: one long platform with a flag near its end. The robot runs, lets go at the brake
// line and slides.
const slide: Course = {
  platforms: [{ left: 0, right: 13, top: 2 }],
  beams: [],
  start: { x: 1, y: 2 },
  brakeAt: 4,
  goal: { platform: 0, left: 9.5, right: 11.5 },
};

// The boss's: the gap, a long platform with a flag, and the brake line after the landing.
const course: Course = {
  platforms: [
    { left: 0, right: 5, top: 2 },
    { left: 9, right: 15, top: 3 },
  ],
  beams: [],
  start: { x: 1.5, y: 2 },
  jumpAt: 4.6,
  brakeAt: 10,
  goal: { platform: 1, left: 12.5, right: 13.5 },
};

// The starter moves by a sixtieth of a speed in one line only: a newcomer fixes that line, after
// the two that already show how.
const moveStarter = `function move(body, dt) {
  body.vy -= 9.8 / 60;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}
`;

const moveSolution = `function move(body, dt) {
  body.vy -= 9.8 * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}
`;

const engineStarter = `const GRAVITY = 9.8;
const JUMP = 7;
const RUN = 4;
const FRICTION = 2.5;

function update(body, input, dt) {
  if (input.right) {
    body.vx = RUN;
  } else if (body.onGround) {
    body.vx = Math.max(0, body.vx - FRICTION);
  }
  if (input.jump || body.onGround) {
    body.vy = JUMP;
  }
  body.vy -= GRAVITY * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}
`;

const engineSolution = `const GRAVITY = 9.8;
const JUMP = 7;
const RUN = 4;
const FRICTION = 2.5;

function update(body, input, dt) {
  if (input.right) {
    body.vx = RUN;
  } else if (body.onGround) {
    body.vx = Math.max(0, body.vx - FRICTION * dt);
  }
  if (input.jump && body.onGround) {
    body.vy = JUMP;
  }
  body.vy -= GRAVITY * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}
`;

export const physicsStages: readonly [TuneStage, TuneStage, CodeStage, CodeStage] = [
  {
    kind: "tune",
    course: gap,
    rules: { gravity: EARTH, jump: 7, run: 4, friction: 20 },
    knobs: ["gravity", "jump"],
    starter: { gravity: 1.6, jump: 6 },
    solution: { gravity: EARTH, jump: 7 },
    keyLines: ["9.8"],
  },
  {
    kind: "tune",
    course: slide,
    rules: { gravity: EARTH, jump: 0, run: 6, friction: 0 },
    knobs: ["grip", "speed"],
    starter: { grip: 0.05, speed: 6 },
    solution: { grip: 0.3, speed: 6 },
    keyLines: ["0.3"],
  },
  {
    kind: "code",
    course: gap,
    rules: { gravity: EARTH, jump: 7, run: 4, friction: 20 },
    fn: "move",
    rates: [30, 60, 120],
    starter: moveStarter,
    solution: moveSolution,
    keyLines: ["body.vy -= 9.8 * dt"],
  },
  {
    kind: "code",
    course,
    rules: { gravity: EARTH, jump: 7, run: 4, friction: 2.5 },
    fn: "update",
    rates: [60],
    starter: engineStarter,
    solution: engineSolution,
    keyLines: ["body.vx - FRICTION * dt", "input.jump && body.onGround"],
    timeLimit: 300,
  },
];
