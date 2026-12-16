// Warehouse-Server, the Backend island's game
// (docs/superpowers/specs/2026-12-11-warehouse-server-design.md). A mission's floor, traffic,
// starter, solution and rules are the same in every language (content/games/warehouse.ts); its
// words are once per language (content/<language>/games/warehouse.ts).
// tests/content/warehouse.test.ts and tests/content/warehouse-solutions.test.ts check what types
// cannot express.

import type { Blueprint, FieldValues, Piece } from "@/lib/games/warehouse/layout";
import type { Failure, SupplierSpec } from "@/lib/games/warehouse/simulate";
import type { Arrival, Method, Role, TrafficSpec } from "@/lib/games/warehouse/traffic";

// The four worlds, then the boss's own.
export const warehouseWorlds = ["dock", "racks", "rush", "reliability", "boss"] as const;
type WarehouseWorld = (typeof warehouseWorlds)[number];

// The requests of a shift: hand-made, or generated from a description (a load slider changes its
// rate).
type ShiftTraffic =
  | { kind: "arrivals"; arrivals: readonly Arrival[]; seed?: number }
  | { kind: "generated"; spec: TrafficSpec };

// The load slider of a load mission, in requests a second. The check runs the shift once at each
// of `checkAt`, so moving the slider can show a failure but cannot hide one.
export type LoadSlider = { min: number; max: number; step: number; checkAt: readonly number[] };

export type ShiftSpec = {
  traffic: ShiftTraffic;
  // Machines that go down during every run of the mission (the boss's dying replica).
  failures?: readonly Failure[];
  // The outside supplier that a paying desk charges.
  supplier?: SupplierSpec;
  load?: LoadSlider;
};

// The learner's floor: the machines on the pads, their fields, and the code of each machine that
// runs code, by the id of its pad or fixture.
export type FloorDraft = {
  pieces: readonly Piece[];
  values?: FieldValues;
  code?: Readonly<Record<string, string>>;
};

// Which requests a rule speaks of. Left out, a part matches anything; `path` is a pattern in which
// ":id" matches any one part (`matchPath`).
export type RequestMatch = {
  method?: Method;
  path?: string;
  // "none": sent without a token.
  role?: Role | "none";
  // true: only bots; false: only customers.
  bot?: boolean;
};

// What counts as done on a floor, judged on the shift's run (lib/games/warehouse/judge.ts). The
// checklist has one sentence per rule, in their order. Per cents are whole points; times are in
// milliseconds of the shift.
export type FloorRule =
  // The floor has no layout problems: every machine on a pad that takes it, within the budget, and
  // belted so that a parcel can get where it must (`problemsOf`).
  | { kind: "floor" }
  // Every request that matches `where` and not `unless` is answered with this status.
  | { kind: "status"; where?: RequestMatch; unless?: RequestMatch; status: number }
  // Every matching request gets the status that the solution's floor gives it on the same traffic,
  // and for a success the same body (`compareWith`, `matches`). With `answer`, only the requests
  // that the solution answers with that status: one rule each for 200, 201, 400 and 404.
  | { kind: "reference"; where?: RequestMatch; answer?: number }
  // At least `atLeast` per cent of the matching requests are answered with a 2xx.
  | { kind: "served"; where?: RequestMatch; atLeast: number }
  // At most this many parcels are lost to a full line or a machine that is down (503).
  | { kind: "dropped"; atMost: number }
  // The average time from the dock and back, of every parcel.
  | { kind: "meanMs"; atMost: number }
  // The 95th percentile of that time, of the matching requests.
  | { kind: "p95Ms"; atMost: number; where?: RequestMatch }
  // The racks are asked at most this many times in the shift.
  | { kind: "queries"; atMost: number }
  // No cache shelf answers a GET with something other than what the rack holds.
  | { kind: "fresh" }
  // No matching request reaches this machine (by its id): what a guard must keep out.
  | { kind: "never"; where: RequestMatch; reaches: string }
  // Every payment's order is charged: none is left unpaid.
  | { kind: "allPaid" }
  // No order is charged twice, double clicks included.
  | { kind: "chargedOnce" }
  // No payment calls the supplier more than this many times.
  | { kind: "calls"; atMost: number }
  // The shift runs once per node, with that node down from `fromTick`; each time at least
  // `atLeast` per cent of the customers' requests are answered with a 2xx.
  | { kind: "survives"; nodes: readonly string[]; fromTick: number; atLeast: number }
  // At the end of the shift every number the rack holds under keys that start with `prefix` is 0 or
  // more: nothing was sold that was not on the shelf.
  | { kind: "stock"; rack: string; prefix: string };

// What counts as done on a rack mission, judged by sql.js (lib/games/warehouse/sql-floor.ts).
type SqlRule =
  // The result, or the `check` query's, equals the solution's (`runSqlTask`).
  | { kind: "result" }
  // `EXPLAIN QUERY PLAN` of the mission's `probe` searches `table` with an index instead of
  // scanning it.
  | { kind: "plan"; table: string };

// What counts as done on the race (lib/games/warehouse/race.ts). Each query returns one value, and
// the rule holds when it is 1.
type RaceRule =
  // After every interleaving of the robots' statements: nothing oversold.
  | { kind: "invariant"; query: string }
  // After the robots run one after the other: the last box is sold, once.
  | { kind: "sequential"; query: string };

type MissionBase = {
  // `warehouse-<slug>`. Progress is saved under it: never rename one.
  id: string;
  world: WarehouseWorld;
  // The starter is someone else's broken code to find the mistake in.
  isBug?: boolean;
  // Lines of the solution that would give the answer away: no hint may hold them
  // (tests/content/warehouse.test.ts).
  keyLines: readonly string[];
};

type FloorMissionBase = MissionBase & {
  blueprint: Blueprint;
  shift: ShiftSpec;
  starter: FloorDraft;
  solution: FloorDraft;
  rules: readonly FloorRule[];
};

// The learner places machines and fills their fields; no code (warehouse-first-gate,
// warehouse-queue).
export type BuildMission = FloorMissionBase & { kind: "build" };

// The learner also writes the JavaScript of the machines in `edits`, by id; the others run the
// starter's code, which is the same in the solution.
export type CodeMission = FloorMissionBase & { kind: "code"; edits: readonly string[] };

// The boss, "Black Friday": a floor mission whose shift is the waves, the bots, the dying replica
// and the double clicks. Its rules are many; "Check" runs the whole shift, without a clock.
export type BossMission = FloorMissionBase & { kind: "boss"; edits: readonly string[] };

// A rack mission: the learner's SQL on a fresh database, as a lesson's SQL task, and the robot
// walks the racks the plan says it walked.
export type SqlMission = MissionBase & {
  kind: "sql";
  // Creates and fills the tables (racks). It runs before the learner's statements.
  setup: string;
  starter: string;
  solution: string;
  // A query that reads the database afterwards, for statements that change data.
  check?: string;
  // Whether the order of the rows matters.
  ordered?: boolean;
  // A fixed query run after the learner's statements, whose plan the `plan` rule reads.
  probe?: string;
  rules: readonly SqlRule[];
};

// The race: every robot runs the learner's SQL, its statements interleaved with the others' in
// every order (a `BEGIN … COMMIT` block moves as one). At most three units a robot (risk 3).
export type RaceMission = MissionBase & {
  kind: "race";
  setup: string;
  starter: string;
  solution: string;
  // One entry per robot: the values its statements' named parameters (":robot") are bound to.
  robots: readonly Readonly<Record<string, string | number>>[];
  rules: readonly RaceRule[];
};

export type WarehouseMission = BuildMission | CodeMission | BossMission | SqlMission | RaceMission;

export type WarehouseMissionWords = {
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
  // One sentence per rule, in their order: the checklist.
  checks: readonly string[];
  // A label for each pad and fixture of the floor, and each rack of a rack mission, by id.
  places?: Readonly<Record<string, string>>;
};

export type WarehouseWords = Readonly<Record<string, WarehouseMissionWords>>;
