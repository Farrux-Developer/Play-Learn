// The missions of World Workshop, the Game Dev island's game
// (docs/superpowers/specs/2026-12-11-world-workshop-design.md, section 3): each spreads its row of
// `workshopTable` (id, station, kind, goals with their thresholds) and adds its level, rules,
// seeds, starter and solution. The same in every language; the words are in
// content/<language>/games/workshop.ts. tests/content/workshop-solutions.test.ts checks every
// mission through lib/games/workshop/check.ts: every solution wins, no starter does, and neither do
// the half-fixes a learner is likely to try. The numbers they give are in the design document.

import {
  type BossMission,
  type Box,
  type CollidersMission,
  type FormulaMission,
  type InputScript,
  type Keys,
  type LoopMission,
  type OrderMission,
  type Piece,
  type PlaceMission,
  type Rules,
  type Settings,
  type ShaderMission,
  type Solid,
  type StepMission,
  type TraceSpec,
  type TuneMission,
  type WorkshopLevel,
  pieceKinds,
  pipelineStages,
  sceneryGroups,
  workshopTable,
} from "@/content/workshop-schema";
import { curveLevel } from "@/lib/games/workshop/bots";

const EARTH = 9.8;
// How much grip slows the hero: grip × the Earth's gravity, every second.
const GRIP = 9.8;

// Physics Lab's rules on the Earth, with neither coyote time nor a jump buffer.
const earth: Rules = { gravity: EARTH, jump: 7, run: 4, friction: 20, coyote: 0, buffer: 0 };

// A platform of Physics Lab's: a solid from the fall line up to its top.
const ground = (left: number, right: number, top: number): Solid => ({
  mesh: { left, right, bottom: -1, top },
});
// A slab one metre thick, its top at `top`.
const slab = (left: number, right: number, top: number): Solid => ({
  mesh: { left, right, bottom: top - 1, top },
});
// A platform half a metre thick, the height of a placed one.
const ledge = (left: number, right: number, top: number): Solid => ({
  mesh: { left, right, bottom: top - 0.5, top },
});

const piece = (kind: Piece["kind"], column: number, row: number): Piece => ({
  kind,
  column,
  row,
  turn: 0,
});

// ---------------------------------------------------------------------------------------------
// The Physics station.

// Physics Lab's first course: a ledge, a gap under a beam, a higher platform beyond. The ghost
// jumps at 4.6 m and lets go once it lands.
const gap: WorkshopLevel = {
  width: 15,
  height: 10,
  solids: [
    ground(0, 5, 2),
    ground(9, 12, 3),
    { mesh: { left: 5.5, right: 8.5, bottom: 5.8, top: 6.3 } },
  ],
  start: { x: 1.5, y: 2 },
  goal: { solid: 1, left: 9, right: 12, rest: true },
};

const gravity: TuneMission = {
  ...workshopTable[0],
  level: gap,
  rules: earth,
  knobs: ["gravity", "jump"],
  starter: { gravity: 1.6, jump: 6 },
  solution: { gravity: EARTH, jump: 7 },
  pilot: { jumps: [4.6], brakeAt: 0 },
  keyLines: ["9.8"],
};

// Physics Lab's second: one long platform with a flag near its end. The ghost runs, lets go at
// 4 m and slides.
const friction: TuneMission = {
  ...workshopTable[1],
  level: {
    width: 15,
    height: 10,
    solids: [ground(0, 13, 2)],
    start: { x: 1, y: 2 },
    goal: { solid: 0, left: 9.5, right: 11.5, rest: true },
  },
  rules: { ...earth, jump: 0, run: 6, friction: 0 },
  knobs: ["grip", "speed"],
  starter: { grip: 0.05, speed: 6 },
  solution: { grip: 0.3, speed: 6 },
  pilot: { jumps: [], brakeAt: 4 },
  keyLines: ["0.3"],
};

// The hero stands against a crate, pushes it for 2 m and lets go; the crate slides on, slowing by
// the deck's grip. The plate holds the crate's middle from 5.7 to 6.1 m: a travel of 3.2 to 3.6 m,
// which only a push of 5 m/s² (force ÷ mass) gives. The plate is the goal's stretch too, though
// only the crate stands on it.
const mass: TuneMission = {
  ...workshopTable[2],
  level: {
    width: 16,
    height: 8,
    solids: [ground(0, 16, 0)],
    start: { x: 1.7, y: 0 },
    goal: { solid: 0, left: 5.7, right: 6.1, rest: false },
    crates: [{ x: 2, size: 1 }],
    plate: { left: 5.7, right: 6.1 },
  },
  rules: earth,
  knobs: ["mass", "force"],
  starter: { mass: 2, force: 100 },
  solution: { mass: 20, force: 100 },
  pilot: { jumps: [], brakeAt: 3.7 },
  keyLines: ["20 kg", "10 kg"],
};

const formula: FormulaMission = {
  ...workshopTable[3],
  fn: "jumpSpeedFor",
  // The Earth, then Mars and Jupiter.
  cases: [
    { height: 0, gravity: EARTH },
    { height: 1, gravity: EARTH },
    { height: 2, gravity: EARTH },
    { height: 3, gravity: EARTH },
    { height: 2, gravity: 3.7 },
    { height: 2, gravity: 24.8 },
  ],
  rules: earth,
  starter: `function jumpSpeedFor(height: number, gravity: number): number {
  return Math.sqrt(gravity * height);
}
`,
  solution: `function jumpSpeedFor(height: number, gravity: number): number {
  return Math.sqrt(2 * gravity * height);
}
`,
  keyLines: ["2 * gravity * height"],
};

// ---------------------------------------------------------------------------------------------
// The Game Loop station.

const loopOrder: OrderMission = {
  ...workshopTable[4],
  starter: ["render", "input", "collide", "update"],
  solution: pipelineStages,
  drop: 12,
  plank: 0.1,
  keyLines: ["input → update → collide → render"],
};

const BODY = "type Body = { x: number; y: number; vx: number; vy: number; onGround: boolean };";

const delta: StepMission = {
  ...workshopTable[5],
  fn: "move",
  level: gap,
  rules: earth,
  pilot: { jumps: [4.6], brakeAt: 0 },
  rates: [30, 60, 144],
  starter: `${BODY}

function move(body: Body, dt: number): void {
  body.vy -= 9.8 / 60;
  body.x += body.vx / 60;
  body.y += body.vy / 60;
}
`,
  solution: `${BODY}

function move(body: Body, dt: number): void {
  body.vy -= 9.8 * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}
`,
  keyLines: ["body.x += body.vx * dt", "body.vy -= 9.8 * dt"],
};

// Each trace is six seconds and half a step, so it holds 360 ticks with no rounding at the end.
const TRACE_SECONDS = 6 + 1 / 120;

const LOOP_HEAD = `type LoopState = { acc: number; step: () => void };

const STEP = 1 / 60;
const MAX_FRAME = 0.25;`;

const fixedStep: LoopMission = {
  ...workshopTable[6],
  fn: "frame",
  traces: [
    { seed: 7, hz: 60, jitter: 0.3, seconds: TRACE_SECONDS },
    { seed: 11, hz: 30, jitter: 0.2, seconds: TRACE_SECONDS },
    { seed: 13, hz: 144, jitter: 0.1, seconds: TRACE_SECONDS, spikes: 0.05 },
  ] satisfies TraceSpec[],
  hitch: { seed: 17, hz: 60, jitter: 0.2, seconds: TRACE_SECONDS, hitch: 2 },
  starter: `${LOOP_HEAD}

function frame(state: LoopState, elapsed: number): void {
  state.step();
}
`,
  solution: `${LOOP_HEAD}

function frame(state: LoopState, elapsed: number): void {
  state.acc += Math.min(elapsed, MAX_FRAME);
  while (state.acc >= STEP) {
    state.step();
    state.acc -= STEP;
  }
}
`,
  keyLines: ["state.acc -= STEP", "Math.min(elapsed, MAX_FRAME)"],
};

const ENGINE_HEAD = `${BODY}
type Input = { left: boolean; right: boolean; jump: boolean };

const GRAVITY = 9.8;
const JUMP = 7;
const RUN = 4;
const FRICTION = 2.5;`;

// Physics Lab's boss: the gap, a long platform with a flag, the brake line after the landing.
const engineBug: StepMission = {
  ...workshopTable[7],
  fn: "update",
  level: {
    width: 15,
    height: 10,
    solids: [ground(0, 5, 2), ground(9, 15, 3)],
    start: { x: 1.5, y: 2 },
    goal: { solid: 1, left: 12.5, right: 13.5, rest: true },
  },
  rules: { ...earth, friction: 2.5 },
  pilot: { jumps: [4.6], brakeAt: 10 },
  rates: [60],
  starter: `${ENGINE_HEAD}

function update(body: Body, input: Input, dt: number): void {
  if (input.right) {
    body.vx = RUN;
  } else if (body.onGround) {
    body.vx = Math.max(0, body.vx - FRICTION);
  }
  if (input.jump || body.onGround) {
    body.vy = JUMP;
  }
  body.vy += GRAVITY * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}
`,
  solution: `${ENGINE_HEAD}

function update(body: Body, input: Input, dt: number): void {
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
`,
  keyLines: ["body.vy -= GRAVITY * dt", "body.vx - FRICTION * dt", "input.jump && body.onGround"],
};

// ---------------------------------------------------------------------------------------------
// The Game Design station.

// workshop-feel: four times a gap of 5.6 m down to a floor 1 m wide at the foot of a wall 1 m
// high, which the hero climbs onto a ledge 3.9 m long; the fourth ledge is the goal, 6 m long, then
// the cheat pit of 7 m and its far side of 4 m.
const FEEL_GAP = 5.6;
const FEEL_LEDGE = 3.9;
const FEEL_GOAL = 6;
const PIT = 7;
const feelLevel = (() => {
  const solids = [slab(0, 4, 2)];
  let x = 4;
  for (let index = 0; index < 4; index++) {
    x += FEEL_GAP;
    solids.push(slab(x, x + 1, 1));
    x += 1;
    const length = index === 3 ? FEEL_GOAL : FEEL_LEDGE;
    solids.push(slab(x, x + length, 2));
    x += length;
  }
  const goal = solids.length - 1;
  solids.push(slab(x + PIT, x + PIT + 4, 2));
  const level: WorkshopLevel = {
    width: x + PIT + 4,
    height: 10,
    solids,
    start: { x: 1, y: 2 },
    goal: { solid: goal, left: x - FEEL_GOAL, right: x, rest: false },
  };

  return { level, pit: { start: { x: x - 5, y: 2 }, edge: x, far: goal + 1 } };
})();

const feel: TuneMission = {
  ...workshopTable[8],
  level: feelLevel.level,
  rules: earth,
  knobs: ["coyote", "buffer"],
  starter: { coyote: 0, buffer: 0 },
  solution: { coyote: 120, buffer: 120 },
  humans: { seed: 5, count: 10 },
  maxSeconds: 30,
  pit: feelLevel.pit,
  keyLines: ["120"],
};

// workshop-difficulty: a lower, slower jump, so gaps from 1 to 3 m matter; coyote time and the
// buffer are set right, as the mission before taught. The level is built from the sliders
// (`curveLevel`); this one is the starter's.
const curveRules: Rules = { ...earth, jump: 5, run: 3, coyote: 0.1, buffer: 0.1 };
const curveStarter: Settings = {
  gap1: 3,
  gap2: 3,
  gap3: 3,
  gap4: 3,
  enemySpeed: 3,
  checkpoints: 0,
};

const difficulty: TuneMission = {
  ...workshopTable[9],
  level: curveLevel(curveStarter, curveRules),
  rules: curveRules,
  knobs: ["gap1", "gap2", "gap3", "gap4", "enemySpeed", "checkpoints"],
  starter: curveStarter,
  solution: { gap1: 1, gap2: 1.5, gap3: 2, gap4: 2, enemySpeed: 1, checkpoints: 3 },
  bots: {
    seed: 10,
    teams: [
      { skill: "novice", count: 15 },
      { skill: "player", count: 15 },
      { skill: "expert", count: 10 },
    ],
  },
  lives: 5,
  maxSeconds: 60,
  keyLines: ["1, 1.5, 2, 2"],
};

// workshop-rewards: the floor runs right to a wall too high to jump (the dead end); ledges climb to
// the left, two metres at a time, to the hidden exit at the top left.
const rewards: PlaceMission = {
  ...workshopTable[10],
  level: {
    width: 22,
    height: 10,
    solids: [
      ground(0, 20, 0),
      ground(20, 22, 4),
      ledge(4, 6, 2),
      ledge(0, 2, 4),
      ledge(4, 6, 6),
      ledge(0, 2, 8),
    ],
    start: { x: 9, y: 0 },
    goal: { solid: 0, left: 18, right: 20, rest: true },
    exit: { left: 0, right: 1.4, bottom: 8, top: 9.5 },
  },
  rules: { ...earth, coyote: 0.1, buffer: 0.1 },
  palette: ["coin"],
  limit: 12,
  starter: [piece("coin", 11, 0), piece("coin", 14, 0), piece("coin", 17, 0), piece("coin", 19, 1)],
  solution: [piece("coin", 5, 2), piece("coin", 1, 4), piece("coin", 4, 6), piece("coin", 1, 8)],
  keyLines: ["5, 2", "1, 4", "4, 6", "1, 8"],
};

// ---------------------------------------------------------------------------------------------
// The 3D Studio station.

const RIGHT: Keys = { left: false, right: true, jump: false };
const LEFT: Keys = { left: true, right: false, jump: false };
const NOTHING: Keys = { left: false, right: false, jump: false };

// The robot starts on a tower, runs right and drops off its edge, runs on under the high shelf,
// turns back at 10.8 m and jumps onto the shelf, where the flag stands.
const cameraScript: InputScript = [
  { tick: 0, keys: RIGHT },
  { tick: 200, keys: LEFT },
  { tick: 207, keys: { ...LEFT, jump: true } },
  { tick: 208, keys: LEFT },
  { tick: 268, keys: NOTHING },
];

const camera: TuneMission = {
  ...workshopTable[11],
  level: {
    width: 12,
    height: 7,
    solids: [
      ground(0, 2, 5),
      ground(2, 12, 0),
      { mesh: { left: 6, right: 8.5, bottom: 1.7, top: 2 } },
    ],
    start: { x: 0.8, y: 5 },
    goal: { solid: 2, left: 6, right: 8.5, rest: true },
  },
  rules: { ...earth, run: 3 },
  knobs: ["fov", "height", "distance", "smoothing"],
  starter: { fov: 20, height: 0, distance: 8, smoothing: 1 },
  solution: { fov: 30, height: 2, distance: 16, smoothing: 0.15 },
  script: cameraScript,
  keyLines: ["0.15", "16 m"],
};

const SHADER_HEAD = `type Colour = [number, number, number];

const MARIGOLD: Colour = [0.96, 0.681, 0.293];
const MADDER: Colour = [0.701, 0.216, 0.213];

function mix(a: Colour, b: Colour, amount: number): Colour {
  return [
    a[0] + (b[0] - a[0]) * amount,
    a[1] + (b[1] - a[1]) * amount,
    a[2] + (b[2] - a[2]) * amount,
  ];
}`;

const shader: ShaderMission = {
  ...workshopTable[12],
  pattern: "rings",
  starter: {
    source: `${SHADER_HEAD}

function fragment(u: number, v: number, t: number): Colour {
  return mix(MARIGOLD, MADDER, 0);
}
`,
    light: 45,
  },
  solution: {
    source: `${SHADER_HEAD}

function fragment(u: number, v: number, t: number): Colour {
  const d = 2 * Math.hypot(u - 0.5, v - 0.5);
  return mix(MARIGOLD, MADDER, 0.5 + 0.5 * Math.sin(12 * d - 3 * t));
}
`,
    light: 15,
  },
  keyLines: ["12 * d - 3 * t"],
};

// workshop-colliders: a slab whose collider stops 1.5 m short (the robot drops through its end),
// a sign overhead whose collider reaches down to the floor (an invisible wall), and a far slab
// whose collider is 1.5 m to the right (the robot meets its side in the air); and two gaps that
// the ghost's jumps need a platform in.
const colliderMeshes: readonly Box[] = [
  { left: 0, right: 4, bottom: 1, top: 2 },
  { left: 12, right: 18, bottom: 1, top: 2 },
  { left: 15, right: 16, bottom: 3.5, top: 4 },
  { left: 26, right: 32, bottom: 1, top: 2 },
];
const wrongColliders: readonly Box[] = [
  { left: 0, right: 2.5, bottom: 1, top: 2 },
  { left: 12, right: 18, bottom: 1, top: 2 },
  { left: 15, right: 16, bottom: 2, top: 4 },
  { left: 27.5, right: 33.5, bottom: 1, top: 2 },
];

const colliders: CollidersMission = {
  ...workshopTable[13],
  level: {
    width: 32,
    height: 8,
    solids: colliderMeshes.map((mesh, index) => ({
      mesh,
      collider: wrongColliders[index] ?? mesh,
    })),
    start: { x: 1, y: 2 },
    goal: { solid: 3, left: 29, right: 31, rest: true },
  },
  rules: { ...earth, run: 3 },
  pilot: { jumps: [3.6, 8.6, 17.6, 22.6], brakeAt: 29.2 },
  missing: 2,
  starter: { colliders: wrongColliders, pieces: [] },
  solution: {
    colliders: colliderMeshes,
    pieces: [piece("platform", 7, 1), piece("platform", 21, 1)],
  },
  keyLines: ["7, 1", "21, 1"],
};

// ---------------------------------------------------------------------------------------------
// The boss, the Lag.

const POOL_HEAD =
  "type Projectile = { x: number; y: number; vx: number; vy: number; life: number };";

// The sample game: three platforms to a ledge 2 m up, a single platform 7 m on, and the flag's
// ledge 2 m higher again. Both jumps must leave in the last tenth of a metre that coyote time
// allows, so a press read even one tick late misses; the coins, lamps, spikes and the crate are
// scenery for the draw calls.
const sample: BossMission["sample"] = {
  pieces: [
    piece("platform", 0, 1),
    piece("platform", 2, 1),
    piece("platform", 4, 1),
    piece("platform", 13, 3),
    piece("platform", 22, 5),
    piece("platform", 24, 5),
    piece("lamp", 0, 2),
    piece("lamp", 14, 4),
    piece("lamp", 25, 6),
    piece("coin", 9, 5),
    piece("coin", 10, 5),
    piece("coin", 18, 7),
    piece("coin", 19, 7),
    piece("spike", 8, 0),
    piece("spike", 9, 0),
    piece("spike", 10, 0),
    piece("spike", 18, 0),
    piece("spike", 19, 0),
    piece("crate", 25, 6),
  ],
  start: { column: 0, row: 2 },
  flag: { column: 24, row: 6 },
  pilot: { jumps: [6.85, 15.85], brakeAt: 99 },
};

const boss: BossMission = {
  ...workshopTable[14],
  deck: { columns: 32, rows: 12 },
  palette: pieceKinds,
  // The starters' settings: gravity and jump of mission 1, grip and speed of 2, game feel of 9.
  rules: { gravity: 1.6, jump: 6, run: 6, friction: 0.05 * GRIP, coyote: 0, buffer: 0 },
  sample,
  attack: { seed: 15, waves: 5 },
  starter: {
    source: `${POOL_HEAD}

function createPool(make: () => Projectile) {
  return {
    acquire(): Projectile {
      return make();
    },
    release(projectile: Projectile): void {},
  };
}
`,
    instanced: [],
  },
  solution: {
    source: `${POOL_HEAD}

function createPool(make: () => Projectile) {
  const free: Projectile[] = [];
  return {
    acquire(): Projectile {
      return free.pop() ?? make();
    },
    release(projectile: Projectile): void {
      free.push(projectile);
    },
  };
}
`,
    instanced: sceneryGroups,
  },
  keyLines: ["free.pop() ?? make()", "free.push(projectile)"],
};

// The fifteen missions in the table's order: `?stage=N` opens the Nth, from 1.
export const workshopMissions = [
  gravity,
  friction,
  mass,
  formula,
  loopOrder,
  delta,
  fixedStep,
  engineBug,
  feel,
  difficulty,
  rewards,
  camera,
  shader,
  colliders,
  boss,
] as const;

export const workshopMissionIds: readonly string[] = workshopMissions.map(({ id }) => id);
