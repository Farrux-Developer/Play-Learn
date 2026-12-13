// A shift of Warehouse-Server, tick by tick: the requests arrive at the dock as parcels and ride
// the belts of the floor through gates, guards, cache shelves, desks, balancers, queue belts,
// workers and racks, each running the learner's code or the learner's fields, until each parcel
// is answered with a status, dropped at a full line or lost at a machine that went down. Pure and
// deterministic, so the worker runs it in the browser and Node runs it in the tests. It grows Server
// Dispatcher's routeRun, cacheRun and balanceRun (lib/games/backend/simulate.ts) into one graph.

import { type CodeError, type Functions, call, codeErrorOf, compile } from "@/lib/games/compile";
import {
  DB_TICKS,
  DOCK,
  type Floor,
  type FloorNode,
  type FunctionName,
  QUEUE_CAPACITY,
  QUEUE_LIMIT,
  WORKER_TICKS,
  matchPath,
  onward,
  runsCode,
} from "@/lib/games/warehouse/layout";
import {
  type JsonValue,
  type Request,
  TICK_MS,
  isBot,
  random,
  tickOf,
} from "@/lib/games/warehouse/traffic";

// Ticks: one belt from a machine to the next, and one call to the supplier.
export const BELT_TICKS = 1;
// A parcel that has ridden this many belts is on a loop of belts, and is stopped.
const MAX_HOPS = 64;
export const CALL_TICKS = 2;
// `supplier.wait(ms)` waits at most this many ticks a call, and a payment may call the supplier
// at most this many times: a loop that never gives up still ends.
export const MAX_WAIT_TICKS = 100;
export const MAX_CALLS = 20;

// A machine that goes down at a tick and stays down: "Pull the plug", the chaos mission's check,
// the boss's dying replica.
export type Failure = { node: string; fromTick: number };

// The outside supplier that the desks' `send(order, supplier)` charges. Each call fails as "busy"
// with the chance `busy`; with the chance `lost` it charges and then times out, so the caller never
// hears; during an outage (in ticks) every call is "busy".
export type SupplierSpec = {
  seed: number;
  busy: number;
  lost: number;
  outages?: readonly { from: number; to: number }[];
};

export type Shift = {
  floor: Floor;
  // The learner's code, by the id of the machine that runs it.
  code?: Readonly<Record<string, string>>;
  traffic: readonly Request[];
  failures?: readonly Failure[];
  supplier?: SupplierSpec;
};

// How a parcel's way ended.
export type Cause =
  // A desk, a cache shelf, a rack or a worker answered it; its status says how.
  | "answered"
  // The gate had no belt to a machine of the name it chose: 404.
  | "route"
  // The guard answered for it: 401, 403 or whatever `authorize` said.
  | "guard"
  // `allow` turned it away: 429.
  | "limit"
  // A line was full: 503.
  | "full"
  // A machine on its way was down, or went down with it in line: 503.
  | "down"
  // The balancer named no server: 502.
  | "noTarget"
  // No belt led on from a machine that must pass it on: 502.
  | "noExit"
  // The learner's code threw, or handed back something that is not an answer: 500.
  | "fault"
  // The supplier's error reached the desk's caller: 502.
  | "supplier"
  // `send` came back, but the supplier never charged the order: 502.
  | "unpaid";

export type Fault =
  { kind: "thrown"; name: string; message: string } | { kind: "answer"; value: string };

// A stop on the parcel's way: when it arrived, when the machine began on it, when it was done.
export type Visit = { node: string; at: number; start: number; end: number };

export type Packet = {
  id: number;
  client: string;
  method: string;
  path: string;
  // A customer's, not a bot's.
  user: boolean;
  // Ticks: at the dock on arrival, and back at the dock with its answer.
  arrival: number;
  finish: number;
  status: number;
  body: string;
  cause: Cause;
  // The machine where its way ended.
  at: string;
  trail: Visit[];
  // How many times the learner's code asked a rack for it.
  queries: number;
  // How many times its payment called the supplier (`send`).
  calls?: number;
  // A cache shelf answered a GET with something other than what the rack holds.
  stale?: boolean;
  fault?: Fault;
  // The reference's answer to the same request (`compareWith`).
  expected?: { status: number; body: string };
};

// Per tick: how many parcels are at a machine (in line and at work), and how hot it is: the share
// of its lanes at work, or for a queue belt the share of its places taken.
export type Meter = { held: Uint16Array; load: Float32Array };

// What the supplier did, by order: actual charges, and the calls the payment made.
export type Ledger = { charges: Record<string, number>; calls: Record<string, number> };

export type Run = {
  packets: Packet[];
  meters: Record<string, Meter>;
  // How many times the racks were asked.
  dbQueries: number;
  // The tick by which every answer is back at the dock.
  end: number;
  // What each rack holds when the shift is over.
  racks: Record<string, Record<string, JsonValue>>;
  ledger: Ledger | null;
  // Code that does not compile or lacks a function the machine needs: nothing runs.
  error: { node: string; error: CodeError } | null;
};

// The errors the warehouse throws into the learner's code; their messages are short codes that the
// code may test (`error.message === "busy"`) and the verdict puts into words.
export class WarehouseError extends Error {
  constructor(
    readonly code: "no-rack" | "rack-down" | "busy" | "timeout" | "too-many-calls",
    readonly fromSupplier = false,
  ) {
    super(code);
    this.name = "WarehouseError";
  }
}

// What the learner's code handed back, as text. JSON has nothing for undefined, functions and
// symbols, so they read as their type's name.
export function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === undefined || typeof value === "function" || typeof value === "symbol") {
    return typeof value;
  }
  try {
    return JSON.stringify(value);
  } catch {
    return typeof value;
  }
}

const isStatus = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 100 && value <= 599;

const isRecord = (value: JsonValue): value is Readonly<Record<string, JsonValue>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// A copy for the learner's code, so that what it changes cannot change the shift.
const copy = (request: Request): Request => structuredClone(request);

// A cache shelf: a Map that forgets an entry `ttl` ticks after it was set (never when 0).
class Shelf extends Map<unknown, unknown> {
  private readonly times = new Map<unknown, number>();

  constructor(
    private readonly ttl: number,
    private readonly clock: () => number,
  ) {
    super();
  }

  private forget(key: unknown) {
    const at = this.times.get(key);
    if (this.ttl > 0 && at !== undefined && this.clock() - at >= this.ttl) this.delete(key);
  }

  override get(key: unknown) {
    this.forget(key);

    return super.get(key);
  }

  override has(key: unknown) {
    this.forget(key);

    return super.has(key);
  }

  override set(key: unknown, value: unknown) {
    // Map's constructor does not call set without entries, so `times` exists here.
    this.times.set(key, this.clock());

    return super.set(key, value);
  }

  override delete(key: unknown) {
    this.times.delete(key);

    return super.delete(key);
  }
}

type Lane = { node: string; ticks: number; free: number; downAt: number };
type Job = { station: string; lane: string; at: number; start: number; end: number };
type Station = { id: string; lanes: Lane[]; capacity: number; active: Job[] };
type Reserved = { kind: "full" } | { kind: "down" } | { kind: "ok"; job: Job; lost: boolean };
type Work = { request: Request; packet: Packet; hops: number; done: boolean };
type Event = { work: Work; node: string; kind: "arrive" | "leave" };
type Attempt = { value: unknown } | { fault: Fault };

function faultOf(error: unknown): Fault {
  const known = codeErrorOf(error);

  return {
    kind: "thrown",
    name: known.name,
    message: known.kind === "thrown" ? known.message : known.name,
  };
}

function attempt(run: () => unknown): Attempt {
  try {
    return { value: run() };
  } catch (error) {
    return { fault: faultOf(error) };
  }
}

const packetOf = (request: Request): Packet => {
  const tick = tickOf(request);

  return {
    id: request.id,
    client: request.client,
    method: request.method,
    path: request.path,
    user: !isBot(request.client),
    arrival: tick,
    finish: tick,
    status: 0,
    body: "",
    cause: "answered",
    at: DOCK,
    trail: [],
    queries: 0,
  };
};

// The machines that are lines of parcels: a parcel is reserved a place as it is put on the belt
// to them, in the order the belts hand parcels over.
const stationKinds = new Set(["worker", "replica", "queue", "rack"]);

// Runs a shift. Deterministic: the same floor, code, traffic and failures give the same run.
export function simulate(shift: Shift): Run {
  const { floor, traffic } = shift;
  const nodes = new Map(floor.nodes.map((node) => [node.id, node]));
  const empty: Run = {
    packets: [],
    meters: {},
    dbQueries: 0,
    end: 0,
    racks: {},
    ledger: null,
    error: null,
  };

  // The learner's code, compiled once per machine and per run.
  const programs = new Map<string, Functions<FunctionName>>();
  for (const node of floor.nodes) {
    if (!runsCode(node)) continue;
    const names = node.settings.functions ?? [];
    const source = shift.code?.[node.id];
    if (source === undefined) {
      return {
        ...empty,
        error: { node: node.id, error: { kind: "missing", name: names[0] ?? "" } },
      };
    }
    try {
      programs.set(node.id, compile(source, names));
    } catch (error) {
      return { ...empty, error: { node: node.id, error: codeErrorOf(error) } };
    }
  }
  const program = (node: FloorNode) => programs.get(node.id) ?? {};
  const declares = (node: FloorNode, name: FunctionName) =>
    (node.settings.functions ?? []).includes(name);

  const downAt = (id: string) =>
    (shift.failures ?? [])
      .filter((failure) => failure.node === id)
      .reduce((first, failure) => Math.min(first, failure.fromTick), Infinity);
  const isDown = (id: string, tick: number) => downAt(id) <= tick;

  // The lanes of the machines that work on parcels, shared by a worker's own line and the queue
  // belt that feeds it.
  const lanes = new Map<string, Lane[]>();
  for (const node of floor.nodes) {
    const ticks = Math.max(1, node.settings.ticks ?? WORKER_TICKS);
    const lane = () => ({ node: node.id, ticks, free: 0, downAt: downAt(node.id) });
    if (node.kind === "worker" || node.kind === "replica") lanes.set(node.id, [lane()]);
    if (node.kind === "rack") {
      lanes.set(node.id, [{ ...lane(), ticks: Math.max(1, node.settings.ticks ?? DB_TICKS) }]);
    }
    const count = node.settings.lanes;
    if (node.kind === "desk" && count !== undefined) {
      lanes.set(
        node.id,
        Array.from({ length: Math.max(1, count) }, () => lane()),
      );
    }
  }
  const stations = new Map<string, Station>();
  for (const node of floor.nodes) {
    const own = lanes.get(node.id);
    if (own) {
      const capacity =
        node.settings.capacity ??
        (node.kind === "worker" || node.kind === "replica" ? QUEUE_LIMIT - 1 : Infinity);
      stations.set(node.id, { id: node.id, lanes: own, capacity, active: [] });
    }
    if (node.kind === "queue") {
      const fed = onward(floor, node.id).flatMap((id) => {
        const kind = nodes.get(id)?.kind;

        return kind === "worker" || kind === "replica" ? (lanes.get(id) ?? []) : [];
      });
      const capacity = node.settings.capacity ?? QUEUE_CAPACITY;
      stations.set(node.id, { id: node.id, lanes: fed, capacity, active: [] });
    }
  }
  const jobs: Job[] = [];

  // The current tick of the loop below: reservations are never made for earlier ones.
  let now = 0;

  const prune = (station: Station) => {
    station.active = station.active.filter((job) => job.end > now);
  };
  const waiting = (station: Station, tick: number) =>
    station.active.filter((job) => job.at <= tick && job.start > tick).length;
  const held = (station: Station, tick: number) =>
    station.active.filter((job) => job.at <= tick && job.end > tick).length;

  // A place in a station's line, arriving at `at`, for `duration` ticks of work (a lane's own
  // ticks when left out).
  const reserve = (station: Station, at: number, duration?: number): Reserved => {
    prune(station);
    let best: Lane | undefined;
    let bestStart = Infinity;
    for (const lane of station.lanes) {
      const start = Math.max(at, lane.free);
      if (start < lane.downAt && start < bestStart) {
        best = lane;
        bestStart = start;
      }
    }
    if (!best) {
      // Every lane will be down before it could begin: in a line that dies, or at a dead door.
      const alive = station.lanes.filter((lane) => lane.downAt > at);
      const first = alive.reduce<Lane | undefined>(
        (soonest, lane) => (soonest && soonest.downAt <= lane.downAt ? soonest : lane),
        undefined,
      );
      if (!first) return { kind: "down" };
      if (waiting(station, at) >= station.capacity) return { kind: "full" };
      const job = {
        station: station.id,
        lane: first.node,
        at,
        start: first.downAt,
        end: first.downAt,
      };
      station.active.push(job);
      jobs.push(job);

      return { kind: "ok", job, lost: true };
    }
    if (bestStart > at && waiting(station, at) >= station.capacity) return { kind: "full" };
    const end = bestStart + Math.max(1, duration ?? best.ticks);
    const lost = best.downAt < end;
    const job = {
      station: station.id,
      lane: best.node,
      at,
      start: bestStart,
      end: Math.min(end, best.downAt),
    };
    best.free = job.end;
    station.active.push(job);
    jobs.push(job);

    return { kind: "ok", job, lost };
  };

  // The racks' contents, the cache shelves and the guards' counts, for the whole shift.
  const racks = new Map<string, Map<string, JsonValue>>();
  for (const node of floor.nodes) {
    if (node.kind !== "rack") continue;
    racks.set(node.id, new Map(Object.entries(structuredClone(node.settings.data ?? {}))));
  }
  const shelves = new Map<string, Shelf>();
  const counts = new Map<string, Map<unknown, unknown>>();
  let dbQueries = 0;

  const supplierSpec = shift.supplier ?? { seed: 1, busy: 0, lost: 0 };
  const draw = random(supplierSpec.seed);
  const receipts = new Map<string, string>();
  let ledger: Ledger | null = null;
  let charged = 0;

  const events = new Map<number, Event[]>();
  let pending = 0;
  const schedule = (tick: number, event: Event) => {
    const list = events.get(tick);
    if (list) list.push(event);
    else events.set(tick, [event]);
    pending += 1;
  };

  const visit = (work: Work, node: string, at: number, start = at, end = start) => {
    work.packet.trail.push({ node, at, start, end });
  };

  const finish = (
    work: Work,
    status: number,
    cause: Cause,
    at: string,
    tick: number,
    body = "",
    fault?: Fault,
  ) => {
    if (work.done) return;
    work.done = true;
    Object.assign(work.packet, {
      status,
      cause,
      at,
      body,
      finish: tick + work.hops * BELT_TICKS,
      ...(fault ? { fault } : {}),
    });
  };

  const rackOf = (node: FloorNode) =>
    onward(floor, node.id).find((id) => nodes.get(id)?.kind === "rack");

  // The rack as the learner's code sees it. Each call is a query that the parcel waits for.
  const dbFor = (rackId: string | undefined, work: Work) => {
    const open = () => {
      const data = rackId === undefined ? undefined : racks.get(rackId);
      if (rackId === undefined || !data) throw new WarehouseError("no-rack");
      if (isDown(rackId, now)) throw new WarehouseError("rack-down");
      work.packet.queries += 1;
      dbQueries += 1;

      return data;
    };
    const get = (key: unknown) => {
      const data = open();
      const value = typeof key === "string" ? data.get(key) : undefined;

      return value === undefined ? null : structuredClone(value);
    };

    return {
      get,
      // Server Dispatcher's name for it.
      query: get,
      has: (key: unknown) => typeof key === "string" && open().has(key),
      set(key: unknown, value: unknown) {
        open().set(String(key), structuredClone(value) as JsonValue);
      },
      delete: (key: unknown) => open().delete(String(key)),
      keys(prefix?: unknown) {
        const start = typeof prefix === "string" ? prefix : "";

        return [...open().keys()].filter((key) => key.startsWith(start)).sort();
      },
    };
  };

  // After a machine's own work, the parcel waits for its queries at the rack, then is answered.
  const answerAfter = (
    work: Work,
    node: FloorNode,
    ready: number,
    status: number,
    body: string,
  ) => {
    const rackId = rackOf(node);
    const station = rackId === undefined ? undefined : stations.get(rackId);
    if (work.packet.queries === 0 || rackId === undefined || !station) {
      finish(work, status, "answered", node.id, ready, body);

      return;
    }
    const lane = station.lanes.at(0);
    const reserved = reserve(station, ready + BELT_TICKS, work.packet.queries * (lane?.ticks ?? 1));
    if (reserved.kind === "full") {
      finish(work, 503, "full", rackId, ready + BELT_TICKS);
    } else if (reserved.kind === "down") {
      finish(work, 503, "down", rackId, ready + BELT_TICKS);
    } else {
      const { job, lost } = reserved;
      visit(work, rackId, job.at, job.start, job.end);
      if (lost) finish(work, 503, "down", rackId, job.end);
      else finish(work, status, "answered", node.id, job.end + BELT_TICKS, body);
    }
  };

  // Puts the parcel on the belt to the next machine.
  const forward = (work: Work, from: string, to: string | undefined) => {
    if (to === undefined) {
      finish(work, 502, "noExit", from, now);

      return;
    }
    const next = nodes.get(to);
    if (!next || work.hops >= MAX_HOPS) {
      finish(work, 502, "noExit", from, now);

      return;
    }
    work.hops += 1;
    const at = now + BELT_TICKS;
    if (!stationKinds.has(next.kind)) {
      schedule(at, { work, node: to, kind: "arrive" });

      return;
    }
    const station = stations.get(to);
    if (isDown(to, at) || !station) {
      finish(work, 503, "down", to, at);

      return;
    }
    const reserved = reserve(station, at);
    if (reserved.kind === "full") {
      visit(work, to, at);
      finish(work, 503, "full", to, at);

      return;
    }
    if (reserved.kind === "down") {
      finish(work, 503, "down", to, at);

      return;
    }
    const { job, lost } = reserved;
    if (next.kind === "queue") {
      visit(work, to, at, at, job.start);
      visit(work, job.lane, job.start, job.start, job.end);
    } else {
      visit(work, to, at, job.start, job.end);
    }
    if (next.kind === "rack") {
      work.packet.queries += 1;
      dbQueries += 1;
    }
    if (lost) finish(work, 503, "down", job.lane, job.end);
    else schedule(job.end, { work, node: next.kind === "queue" ? job.lane : to, kind: "leave" });
  };

  const gate = (work: Work, node: FloorNode) => {
    let name = "";
    if (runsCode(node)) {
      const result = attempt(() => call(program(node), "route", copy(work.request)));
      if ("fault" in result) {
        finish(work, 500, "fault", node.id, now, "", result.fault);

        return;
      }
      name = text(result.value);
    } else {
      const { method, path } = work.request;
      const rule = (node.settings.routes ?? []).find(
        (candidate) => candidate.method === method && matchPath(candidate.path, path),
      );
      name = rule?.to ?? "";
    }
    const target = onward(floor, node.id).find((id) => nodes.get(id)?.name === name);
    if (target === undefined)
      finish(work, 404, "route", node.id, now, "", { kind: "answer", value: name });
    else forward(work, node.id, target);
  };

  const guard = (work: Work, node: FloorNode) => {
    if (declares(node, "allow")) {
      let kept = counts.get(node.id);
      if (!kept) {
        kept = new Map();
        counts.set(node.id, kept);
      }
      const store = kept;
      const result = attempt(() => call(program(node), "allow", copy(work.request), store));
      if ("fault" in result) {
        finish(work, 500, "fault", node.id, now, "", result.fault);

        return;
      }
      if (!result.value) {
        finish(work, 429, "limit", node.id, now);

        return;
      }
    }
    if (declares(node, "authorize")) {
      const result = attempt(() => call(program(node), "authorize", copy(work.request)));
      if ("fault" in result) {
        finish(work, 500, "fault", node.id, now, "", result.fault);

        return;
      }
      const verdict = result.value;
      const passes = verdict === true || (isStatus(verdict) && verdict < 300);
      if (!passes) {
        if (verdict === false) finish(work, 403, "guard", node.id, now);
        else if (isStatus(verdict)) finish(work, verdict, "guard", node.id, now);
        else finish(work, 500, "fault", node.id, now, "", { kind: "answer", value: text(verdict) });

        return;
      }
    }
    forward(work, node.id, onward(floor, node.id).at(0));
  };

  const balancer = (work: Work, node: FloorNode) => {
    const ahead = onward(floor, node.id);
    const view = ahead.map((id) => {
      const station = stations.get(id);

      return {
        name: nodes.get(id)?.name ?? id,
        waiting: station ? held(station, now + BELT_TICKS) : 0,
        speed: nodes.get(id)?.settings.ticks ?? WORKER_TICKS,
        down: isDown(id, now),
      };
    });
    const result = attempt(() => call(program(node), "pick", view, copy(work.request)));
    if ("fault" in result) {
      finish(work, 500, "fault", node.id, now, "", result.fault);

      return;
    }
    const choice = result.value;
    const target =
      typeof choice === "number" && Number.isInteger(choice) && choice >= 0
        ? ahead.at(choice)
        : undefined;
    if (target === undefined) {
      finish(work, 502, "noTarget", node.id, now, "", { kind: "answer", value: text(choice) });
    } else {
      forward(work, node.id, target);
    }
  };

  const cache = (work: Work, node: FloorNode) => {
    let shelf = shelves.get(node.id);
    if (!shelf) {
      shelf = new Shelf(node.settings.ttl ?? 0, () => now);
      shelves.set(node.id, shelf);
    }
    const store = shelf;
    const rackId = rackOf(node);
    const db = dbFor(rackId, work);
    const result = attempt(() => call(program(node), "handle", copy(work.request), store, db));
    const ready = now + Math.max(1, node.settings.ticks ?? 1);
    if ("fault" in result) {
      finish(work, 500, "fault", node.id, ready, "", result.fault);

      return;
    }
    const answer = result.value;
    const body = text(answer);
    const data = rackId === undefined ? undefined : racks.get(rackId);
    const truth = data?.get(work.request.path);
    if (work.request.method === "GET" && truth !== undefined) {
      work.packet.stale = body !== text(truth);
    }
    const status = answer === null || answer === undefined ? 404 : 200;
    answerAfter(work, node, ready, status, status === 404 ? "" : body);
  };

  // `send(order, supplier)`: the desk charges the outside supplier, which may fail, as it says.
  const send = (work: Work, node: FloorNode, start: number) => {
    const { body, headers } = work.request;
    const fields: Readonly<Record<string, JsonValue>> = isRecord(body) ? body : {};
    const order = { ...fields, key: headers.idempotencyKey ?? null };
    const raw = fields.id;
    const orderId =
      typeof raw === "string" || typeof raw === "number"
        ? String(raw)
        : `#${String(work.request.id)}`;
    ledger ??= { charges: {}, calls: {} };
    const books = ledger;
    let clock = start;
    let calls = 0;
    const supplier = {
      charge(id: unknown, amount: unknown, key?: unknown) {
        calls += 1;
        work.packet.calls = calls;
        books.calls[orderId] = (books.calls[orderId] ?? 0) + 1;
        if (calls > MAX_CALLS) throw new WarehouseError("too-many-calls", true);
        const at = clock;
        clock += CALL_TICKS;
        const outage = (supplierSpec.outages ?? []).some(({ from, to }) => at >= from && at < to);
        if (outage) throw new WarehouseError("busy", true);
        const idempotent = typeof key === "string" || typeof key === "number";
        const known = idempotent ? receipts.get(String(key)) : undefined;
        if (known !== undefined) return known;
        const chance = draw();
        if (chance < supplierSpec.busy) throw new WarehouseError("busy", true);
        const target = String(id);
        books.charges[target] = (books.charges[target] ?? 0) + 1;
        charged += 1;
        const receipt = `r-${String(charged)}-${text(amount)}`;
        if (idempotent) receipts.set(String(key), receipt);
        if (chance < supplierSpec.busy + supplierSpec.lost) {
          throw new WarehouseError("timeout", true);
        }

        return receipt;
      },
      wait(ms: unknown) {
        const ticks = typeof ms === "number" && Number.isFinite(ms) ? Math.ceil(ms / TICK_MS) : 0;
        clock += Math.min(MAX_WAIT_TICKS, Math.max(0, ticks));
      },
    };
    let result: Attempt;
    try {
      result = { value: call(program(node), "send", structuredClone(order), supplier) };
    } catch (error) {
      if (error instanceof WarehouseError && error.fromSupplier) {
        return { status: 502, cause: "supplier" as const, end: clock, body: error.code };
      }
      result = { fault: faultOf(error) };
    }
    // Past the limit every call fails; a payment that caught those errors and went on still made
    // too many calls.
    if (calls > MAX_CALLS) {
      return { status: 502, cause: "supplier" as const, end: clock, body: "too-many-calls" };
    }
    if ("fault" in result)
      return { status: 500, cause: "fault" as const, end: clock, fault: result.fault };
    const paid = (books.charges[orderId] ?? 0) > 0;

    return paid
      ? { status: 200, cause: "answered" as const, end: clock, body: text(result.value) }
      : { status: 502, cause: "unpaid" as const, end: clock, body: "" };
  };

  const desk = (work: Work, node: FloorNode) => {
    const own = Math.max(1, node.settings.ticks ?? 1);
    let status = 200;
    let body = node.settings.body ?? "";
    let extra = 0;
    if (declares(node, "send")) {
      const outcome = send(work, node, now + own);
      extra = outcome.end - (now + own);
      if (outcome.cause !== "answered") {
        finish(
          work,
          outcome.status,
          outcome.cause,
          node.id,
          outcome.end,
          outcome.body ?? "",
          outcome.fault,
        );

        return;
      }
      body = outcome.body;
    } else if (declares(node, "respond")) {
      const db = dbFor(rackOf(node), work);
      const result = attempt(() => call(program(node), "respond", copy(work.request), db));
      if ("fault" in result) {
        finish(work, 500, "fault", node.id, now + own, "", result.fault);

        return;
      }
      const value = result.value;
      const answerStatus: unknown =
        typeof value === "object" && value !== null ? Reflect.get(value, "status") : undefined;
      if (typeof value !== "object" || value === null || !isStatus(answerStatus)) {
        finish(work, 500, "fault", node.id, now + own, "", { kind: "answer", value: text(value) });

        return;
      }
      const answerBody: unknown = Reflect.get(value, "body");
      status = answerStatus;
      body = answerBody === undefined ? "" : text(answerBody);
    }
    const station = stations.get(node.id);
    if (!station) {
      answerAfter(work, node, now + own + extra, status, body);

      return;
    }
    const reserved = reserve(station, now, own + extra);
    if (reserved.kind === "full") finish(work, 503, "full", node.id, now);
    else if (reserved.kind === "down") finish(work, 503, "down", node.id, now);
    else if (reserved.lost) finish(work, 503, "down", node.id, reserved.job.end);
    else {
      const last = work.packet.trail.at(-1);
      if (last) Object.assign(last, { start: reserved.job.start, end: reserved.job.end });
      answerAfter(work, node, reserved.job.end, status, body);
    }
  };

  const leave = (work: Work, node: FloorNode) => {
    if (node.kind === "rack") {
      const value = racks.get(node.id)?.get(work.request.path);
      if (value === undefined) finish(work, 404, "answered", node.id, now);
      else finish(work, 200, "answered", node.id, now, text(value));

      return;
    }
    const next = onward(floor, node.id).at(0);
    if (next === undefined) finish(work, 200, "answered", node.id, now);
    else forward(work, node.id, next);
  };

  const arrive = (work: Work, node: FloorNode) => {
    if (isDown(node.id, now)) {
      finish(work, 503, "down", node.id, now);

      return;
    }
    visit(work, node.id, now);
    if (node.kind === "dock") forward(work, node.id, onward(floor, node.id).at(0));
    else if (node.kind === "gate") gate(work, node);
    else if (node.kind === "guard") guard(work, node);
    else if (node.kind === "balancer") balancer(work, node);
    else if (node.kind === "cache") cache(work, node);
    else if (node.kind === "desk") desk(work, node);
  };

  const works = traffic.map((request) => ({
    request,
    packet: packetOf(request),
    hops: 0,
    done: false,
  }));
  for (const work of works) schedule(work.packet.arrival, { work, node: DOCK, kind: "arrive" });
  for (now = 0; pending > 0; now++) {
    const list = events.get(now);
    if (!list) continue;
    events.delete(now);
    for (const event of list) {
      pending -= 1;
      const node = nodes.get(event.node);
      if (!node) finish(event.work, 502, "noExit", event.node, now);
      else if (event.kind === "arrive") arrive(event.work, node);
      else leave(event.work, node);
    }
  }

  const packets = works.map((work) => work.packet);
  const end = packets.reduce((latest, packet) => Math.max(latest, packet.finish), 0);

  return {
    packets,
    meters: metersOf(floor, stations, lanes, jobs, end),
    dbQueries,
    end,
    racks: Object.fromEntries(
      [...racks].map(([id, data]) => [id, Object.fromEntries(data)] as const),
    ),
    ledger,
    error: null,
  };
}

// Per tick and machine: parcels held, and the share of lanes at work (or of a queue's places).
function metersOf(
  floor: Floor,
  stations: ReadonlyMap<string, Station>,
  lanes: ReadonlyMap<string, readonly Lane[]>,
  jobs: readonly Job[],
  end: number,
): Record<string, Meter> {
  const length = end + 1;
  const busy = new Map<string, Uint16Array>();
  const meters = new Map<string, Meter>();
  for (const node of floor.nodes) {
    if (!stations.has(node.id)) continue;
    meters.set(node.id, { held: new Uint16Array(length), load: new Float32Array(length) });
    busy.set(node.id, new Uint16Array(length));
  }
  const add = (array: Uint16Array | undefined, from: number, to: number) => {
    if (!array) return;
    for (let tick = Math.max(0, from); tick < Math.min(to, length); tick++) array[tick] += 1;
  };
  for (const job of jobs) {
    add(busy.get(job.lane), job.start, job.end);
    add(meters.get(job.lane)?.held, job.start, job.end);
    // Waiting: in its own line, or on the queue belt that feeds it.
    add(meters.get(job.station)?.held, job.at, job.start);
  }
  for (const [id, meter] of meters) {
    const node = floor.nodes.find((candidate) => candidate.id === id);
    const working = busy.get(id);
    const count = lanes.get(id)?.length ?? 0;
    const capacity = Math.max(1, stations.get(id)?.capacity ?? 1);
    for (let tick = 0; tick < length; tick++) {
      if (node?.kind === "queue") meter.load[tick] = Math.min(1, meter.held[tick] / capacity);
      else meter.load[tick] = count === 0 || !working ? 0 : working[tick] / count;
    }
  }

  return Object.fromEntries(meters);
}

// The run, with each packet's answer from the reference run of the same traffic beside it.
export function compareWith(run: Run, reference: Run): Run {
  const expected = new Map(
    reference.packets.map((packet) => [packet.id, { status: packet.status, body: packet.body }]),
  );

  return {
    ...run,
    packets: run.packets.map((packet) => {
      const answer = expected.get(packet.id);

      return answer ? { ...packet, expected: answer } : packet;
    }),
  };
}

// JSON with its keys in one order, so that `{ id, item }` and `{ item, id }` read the same.
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (typeof value !== "object" || value === null) return value;

  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, canonical(Reflect.get(value, key))]),
  );
}

// Whether two bodies say the same: the same text, or JSON with the same keys and values.
export function sameBody(first: string, second: string): boolean {
  if (first === second) return true;
  try {
    return (
      JSON.stringify(canonical(JSON.parse(first))) === JSON.stringify(canonical(JSON.parse(second)))
    );
  } catch {
    return false;
  }
}

const isSuccess = (status: number) => status >= 200 && status < 300;

// Whether a packet got the reference's answer: the same status and, for a success, the same body.
// The words of an error are the learner's own: 404 "no such order" answers as well as 404 "".
export const matches = (packet: Packet) =>
  packet.expected?.status === packet.status &&
  (!isSuccess(packet.status) || sameBody(packet.expected.body, packet.body));
