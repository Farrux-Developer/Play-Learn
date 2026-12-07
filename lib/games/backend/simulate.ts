// The server room of Server Dispatcher, tick by tick: the stage's traffic goes through the
// learner's functions, and every request ends as a packet that was served, answered wrong, dropped
// at a full server or rejected by the limiter. Pure and deterministic, so the worker runs it in the
// browser and Node runs it in the tests.

import { type Request, TICK_MS } from "@/lib/games/backend/traffic";

export type FunctionName = "route" | "handle" | "pick" | "allow";

type Outcome = "served" | "wrong" | "dropped" | "rejected";

export type Packet = {
  id: number;
  client: string;
  method: string;
  path: string;
  // Ticks: when it arrived, when work on it began, and when it was answered or lost.
  arrival: number;
  start: number;
  finish: number;
  outcome: Outcome;
  // Where it went: a service's name, a server's number, "limit" or "none".
  target: string;
  // What the learner's code answered, and what it should have, when that matters.
  answer?: string;
  expected?: string;
  // Whether the database was asked for it.
  viaDb?: boolean;
};

type RunError =
  { kind: "missing"; name: FunctionName } | { kind: "thrown"; name: string; message: string };

export type Run = {
  packets: Packet[];
  // How many times the database was asked.
  dbQueries: number;
  // The tick by which every request is over.
  end: number;
  error: RunError | null;
};

type Functions = Partial<Record<FunctionName, (...args: unknown[]) => unknown>>;

type FunctionConstructor = new (...args: string[]) => () => unknown;

// The constructor of plain functions: the learner's code becomes a function of its own, run once to
// hand back the functions it declares.
const plainPrototype = Object.getPrototypeOf(function () {
  // Only the prototype of this function is needed.
}) as { constructor: FunctionConstructor };
const FunctionOf = plainPrototype.constructor;

class Missing extends Error {
  constructor(readonly fn: FunctionName) {
    super(fn);
  }
}

// The functions that the learner's code declares, of those the stage asks for. Each run compiles
// the code again, so state the code keeps between calls starts afresh.
export function compile(source: string, names: readonly FunctionName[]): Functions {
  const picks = names.map((name) => `${name}: typeof ${name} === "function" ? ${name} : undefined`);
  const make = new FunctionOf(`"use strict";\n${source}\n;return { ${picks.join(", ")} };`);
  const functions = make() as Functions;
  for (const name of names) {
    if (typeof functions[name] !== "function") throw new Missing(name);
  }

  return functions;
}

function call(functions: Functions, name: FunctionName, ...args: unknown[]): unknown {
  const fn = functions[name];
  if (!fn) throw new Missing(name);

  return fn(...args);
}

// A copy for the learner's code, so that what it changes cannot change the simulation.
const copy = (request: Request) => ({ ...request });

const tickOf = (request: Request) => Math.round(request.time / TICK_MS);

function packetOf(request: Request): Packet {
  const tick = tickOf(request);

  return {
    id: request.id,
    client: request.client,
    method: request.method,
    path: request.path,
    arrival: tick,
    start: tick,
    finish: tick,
    outcome: "served",
    target: "none",
  };
}

// What the learner's code handed back, as text. JSON has nothing for undefined, functions and
// symbols, so they read as their type's name.
function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === undefined || typeof value === "function" || typeof value === "symbol") {
    return typeof value;
  }

  return JSON.stringify(value);
}

// Stage 1: `route(request)` names the service a request belongs to.
function routeRun(functions: Functions, reference: Functions, traffic: readonly Request[]) {
  return traffic.map((request) => {
    const answer = text(call(functions, "route", copy(request)));
    const expected = text(call(reference, "route", copy(request)));
    const packet = packetOf(request);

    return {
      ...packet,
      finish: packet.arrival + 2,
      target: answer,
      answer,
      expected,
      outcome: answer === expected ? "served" : "wrong",
    } satisfies Packet;
  });
}

// What the database holds, by address.
const DATABASE: Readonly<Record<string, string>> = {
  "/menu": "tea, coffee, cake",
  "/prices/tea": "tea: 8",
  "/prices/cake": "cake: 15",
};

// A query takes the database this long, and it answers one at a time.
const DB_TICKS = 4;

// Stage 2: `handle(request, cache, db)` answers a request, from the cache or from the database.
function cacheRun(functions: Functions, traffic: readonly Request[]) {
  const cache = new Map<unknown, unknown>();
  let dbFree = 0;
  let queries = 0;
  const packets = traffic.map((request) => {
    let asked = 0;
    const db = {
      query(path: unknown) {
        asked += 1;

        return typeof path === "string" ? (DATABASE[path] ?? null) : null;
      },
    };
    const answer = text(call(functions, "handle", copy(request), cache, db));
    const packet = packetOf(request);
    const expected = DATABASE[request.path] ?? "";
    queries += asked;
    // A query waits for the database to finish the ones before it.
    const start = asked > 0 ? Math.max(packet.arrival, dbFree) : packet.arrival;
    if (asked > 0) dbFree = start + asked * DB_TICKS;

    return {
      ...packet,
      start,
      finish: start + asked * DB_TICKS + 1,
      target: asked > 0 ? "db" : "cache",
      answer,
      expected,
      viaDb: asked > 0,
      outcome: answer === expected ? "served" : "wrong",
    } satisfies Packet;
  });

  return { packets, queries };
}

// The servers behind the balancer: ticks per request. The third is an old, slow machine.
export const SERVER_SPEEDS = [2, 2, 6] as const;
// A server holds at most this many requests, the one it is working on included; more are dropped.
export const QUEUE_LIMIT = 4;

type Server = { speed: number; queue: Packet[] };

// Stages 3 and 4: `pick(servers, request)` chooses a server; on the boss `allow(request, counts)`
// first decides whether a request is let in at all.
function balanceRun(functions: Functions, traffic: readonly Request[], limited: boolean) {
  const servers: Server[] = SERVER_SPEEDS.map((speed) => ({ speed, queue: [] }));
  const counts = new Map<unknown, unknown>();
  const packets: Packet[] = [];
  const begin = (server: Server, tick: number) => {
    const next = server.queue.at(0);
    if (next && next.start < 0) {
      next.start = tick;
      next.finish = tick + server.speed;
    }
  };
  const last = traffic.reduce((end, request) => Math.max(end, tickOf(request)), 0);
  let index = 0;
  for (let tick = 0; tick <= last; tick++) {
    for (const server of servers) {
      if (server.queue[0]?.finish === tick) server.queue.shift();
      begin(server, tick);
    }
    for (; index < traffic.length && tickOf(traffic[index]) === tick; index++) {
      const request = traffic[index];
      const packet = packetOf(request);
      packets.push(packet);
      if (limited && !call(functions, "allow", copy(request), counts)) {
        Object.assign(packet, { outcome: "rejected", target: "limit", finish: tick + 1 });
        continue;
      }
      const view = servers.map((server, number) => ({
        name: `server-${String(number + 1)}`,
        waiting: server.queue.length,
        speed: server.speed,
      }));
      const choice = call(functions, "pick", view, copy(request));
      const server = typeof choice === "number" ? servers[choice] : undefined;
      if (!server || !Number.isInteger(choice)) {
        Object.assign(packet, { outcome: "dropped", target: "none", answer: text(choice) });
        continue;
      }
      packet.target = String(choice);
      if (server.queue.length >= QUEUE_LIMIT) {
        packet.outcome = "dropped";
        continue;
      }
      packet.start = -1;
      server.queue.push(packet);
      begin(server, tick);
    }
  }
  // What is still waiting is served in turn after the last arrival.
  for (const server of servers) {
    let tick = last;
    for (const packet of server.queue) {
      if (packet.start < 0) {
        packet.start = tick;
        packet.finish = tick + server.speed;
      }
      tick = packet.finish;
    }
  }

  return packets;
}

export type StageKind = "route" | "cache" | "balance" | "ddos";

const functionsOf: Record<StageKind, readonly FunctionName[]> = {
  route: ["route"],
  cache: ["handle"],
  balance: ["pick"],
  ddos: ["allow", "pick"],
};

function errorOf(error: unknown): RunError {
  if (error instanceof Missing) return { kind: "missing", name: error.fn };
  if (error instanceof Error) return { kind: "thrown", name: error.name, message: error.message };

  return { kind: "thrown", name: "Error", message: text(error) };
}

// Runs a stage's traffic through the learner's code. `reference` is the stage's solution, for the
// stage that compares answers with it.
export function simulate(
  kind: StageKind,
  source: string,
  traffic: readonly Request[],
  reference = "",
): Run {
  const names = functionsOf[kind];
  try {
    const functions = compile(source, names);
    let packets: Packet[] = [];
    let dbQueries = 0;
    if (kind === "route") packets = routeRun(functions, compile(reference, names), traffic);
    else if (kind === "cache") ({ packets, queries: dbQueries } = cacheRun(functions, traffic));
    else packets = balanceRun(functions, traffic, kind === "ddos");
    const end = packets.reduce((latest, packet) => Math.max(latest, packet.finish), 0);

    return { packets, dbQueries, end, error: null };
  } catch (error) {
    return { packets: [], dbQueries: 0, end: 0, error: errorOf(error) };
  }
}
