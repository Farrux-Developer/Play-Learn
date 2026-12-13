// The floor of Warehouse-Server: a mission's blueprint (fixed machines, marked pads and the belts
// between them), the machines the learner places on the pads, and the graph of belts a shift runs
// on. Pure, without React or Three.js: the simulation, the DOM twin of the floor, the SVG picture
// and the 3D scene all read the same floor.

import type { JsonValue, Method } from "@/lib/games/warehouse/traffic";

export const machineKinds = [
  "gate",
  "guard",
  "desk",
  "cache",
  "queue",
  "worker",
  "balancer",
  "replica",
  "rack",
] as const;
export type MachineKind = (typeof machineKinds)[number];

// The dock is where parcels come in and where their answers go out; every blueprint has one.
export type NodeKind = MachineKind | "dock";
export const DOCK = "dock";

// The functions a machine's code may declare, by what the machine does with them:
// gate `route(request)`, guard `authorize(request)` and `allow(request, counts)`, cache shelf
// `handle(request, cache, db)`, desk `respond(request, db)` or `send(order, supplier)`, balancer
// `pick(servers, request)`.
export type FunctionName = "route" | "authorize" | "allow" | "handle" | "respond" | "send" | "pick";

// A gate's route table, for the missions where the learner fills in fields instead of code.
// ":id" in a path matches any one part of an address.
export type RouteRule = { method: Method; path: string; to: string };

export type MachineSettings = {
  // The functions its code must declare. Empty: the machine runs without code.
  functions?: readonly FunctionName[];
  // A gate without code routes by this table.
  routes?: readonly RouteRule[];
  // A desk without code answers 200 with this.
  body?: string;
  // Ticks per parcel (a worker, a desk) or per query (a rack).
  ticks?: number;
  // Parcels a desk serves at once. Left out: as many as come.
  lanes?: number;
  // Parcels that may wait in line (a worker, a queue belt, a rack). Left out on a rack or a desk:
  // no limit.
  capacity?: number;
  // A cache shelf forgets what it holds after this many ticks. 0 or left out: never.
  ttl?: number;
  // What a rack holds, by key: the address of the thing, such as "/prices/tea".
  data?: Readonly<Record<string, JsonValue>>;
};

// What the learner may set on a machine with plain fields instead of code.
export type Field = "routes" | "capacity" | "ttl";

// The limits of those fields; a value outside them is a problem, and the shift clamps it.
export const FIELD_LIMITS = {
  capacity: { min: 1, max: 50 },
  ttl: { min: 0, max: 600 },
  routes: { min: 0, max: 8 },
} as const;

// Ticks: a worker's parcel, a desk's, a cache shelf's, and a rack's query.
export const WORKER_TICKS = 2;
export const DESK_TICKS = 1;
export const CACHE_TICKS = 1;
export const DB_TICKS = 4;
// A worker holds at most this many parcels, the one it works on included; more are dropped.
export const QUEUE_LIMIT = 4;
// A queue belt's places, when the learner has not set them.
export const QUEUE_CAPACITY = 8;

const defaults: Readonly<Record<NodeKind, MachineSettings>> = {
  dock: {},
  gate: { functions: ["route"] },
  guard: { functions: ["authorize"] },
  desk: { functions: ["respond"], ticks: DESK_TICKS },
  cache: { functions: ["handle"], ticks: CACHE_TICKS },
  queue: { capacity: QUEUE_CAPACITY },
  worker: { ticks: WORKER_TICKS, capacity: QUEUE_LIMIT - 1 },
  replica: { ticks: WORKER_TICKS, capacity: QUEUE_LIMIT - 1 },
  balancer: { functions: ["pick"] },
  rack: { ticks: DB_TICKS, data: {} },
};

export type Cell = { col: number; row: number };

export type Pad = Cell & {
  id: string;
  // The kinds that may stand here. Left out: any kind in the tray.
  accepts?: readonly MachineKind[];
  // The name a machine placed here answers to: a gate routes by names. Left out: the kind and a
  // number, such as "worker-2", counted along the pads.
  name?: string;
  // What a machine placed here starts with: its speed, its functions, its fields.
  settings?: MachineSettings;
  fields?: readonly Field[];
};

// A machine that stands on the floor from the start and cannot be moved.
export type Fixture = Cell & {
  id: string;
  kind: NodeKind;
  name?: string;
  settings?: MachineSettings;
  fields?: readonly Field[];
};

// A belt from one place to the next, by their ids. It runs once there is a machine at both ends.
export type Belt = readonly [from: string, to: string];

export type Blueprint = {
  cols: number;
  rows: number;
  // The dock among them, with the id "dock".
  fixtures: readonly Fixture[];
  pads: readonly Pad[];
  // In order: where a machine has more than one belt onward, a gate and a balancer choose among
  // them, and the others take the first.
  belts: readonly Belt[];
  // The machines the learner may place.
  tray: readonly MachineKind[];
  // At most this many of a kind may be placed.
  budget?: Partial<Record<MachineKind, number>>;
  // At least this many of a kind must be placed.
  needs?: Partial<Record<MachineKind, number>>;
};

export type Rotation = 0 | 1 | 2 | 3;

// A machine the learner placed. Its rotation is how it looks; the belts are the blueprint's.
export type Piece = { pad: string; kind: MachineKind; rotation?: Rotation };

export type FloorNode = Cell & {
  id: string;
  kind: NodeKind;
  name: string;
  settings: MachineSettings;
  fields: readonly Field[];
  fixed: boolean;
  rotation: Rotation;
};

export type Floor = {
  // Fixtures first, then the placed machines in the order of the pads.
  nodes: readonly FloorNode[];
  // The belts that run: both ends have a machine.
  belts: readonly Belt[];
  // Where a machine's belts lead, in the blueprint's order.
  next: Readonly<Record<string, readonly string[]>>;
};

// The learner's values for the fields, by node.
export type FieldValues = Readonly<Record<string, Partial<Pick<MachineSettings, Field>>>>;

const clamp = (value: number, { min, max }: { min: number; max: number }) =>
  Math.min(max, Math.max(min, Math.round(value)));

// The learner's values that the machine allows, inside their limits.
function fieldsOf(fields: readonly Field[], values: FieldValues[string] | undefined) {
  const settings: MachineSettings = {};
  if (!values) return settings;
  if (fields.includes("capacity") && values.capacity !== undefined) {
    settings.capacity = clamp(values.capacity, FIELD_LIMITS.capacity);
  }
  if (fields.includes("ttl") && values.ttl !== undefined) {
    settings.ttl = clamp(values.ttl, FIELD_LIMITS.ttl);
  }
  if (fields.includes("routes") && values.routes !== undefined) {
    settings.routes = values.routes.slice(0, FIELD_LIMITS.routes.max);
  }

  return settings;
}

// The pieces that stand where they may: on a pad of the blueprint, one to a pad, of a kind the
// tray and the pad allow. The others are left off the floor (and are problems, see `problemsOf`).
function standing(blueprint: Blueprint, pieces: readonly Piece[]) {
  const taken = new Set<string>();

  return pieces.filter((piece) => {
    const pad = blueprint.pads.find((candidate) => candidate.id === piece.pad);
    if (!pad || taken.has(pad.id) || !blueprint.tray.includes(piece.kind)) return false;
    if (pad.accepts && !pad.accepts.includes(piece.kind)) return false;
    taken.add(pad.id);

    return true;
  });
}

export function floorOf(
  blueprint: Blueprint,
  pieces: readonly Piece[],
  values: FieldValues = {},
): Floor {
  const fixtures = blueprint.fixtures.map((fixture): FloorNode => {
    const fields = fixture.fields ?? [];

    return {
      id: fixture.id,
      kind: fixture.kind,
      col: fixture.col,
      row: fixture.row,
      name: fixture.name ?? fixture.id,
      settings: {
        ...defaults[fixture.kind],
        ...fixture.settings,
        ...fieldsOf(fields, values[fixture.id]),
      },
      fields,
      fixed: true,
      rotation: 0,
    };
  });
  const placed = standing(blueprint, pieces);
  const counted = new Map<MachineKind, number>();
  const machines = blueprint.pads.flatMap((pad): FloorNode[] => {
    const piece = placed.find((candidate) => candidate.pad === pad.id);
    if (!piece) return [];
    const number = (counted.get(piece.kind) ?? 0) + 1;
    counted.set(piece.kind, number);
    const fields = pad.fields ?? [];

    return [
      {
        id: pad.id,
        kind: piece.kind,
        col: pad.col,
        row: pad.row,
        name: pad.name ?? `${piece.kind}-${String(number)}`,
        settings: {
          ...defaults[piece.kind],
          ...pad.settings,
          ...fieldsOf(fields, values[pad.id]),
        },
        fields,
        fixed: false,
        rotation: piece.rotation ?? 0,
      },
    ];
  });
  const nodes = [...fixtures, ...machines];
  const present = new Set(nodes.map((node) => node.id));
  const belts = blueprint.belts.filter(([from, to]) => present.has(from) && present.has(to));
  const next = Object.fromEntries(
    nodes.map((node) => [node.id, belts.filter(([from]) => from === node.id).map(([, to]) => to)]),
  );

  return { nodes, belts, next };
}

// Belts from each id to the next: chain("dock", "a", "b") is [["dock", "a"], ["a", "b"]].
export function chain(...ids: string[]): Belt[] {
  return ids.slice(1).map((to, index): Belt => [ids[index] ?? to, to]);
}

export const nodeOf = (floor: Floor, id: string) => floor.nodes.find((node) => node.id === id);

export const onward = (floor: Floor, id: string): readonly string[] => floor.next[id] ?? [];

// Whether a machine runs the learner's code.
export const runsCode = (node: FloorNode) => (node.settings.functions ?? []).length > 0;

// What a machine needs onward, by kind: the dock, a guard, a gate and a balancer pass every parcel
// on, a queue belt feeds its workers, a cache shelf asks its rack. The rest may end a parcel's way.
// Only a gate and a balancer choose among belts; the dock, a guard and a server take one (`forks`).
const servers = new Set<NodeKind>(["worker", "replica"]);
const forks = new Set<NodeKind>(["dock", "guard", "worker", "replica"]);

function lacksExit(floor: Floor, node: FloorNode): boolean {
  const ahead = onward(floor, node.id).map((id) => nodeOf(floor, id));
  if (node.kind === "queue") return !ahead.some((next) => next && servers.has(next.kind));
  if (node.kind === "cache") return !ahead.some((next) => next?.kind === "rack");
  if (["dock", "gate", "guard", "balancer"].includes(node.kind)) return ahead.length === 0;

  return false;
}

// A path matches a pattern part by part; ":id" (or any ":name") matches any one part.
export function matchPath(pattern: string, path: string): boolean {
  const want = pattern.split("/");
  const have = path.split("/");

  return (
    want.length === have.length &&
    want.every((part, index) => part.startsWith(":") || part === have[index])
  );
}

export type LayoutProblem =
  // The piece names a pad the blueprint does not have.
  | { kind: "unknownPad"; pad: string }
  // Two pieces on one pad.
  | { kind: "padTaken"; pad: string }
  // A machine the mission's tray does not offer.
  | { kind: "notInTray"; machine: MachineKind }
  // A machine this pad does not take.
  | { kind: "notAccepted"; pad: string; machine: MachineKind }
  | { kind: "overBudget"; machine: MachineKind; used: number; allowed: number }
  | { kind: "needs"; machine: MachineKind; count: number; placed: number }
  // A machine that must pass parcels on, or ask a rack, has no belt to where it must.
  | { kind: "noExit"; node: string }
  // No belt leads from the dock to it.
  | { kind: "unreachable"; node: string }
  // A machine that does not choose has more than one belt onward.
  | { kind: "fork"; node: string }
  // A route of a gate's table names a machine the gate has no belt to.
  | { kind: "noTarget"; node: string; to: string }
  // A field's value outside its limits.
  | { kind: "field"; node: string; field: Field };

function placementProblems(blueprint: Blueprint, pieces: readonly Piece[]): LayoutProblem[] {
  const problems: LayoutProblem[] = [];
  const seen = new Set<string>();
  for (const piece of pieces) {
    const pad = blueprint.pads.find((candidate) => candidate.id === piece.pad);
    if (!pad) problems.push({ kind: "unknownPad", pad: piece.pad });
    else if (seen.has(pad.id)) problems.push({ kind: "padTaken", pad: pad.id });
    else if (!blueprint.tray.includes(piece.kind)) {
      problems.push({ kind: "notInTray", machine: piece.kind });
    } else if (pad.accepts && !pad.accepts.includes(piece.kind)) {
      problems.push({ kind: "notAccepted", pad: pad.id, machine: piece.kind });
    }
    seen.add(piece.pad);
  }

  return problems;
}

function countProblems(blueprint: Blueprint, floor: Floor): LayoutProblem[] {
  const problems: LayoutProblem[] = [];
  const placed = (machine: MachineKind) =>
    floor.nodes.filter((node) => !node.fixed && node.kind === machine).length;
  for (const machine of machineKinds) {
    const used = placed(machine);
    const allowed = blueprint.budget?.[machine];
    if (allowed !== undefined && used > allowed) {
      problems.push({ kind: "overBudget", machine, used, allowed });
    }
    const count = blueprint.needs?.[machine];
    if (count !== undefined && used < count) {
      problems.push({ kind: "needs", machine, count, placed: used });
    }
  }

  return problems;
}

function fieldProblems(blueprint: Blueprint, values: FieldValues): LayoutProblem[] {
  const problems: LayoutProblem[] = [];
  for (const [node, value] of Object.entries(values)) {
    const outside = (field: "capacity" | "ttl") => {
      const number = value[field];
      const { min, max } = FIELD_LIMITS[field];

      return number !== undefined && (!Number.isFinite(number) || number < min || number > max);
    };
    if (outside("capacity")) problems.push({ kind: "field", node, field: "capacity" });
    if (outside("ttl")) problems.push({ kind: "field", node, field: "ttl" });
    if ((value.routes?.length ?? 0) > FIELD_LIMITS.routes.max) {
      problems.push({ kind: "field", node, field: "routes" });
    }
  }
  // A blueprint that names a node no one has is the course's mistake; values for it are ignored.
  const ids = new Set([...blueprint.fixtures, ...blueprint.pads].map((place) => place.id));

  return problems.filter((problem) => problem.kind !== "field" || ids.has(problem.node));
}

function graphProblems(floor: Floor): LayoutProblem[] {
  const problems: LayoutProblem[] = [];
  const reached = new Set<string>([DOCK]);
  const waiting = [DOCK];
  for (let id = waiting.pop(); id !== undefined; id = waiting.pop()) {
    for (const next of onward(floor, id)) {
      if (!reached.has(next)) {
        reached.add(next);
        waiting.push(next);
      }
    }
  }
  for (const node of floor.nodes) {
    if (!reached.has(node.id)) {
      problems.push({ kind: "unreachable", node: node.id });
      continue;
    }
    if (lacksExit(floor, node)) problems.push({ kind: "noExit", node: node.id });
    if (forks.has(node.kind) && onward(floor, node.id).length > 1) {
      problems.push({ kind: "fork", node: node.id });
    }
    if (node.kind === "gate" && !runsCode(node)) {
      const names = new Set(onward(floor, node.id).map((id) => nodeOf(floor, id)?.name));
      for (const rule of node.settings.routes ?? []) {
        if (!names.has(rule.to)) problems.push({ kind: "noTarget", node: node.id, to: rule.to });
      }
    }
  }

  return problems;
}

// Everything that stands between the floor and a shift that can run as the mission means, in the
// order a learner would fix it: placement, counts, fields, then the belts.
export function problemsOf(
  blueprint: Blueprint,
  pieces: readonly Piece[],
  values: FieldValues = {},
): LayoutProblem[] {
  const floor = floorOf(blueprint, pieces, values);

  return [
    ...placementProblems(blueprint, pieces),
    ...countProblems(blueprint, floor),
    ...fieldProblems(blueprint, values),
    ...graphProblems(floor),
  ];
}
