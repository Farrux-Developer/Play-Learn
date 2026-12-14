// World Workshop, the Game Dev island's game (docs/superpowers/specs/2026-12-11-world-workshop-design.md).
// This file is the game's rule book: the mission table (ids, stations, kinds and goals with their
// thresholds), the format of a level, the sliders' steps, and the types of a mission's data and
// words. A mission's data, starter and solution are the same in every language
// (content/games/workshop.ts); its words are once per language (content/<language>/games/workshop.ts).
// The engines in lib/games/workshop/ read the level format from here. tests/content/workshop.test.ts
// checks what types cannot express.

// The four stations round the portal, then the boss's own.
export const workshopStations = ["physics", "loop", "design", "studio", "lag"] as const;
type WorkshopStation = (typeof workshopStations)[number];

// Every run is stepped this many times a second unless its mission says otherwise, and recorded
// input counts ticks of 1/TICK_RATE s from 0.
export const TICK_RATE = 60;

// Units are metres and seconds; y points up. A box is axis-aligned, seen from the side.
export type Box = { left: number; right: number; bottom: number; top: number };

// How the hero moves: the engine's rules, which a slider mission tunes. `friction` slows the hero
// on the ground once it lets go of "run", in m/s every second (a grip of g × 9.8). `coyote` is how
// long after leaving an edge a jump still counts, `buffer` how long before landing a jump press is
// kept, both in seconds; 0 is Physics Lab's behaviour.
export type Rules = {
  gravity: number;
  jump: number;
  run: number;
  friction: number;
  coyote: number;
  buffer: number;
};

// The keys held during a tick.
export type Keys = { left: boolean; right: boolean; jump: boolean };

// A recorded run: from `tick` on, the keys held are `keys`, until the next entry. Entries are in
// order of tick. Replayed at TICK_RATE it gives the same run, step for step.
export type InputScript = readonly { tick: number; keys: Keys }[];

// Physics Lab's ghost, kept because its courses' measured windows depend on it: it runs right,
// presses jump once on reaching each x of `jumps` (in order), and lets go of "run" once it stands on
// the ground at or past `brakeAt` after its last jump. Triggered by position, not by time, so it
// plays the same at any step rate.
export type Pilot = { jumps: readonly number[]; brakeAt: number };

// A piece of solid scenery: a platform, a wall, a beam. The engine collides with `collider`, which
// is the mesh's bounds when absent; only workshop-colliders gives wrong ones. A Physics Lab
// platform is a solid from the fall line up to its top.
export type Solid = { mesh: Box; collider?: Box };

// Where the hero must get to: the stretch of solid `solid` between `left` and `right`. With
// `rest`, it must come to rest there (Physics Lab's goal); without, standing on it once is enough.
type Goal = { solid: number; left: number; right: number; rest: boolean };

// A crate stands with its left side at `x` and its bottom at `y`: on the solid the hero starts on
// when `y` is absent. Its mass comes from the settings.
type Crate = { x: number; y?: number; size: number };

// An enemy walks to and fro between `left` and `right` on the ground at height `y`, starting
// `phase` of the way along its round: 0 to 1 is the way out to `right`, 1 to 2 the way back. Its
// speed comes from the settings.
type Enemy = { left: number; right: number; y: number; phase: number };

export type WorkshopLevel = {
  // The playable area, in metres from the origin: what the camera may show.
  width: number;
  height: number;
  solids: readonly Solid[];
  // Where the hero starts, standing on a solid: the middle of its feet.
  start: { x: number; y: number };
  goal: Goal;
  crates?: readonly Crate[];
  // The pressure plate a crate must come to rest on (workshop-mass): a stretch of the ground.
  plate?: { left: number; right: number };
  coins?: readonly { x: number; y: number }[];
  // Touching one is a death: the hero starts again at the last checkpoint.
  spikes?: readonly Box[];
  enemies?: readonly Enemy[];
  // Where each section begins, after the first: deaths are counted per section (workshop-difficulty).
  sections?: readonly number[];
  // A way out that a player finds only if something leads them to it (workshop-rewards).
  exit?: Box;
};

// What a slider mission lets the learner change.
export type Knob =
  | "gravity"
  | "jump"
  | "grip"
  | "speed"
  | "mass"
  | "force"
  | "coyote"
  | "buffer"
  | "gap1"
  | "gap2"
  | "gap3"
  | "gap4"
  | "enemySpeed"
  | "checkpoints"
  | "fov"
  | "height"
  | "distance"
  | "smoothing"
  | "light";

const steps = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, index) =>
    Number((from + index * step).toFixed(2)),
  );

// Gravity is a planet's: the Moon, Mars, the Earth and Jupiter, in m/s² (Physics Lab's).
export const PLANETS = ["moon", "mars", "earth", "jupiter"] as const;
const GRAVITIES = [1.6, 3.7, 9.8, 24.8] as const;

// The values each slider steps through. A draft is read back only where a slider offers the value.
export const KNOB_VALUES: Readonly<Record<Knob, readonly number[]>> = {
  gravity: GRAVITIES,
  // The jump's speed, in m/s.
  jump: steps(2, 12, 0.5),
  // How much the ground grips: the hero slows down by grip × 9.8 m/s every second.
  grip: steps(0, 1, 0.05),
  // The run's speed, in m/s.
  speed: steps(2, 10, 1),
  // The crate's mass, in kg, and the hero's push, in newtons.
  mass: [1, 2, 5, 10, 20, 50],
  force: [20, 50, 100, 200],
  // Milliseconds.
  coyote: [0, 40, 80, 120, 160, 200, 300, 500],
  buffer: [0, 40, 80, 120, 160, 200],
  // The difficulty curve: the width of the gaps of each of the four sections, in metres.
  gap1: steps(1, 3, 0.5),
  gap2: steps(1, 3, 0.5),
  gap3: steps(1, 3, 0.5),
  gap4: steps(1, 3, 0.5),
  // In m/s.
  enemySpeed: steps(0.5, 3, 0.5),
  // How many of the three section starts are checkpoints, from the first on.
  checkpoints: [0, 1, 2, 3],
  // The camera: its vertical field of view in degrees, its height above the hero and its distance
  // from the hero's plane in metres, and the share of the way to its target it moves each tick
  // (1 follows rigidly).
  fov: [15, 20, 25, 30, 35, 40, 50, 60],
  height: steps(0, 6, 1),
  distance: [6, 8, 10, 12, 14, 16, 18, 20, 25, 30],
  smoothing: [0.02, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 1],
  // The key light's elevation over the deck, in degrees.
  light: steps(0, 90, 15),
};

export type Settings = Partial<Record<Knob, number>>;

// The palette of the placement grid. A piece takes one cell of 1 m, except a platform, which is
// 2 by 0.5 m and turns upright on an odd `turn`.
export const pieceKinds = ["platform", "crate", "coin", "spike", "lamp", "camera"] as const;
type PieceKind = (typeof pieceKinds)[number];

// A placed piece: its cell (column from the left, row from the bottom) and its quarter turns.
export type Piece = { kind: PieceKind; column: number; row: number; turn: 0 | 1 | 2 | 3 };

// The skills of the bots that play a level (lib/games/workshop/bots.ts sets their reactions).
export const botSkills = ["novice", "player", "expert"] as const;
export type BotSkill = (typeof botSkills)[number];

// Who plays a level many times: `count` bots of each skill, all seeded from `seed`.
export type BotTeam = { seed: number; teams: readonly { skill: BotSkill; count: number }[] };

// The four blocks of a game loop's tick (workshop-loop-order).
export const pipelineStages = ["input", "update", "collide", "render"] as const;
export type PipelineStage = (typeof pipelineStages)[number];

// What the boss's cost model draws: each group costs one draw call per object, or one in all when
// it is instanced.
export const sceneryGroups = [
  "tiles",
  "coins",
  "spikes",
  "crates",
  "lamps",
  "projectiles",
  "particles",
] as const;
export type SceneryGroup = (typeof sceneryGroups)[number];

// A published game, which the boss writes and a share link carries
// (`/game/game-dev#play=<base64url JSON>`, lib/games/workshop/share.ts): never sent to a server.
export const SHARE_MAX_BYTES = 2048;
export const NAME_MAX_LENGTH = 32;
// The boss's deck, on which a published game is built: columns from the left, rows from the bottom.
export const DECK_COLUMNS = 32;
export const DECK_ROWS = 12;

// The Lag grows every ATTACK_SECONDS: more projectiles, particles and coins. There is no clock to
// lose against.
export const ATTACK_SECONDS = 20;

// What counts as done. A mission has one or more goals, all of which must hold; the checklist has
// one sentence per goal, in their order.
export type WorkshopGoal =
  // The ghost (or every robot, at every rate) gets to the level's goal.
  | { kind: "reach" }
  // It never bumps its head on a solid on the way.
  | { kind: "noBump" }
  // The crate comes to rest on the pressure plate.
  | { kind: "plate" }
  // The hero's push still moves the crate: (force / mass − friction) is at least `minAccel` m/s².
  | { kind: "push"; minAccel: number }
  // Every hidden case of the function is right to `digits` decimal places (`toBeCloseTo`).
  | { kind: "cases"; digits: number }
  // A jump at the function's speed, at TICK_RATE, peaks within `within` metres of each ledge's
  // height, so the hero climbs onto it.
  | { kind: "ledges"; heights: readonly number[]; within: number }
  // A key pressed shows in the frame rendered at most `atMost` frames later, counting its own.
  | { kind: "latency"; atMost: number }
  // No rendered frame shows the hero inside the floor.
  | { kind: "noSinking" }
  // A fast fall onto a thin plank stops on it.
  | { kind: "noFallThrough" }
  // Every robot lands within `within` seconds of the rules done right at TICK_RATE.
  | { kind: "sameTime"; within: number }
  // The jittery frame-time traces, all of the same length, give the same tick count and the same
  // positions.
  | { kind: "steady" }
  // A frame of `hitch` seconds runs at most `maxSteps` fixed steps.
  | { kind: "clamp"; hitch: number; maxSteps: number }
  // At least `atLeast` of the mission's bots clear the level.
  | { kind: "bots"; atLeast: number }
  // The cheat pit stays uncrossable: coyote time does not let the hero walk on air over it.
  | { kind: "pit" }
  // At least `atLeast` per cent of the bots of `skill` finish.
  | { kind: "finish"; skill: BotSkill; atLeast: number }
  // The bots of `skill` die at least `atLeast` times each on average: the level is not too easy.
  | { kind: "deaths"; skill: BotSkill; atLeast: number }
  // Every section has at least as many deaths as the one before.
  | { kind: "rising" }
  // No section has more than `atMost` per cent of all deaths.
  | { kind: "spread"; atMost: number }
  // Every coin can be reached from the start over jump arcs.
  | { kind: "reachable" }
  // A bot that follows the coins finds the hidden exit.
  | { kind: "guide" }
  // Each coin is `min` to `max` cells from the coin before it on the bot's way (Chebyshev).
  | { kind: "spacing"; min: number; max: number }
  // The hero and the goal are inside the camera's view at every sampled frame of the ghost run.
  | { kind: "inFrame" }
  // The hero never moves more than `atMost` per cent of the screen in one frame.
  | { kind: "smooth"; atMost: number }
  // The hero is at least `atLeast` per cent of the screen's height tall at every sampled frame.
  | { kind: "heroSize"; atLeast: number }
  // The fragment function, sampled on a `samples` × `samples` grid at each of `times`, is within
  // `meanError` of the target on average and `maxError` everywhere, per channel.
  | {
      kind: "pattern";
      samples: number;
      times: readonly number[];
      meanError: number;
      maxError: number;
    }
  // The lit hero stands out from the lit deck by a contrast ratio of at least `atLeast`.
  | { kind: "contrast"; atLeast: number }
  // Every solid's collider is within `within` metres of its mesh's bounds, edge by edge.
  | { kind: "colliders"; within: number }
  // The published level can be beaten: the learner's recorded run reaches the goal, or the
  // reachability solver finds a way.
  | { kind: "beatable" }
  // With `projectiles` in flight, no object is allocated after the first `warmup` ticks.
  | { kind: "allocations"; projectiles: number; warmup: number }
  // The scene draws in at most `atMost` draw calls at the Lag's peak.
  | { kind: "drawCalls"; atMost: number }
  // The level can still be beaten at the Lag's peak, with input read once per rendered frame.
  | { kind: "underAttack" };

// How far, in seconds, a landing may be from the moment the rules done right land at (Physics
// Lab's SAME_TIME).
const SAME_TIME = 0.15;

type WorkshopKind = "tune" | "code" | "order" | "place" | "shader" | "colliders" | "boss";

type TableRow = {
  id: string;
  station: WorkshopStation;
  kind: WorkshopKind;
  isBug?: boolean;
  goals: readonly WorkshopGoal[];
};

// The fifteen missions in their order: `?stage=N` opens the Nth, from 1. Ids are
// `workshop-<slug>`; progress is saved under them, so never rename one.
export const workshopTable = [
  {
    id: "workshop-gravity",
    station: "physics",
    kind: "tune",
    goals: [{ kind: "reach" }, { kind: "noBump" }],
  },
  { id: "workshop-friction", station: "physics", kind: "tune", goals: [{ kind: "reach" }] },
  {
    id: "workshop-mass",
    station: "physics",
    kind: "tune",
    goals: [{ kind: "plate" }, { kind: "push", minAccel: 0.5 }],
  },
  {
    id: "workshop-formula",
    station: "physics",
    kind: "code",
    goals: [
      { kind: "cases", digits: 3 },
      { kind: "ledges", heights: [1, 2, 3], within: 0.1 },
    ],
  },
  {
    id: "workshop-loop-order",
    station: "loop",
    kind: "order",
    goals: [{ kind: "latency", atMost: 1 }, { kind: "noSinking" }, { kind: "noFallThrough" }],
  },
  {
    id: "workshop-delta",
    station: "loop",
    kind: "code",
    goals: [{ kind: "reach" }, { kind: "sameTime", within: SAME_TIME }],
  },
  {
    id: "workshop-fixed-step",
    station: "loop",
    kind: "code",
    goals: [{ kind: "steady" }, { kind: "clamp", hitch: 2, maxSteps: 15 }],
  },
  {
    id: "workshop-engine-bug",
    station: "loop",
    kind: "code",
    isBug: true,
    goals: [{ kind: "reach" }],
  },
  {
    id: "workshop-feel",
    station: "design",
    kind: "tune",
    goals: [{ kind: "bots", atLeast: 8 }, { kind: "pit" }],
  },
  {
    id: "workshop-difficulty",
    station: "design",
    kind: "tune",
    goals: [
      { kind: "finish", skill: "novice", atLeast: 60 },
      { kind: "finish", skill: "expert", atLeast: 95 },
      { kind: "deaths", skill: "novice", atLeast: 1 },
      { kind: "rising" },
      { kind: "spread", atMost: 50 },
    ],
  },
  {
    id: "workshop-rewards",
    station: "design",
    kind: "place",
    goals: [{ kind: "reachable" }, { kind: "guide" }, { kind: "spacing", min: 2, max: 4 }],
  },
  {
    id: "workshop-camera",
    station: "studio",
    kind: "tune",
    goals: [{ kind: "inFrame" }, { kind: "smooth", atMost: 15 }, { kind: "heroSize", atLeast: 7 }],
  },
  {
    id: "workshop-shader",
    station: "studio",
    kind: "shader",
    goals: [
      { kind: "pattern", samples: 32, times: [0, 0.5, 1], meanError: 0.02, maxError: 0.1 },
      { kind: "contrast", atLeast: 3 },
    ],
  },
  {
    id: "workshop-colliders",
    station: "studio",
    kind: "colliders",
    isBug: true,
    goals: [{ kind: "reach" }, { kind: "colliders", within: 0.1 }],
  },
  {
    id: "workshop-time-boss",
    station: "lag",
    kind: "boss",
    goals: [
      { kind: "beatable" },
      { kind: "allocations", projectiles: 500, warmup: 120 },
      { kind: "drawCalls", atMost: 20 },
      { kind: "underAttack" },
    ],
  },
] as const satisfies readonly TableRow[];

export type WorkshopId = (typeof workshopTable)[number]["id"];

export const WORKSHOP_BOSS = "workshop-time-boss" satisfies WorkshopId;

type MissionBase = {
  id: WorkshopId;
  station: WorkshopStation;
  // Someone else's broken work to find the mistake in.
  isBug?: boolean;
  // The table's goals for this mission, unchanged.
  goals: readonly WorkshopGoal[];
  // The solution's own lines or numbers, which would give the answer away: no hint may hold them.
  keyLines: readonly string[];
};

// A slider mission: workshop-gravity, -friction, -mass, -feel, -difficulty, -camera. The ghost
// (`pilot`) or the bots (`bots`) play `level` under `rules` changed by the settings.
export type TuneMission = MissionBase & {
  kind: "tune";
  level: WorkshopLevel;
  rules: Rules;
  knobs: readonly Knob[];
  starter: Settings;
  solution: Settings;
  pilot?: Pilot;
  // A ghost that a pilot cannot be, because it turns back (workshop-camera): a recorded run.
  script?: InputScript;
  bots?: BotTeam;
  // workshop-feel's human bots: `count` of them, drawn from `seed` (lib/games/workshop/bots.ts).
  humans?: { seed: number; count: number };
  // How many lives each bot has and how long it may play, in seconds, when bots play the level.
  lives?: number;
  maxSeconds?: number;
  // workshop-feel's cheat pit: a walker starts at `start`, runs off the pit's edge at x `edge` and
  // jumps on the last tick its coyote time allows; it must not land on solid `far`.
  pit?: { start: { x: number; y: number }; edge: number; far: number };
};

type CodeBase = MissionBase & { kind: "code"; starter: string; solution: string };

// workshop-formula: `jumpSpeedFor(height, gravity)`, run on the hidden cases, then as the jump of
// three runs at the ledges of the goal.
export type FormulaMission = CodeBase & {
  fn: "jumpSpeedFor";
  cases: readonly { height: number; gravity: number }[];
  rules: Rules;
};

// workshop-delta (`move(body, dt)`, the engine sets the speeds) and workshop-engine-bug
// (`update(body, input, dt)`, the hero's whole rules): the ghost plays `level` at each of `rates`.
export type StepMission = CodeBase & {
  fn: "move" | "update";
  level: WorkshopLevel;
  rules: Rules;
  pilot: Pilot;
  rates: readonly number[];
};

// A seeded frame-time trace: frames of about 1/`hz` s, each off by up to `jitter` of that, which
// add up to exactly `seconds`. `spikes` is the share of frames, from 0 to 1, that take four times
// as long; `hitch` puts one frame of that many seconds in the middle.
export type TraceSpec = {
  seed: number;
  hz: number;
  jitter: number;
  seconds: number;
  spikes?: number;
  hitch?: number;
};

// workshop-fixed-step: `frame(state, elapsed)` with an accumulator, called once per frame of each
// trace.
export type LoopMission = CodeBase & {
  fn: "frame";
  traces: readonly TraceSpec[];
  hitch: TraceSpec;
};

// workshop-loop-order: the learner orders the four blocks; the pipeline then runs a key press and
// a fall from `drop` metres onto a plank `plank` metres thick.
export type OrderMission = MissionBase & {
  kind: "order";
  starter: readonly PipelineStage[];
  solution: readonly PipelineStage[];
  drop: number;
  plank: number;
};

// workshop-rewards: the learner places at most `limit` pieces from `palette` on the level's grid.
export type PlaceMission = MissionBase & {
  kind: "place";
  level: WorkshopLevel;
  rules: Rules;
  palette: readonly PieceKind[];
  limit: number;
  starter: readonly Piece[];
  solution: readonly Piece[];
};

// workshop-shader: `fragment(u, v, t)` returns the portal's colour as `[r, g, b]` from 0 to 1, and
// the light slider lights the hero and the deck. `pattern` names the target in
// lib/games/workshop/shade.ts.
type ShaderDraft = { source: string; light: number };
export type ShaderMission = MissionBase & {
  kind: "shader";
  pattern: "rings";
  starter: ShaderDraft;
  solution: ShaderDraft;
};

// workshop-colliders: the level's solids have some wrong colliders, and `missing` platforms are
// not there yet; the learner resizes the colliders and places the platforms.
type CollidersDraft = { colliders: readonly Box[]; pieces: readonly Piece[] };
export type CollidersMission = MissionBase & {
  kind: "colliders";
  level: WorkshopLevel;
  rules: Rules;
  pilot: Pilot;
  missing: number;
  starter: CollidersDraft;
  solution: CollidersDraft;
};

// workshop-time-boss. Phase A: the learner builds a level on a deck of `columns` by `rows` cells
// from `palette`, with the settings saved by the earlier missions, and publishes it. Phase B: the
// Lag attacks it, and the learner writes `createPool(make)` and marks groups `instanced`.
type BossDraft = { source: string; instanced: readonly SceneryGroup[] };
export type BossMission = MissionBase & {
  kind: "boss";
  deck: { columns: number; rows: number };
  palette: readonly PieceKind[];
  // The rules a published level plays by when a mission that sets them is not done yet.
  rules: Rules;
  // A level that the solution's test publishes and defends, played by the settings the stations'
  // solutions save: its pieces, the cells of the start and the flag (a column from the left and a
  // row from the bottom), and the ghost that records the run the Lag's stutter must not break.
  sample: {
    pieces: readonly Piece[];
    start: { column: number; row: number };
    flag: { column: number; row: number };
    pilot: Pilot;
  };
  attack: { seed: number; waves: number };
  starter: BossDraft;
  solution: BossDraft;
};

export type WorkshopMission =
  | TuneMission
  | FormulaMission
  | StepMission
  | LoopMission
  | OrderMission
  | PlaceMission
  | ShaderMission
  | CollidersMission
  | BossMission;

export type WorkshopMissionWords = {
  title: string;
  // One sentence: what to do.
  goal: string;
  // The mentor's theory: two to four beats of at most 280 characters.
  beats: readonly string[];
  // The criterion of success, in words.
  success: string;
  // What the learner has learnt by the win, in one sentence.
  learned: string;
  // Free questions that lead to the answer without giving it away.
  hints: readonly [string, string, string];
  // One sentence per goal, in their order: the checklist.
  checks: readonly string[];
};

// A language's words of the game: the stations' names, as the HUD and the island show them, and
// each mission's words, in the table's order.
export type WorkshopWords = {
  stations: Readonly<Record<WorkshopStation, string>>;
  missions: Readonly<Record<WorkshopId, WorkshopMissionWords>>;
};
