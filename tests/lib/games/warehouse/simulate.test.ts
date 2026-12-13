// A shift on hand-made floors: routing by a table and by code, desks and guards, the cache and a
// stale answer, a queue belt at a peak, the balancer, machines that go down, the supplier's
// failures and the idempotency key, the limiter, and the meters the scene reads.

import { describe, expect, it } from "vitest";
import {
  type Blueprint,
  DOCK,
  type FieldValues,
  type Piece,
  chain,
  floorOf,
} from "@/lib/games/warehouse/layout";
import {
  type Packet,
  type Run,
  type Shift,
  compareWith,
  matches,
  sameBody,
  simulate,
  text,
} from "@/lib/games/warehouse/simulate";
import {
  ADMIN,
  type Arrival,
  USERS,
  headersFor,
  isBot,
  requests,
  trafficFor,
} from "@/lib/games/warehouse/traffic";

const run = (
  blueprint: Blueprint,
  pieces: readonly Piece[],
  rest: Omit<Shift, "floor">,
  values: FieldValues = {},
): Run => simulate({ floor: floorOf(blueprint, pieces, values), ...rest });

const statuses = (packets: readonly Packet[]) => packets.map((packet) => packet.status);
const count = (packets: readonly Packet[], test: (packet: Packet) => boolean) =>
  packets.filter(test).length;

const every = (ticks: number, list: readonly Omit<Arrival, "tick">[]): Arrival[] =>
  list.map((arrival, index) => ({ ...arrival, tick: index * ticks }));

const customer = (client: string = USERS[0]) => headersFor(client, "customer");

// Mission 1: a gate that routes by its table to the users' desk.
const firstGate: Blueprint = {
  cols: 4,
  rows: 2,
  fixtures: [
    { id: DOCK, kind: "dock", col: 0, row: 0 },
    {
      id: "users",
      kind: "desk",
      col: 3,
      row: 0,
      name: "users",
      settings: { functions: [], body: "[ali, vali]" },
    },
  ],
  pads: [
    {
      id: "pad",
      col: 1,
      row: 0,
      accepts: ["gate"],
      settings: { functions: [], routes: [] },
      fields: ["routes"],
    },
  ],
  belts: chain(DOCK, "pad", "users"),
  tray: ["gate"],
};
const firstTraffic = requests(
  every(2, [
    { client: USERS[0], path: "/users" },
    { client: USERS[1], path: "/orders" },
    { client: USERS[2], method: "POST", path: "/users" },
    { client: USERS[3], path: "/users" },
  ]),
);

describe("a gate with a route table", () => {
  const gate = [{ pad: "pad", kind: "gate" as const }];

  it("sends GET /users to the desk and answers the rest 404", () => {
    const result = run(
      firstGate,
      gate,
      { traffic: firstTraffic },
      {
        pad: { routes: [{ method: "GET", path: "/users", to: "users" }] },
      },
    );
    expect(result.error).toBeNull();
    expect(statuses(result.packets)).toEqual([200, 404, 404, 200]);
    expect(result.packets[0]).toMatchObject({
      body: "[ali, vali]",
      cause: "answered",
      at: "users",
    });
    expect(result.packets[1]).toMatchObject({ cause: "route", at: "pad" });
  });

  it("answers everything 404 while the table is empty", () => {
    const result = run(firstGate, gate, { traffic: firstTraffic });
    expect(statuses(result.packets)).toEqual([404, 404, 404, 404]);
  });

  it("keeps the parcel's way: the dock, the gate, the desk, and back", () => {
    const [packet] = run(
      firstGate,
      gate,
      { traffic: firstTraffic },
      {
        pad: { routes: [{ method: "GET", path: "/users", to: "users" }] },
      },
    ).packets;
    expect(packet.trail.map((visit) => visit.node)).toEqual([DOCK, "pad", "users"]);
    expect(packet.trail.map((visit) => visit.at)).toEqual([0, 1, 2]);
    // One tick at the desk, then two belts back to the dock.
    expect(packet.finish).toBe(5);
  });
});

// Mission 2: the gate's `route(request)`, compared with the reference's.
const routes: Blueprint = {
  cols: 5,
  rows: 3,
  fixtures: [
    { id: DOCK, kind: "dock", col: 0, row: 1 },
    ...["orders", "order", "create"].map((name, row) => ({
      id: name,
      kind: "desk" as const,
      col: 4,
      row,
      name,
      settings: { functions: [], body: name },
    })),
  ],
  pads: [{ id: "pad", col: 1, row: 1, accepts: ["gate"] }],
  belts: [
    [DOCK, "pad"],
    ["pad", "orders"],
    ["pad", "order"],
    ["pad", "create"],
  ],
  tray: ["gate"],
};
const routeTraffic = requests(
  every(1, [
    { client: USERS[0], path: "/orders" },
    { client: USERS[1], method: "POST", path: "/orders" },
    { client: USERS[2], path: "/orders/12" },
    { client: USERS[3], path: "/orders/7" },
    { client: USERS[4], method: "DELETE", path: "/orders/7" },
    { client: USERS[5], path: "/" },
  ]),
);
const routeSolution = `function route(request) {
  const parts = request.path.split("/");
  if (parts[1] !== "orders") return "none";
  if (parts.length === 2 && request.method === "GET") return "orders";
  if (parts.length === 2 && request.method === "POST") return "create";
  if (parts.length === 3 && request.method === "GET") return "order";
  return "none";
}`;
const routeStarter = `function route(request) {
  if (request.path === "/orders") return "orders";
  return "none";
}`;

describe("a gate that runs the learner's route", () => {
  const gate = [{ pad: "pad", kind: "gate" as const }];
  const shift = (source: string) =>
    run(routes, gate, { traffic: routeTraffic, code: { pad: source } });
  const reference = shift(routeSolution);

  it("answers each request by the desk it names", () => {
    expect(reference.error).toBeNull();
    expect(reference.packets.map((packet) => packet.body)).toEqual([
      "orders",
      "create",
      "order",
      "order",
      "",
      "",
    ]);
    expect(statuses(reference.packets)).toEqual([200, 200, 200, 200, 404, 404]);
  });

  it("marks each packet with the reference's answer", () => {
    const solved = compareWith(reference, reference);
    expect(solved.packets.every(matches)).toBe(true);
    const starter = compareWith(shift(routeStarter), reference);
    expect(starter.packets.map(matches)).toEqual([true, false, false, false, true, true]);
    expect(starter.packets[1]).toMatchObject({
      status: 200,
      body: "orders",
      expected: { status: 200, body: "create" },
    });
  });

  it("compares a success's body by what it says, and an error by its status alone", () => {
    expect(sameBody('{"id":4,"item":"cup"}', '{"item":"cup","id":4}')).toBe(true);
    expect(sameBody('[{"a":1,"b":2}]', '[{"b":2,"a":1}]')).toBe(true);
    expect(sameBody('{"id":4}', '{"id":5}')).toBe(false);
    expect(sameBody("tea", "tea")).toBe(true);
    expect(sameBody("tea", "cake")).toBe(false);
    const packet = (status: number, body: string, expected: { status: number; body: string }) =>
      ({ ...reference.packets[0], status, body, expected }) as Packet;
    expect(matches(packet(404, "no such order", { status: 404, body: "" }))).toBe(true);
    expect(matches(packet(200, "", { status: 404, body: "" }))).toBe(false);
    expect(matches(packet(200, '{"b":2,"a":1}', { status: 200, body: '{"a":1,"b":2}' }))).toBe(
      true,
    );
    expect(matches(packet(200, "x", { status: 200, body: "y" }))).toBe(false);
  });

  it("gives the code copies, so changing a request changes nothing", () => {
    const meddling =
      'function route(r) { r.path = "/x"; r.headers.role = "admin"; return "orders"; }';
    const result = shift(meddling);
    expect(result.packets.map((packet) => packet.path)).toEqual(
      routeTraffic.map((request) => request.path),
    );
    expect(routeTraffic.every((request) => request.headers.role === undefined)).toBe(true);
  });

  it("starts each run afresh, and runs the same way twice", () => {
    const counting = 'let n = 0; function route() { n += 1; return n === 1 ? "orders" : "none"; }';
    expect(shift(counting)).toEqual(shift(counting));
    expect(statuses(shift(counting).packets)).toEqual([200, 404, 404, 404, 404, 404]);
  });

  it("stops before the shift when the code lacks its function, does not compile or is sloppy", () => {
    expect(shift("function rout() {}").error).toEqual({
      node: "pad",
      error: { kind: "missing", name: "route" },
    });
    expect(shift("function route( {").error).toMatchObject({
      node: "pad",
      error: { kind: "thrown", name: "SyntaxError" },
    });
    expect(shift("undeclared = 1; function route() {}").error).toMatchObject({
      error: { kind: "thrown", name: "ReferenceError" },
    });
    expect(run(routes, gate, { traffic: routeTraffic }).error).toEqual({
      node: "pad",
      error: { kind: "missing", name: "route" },
    });
    expect(shift("function rout() {}").packets).toEqual([]);
  });

  it("answers 500 for a request the code throws on, and goes on with the rest", () => {
    const fragile = `function route(request) {
  if (request.path === "/") throw new TypeError("no page");
  return "orders";
}`;
    const result = shift(fragile);
    expect(statuses(result.packets)).toEqual([200, 200, 200, 200, 200, 500]);
    expect(result.packets[5]).toMatchObject({
      cause: "fault",
      fault: { kind: "thrown", name: "TypeError", message: "no page" },
    });
  });
});

// Missions 3 and 4: a guard in front of a desk that answers from a rack.
const desk: Blueprint = {
  cols: 5,
  rows: 2,
  fixtures: [
    { id: DOCK, kind: "dock", col: 0, row: 0 },
    {
      id: "rack",
      kind: "rack",
      col: 4,
      row: 0,
      settings: { data: { "/users/1": { name: "Ali" }, "/admin": "secrets" } },
    },
    { id: "desk", kind: "desk", col: 3, row: 0, name: "desk" },
  ],
  pads: [{ id: "pad", col: 1, row: 0, accepts: ["guard"] }],
  belts: [...chain(DOCK, "pad", "desk"), ["desk", "rack"]],
  tray: ["guard"],
  needs: { guard: 1 },
};
const respond = `function respond(request, db) {
  if (request.method === "POST") {
    if (!request.body || !request.body.name) return { status: 400, body: "name?" };
    db.set("/users/2", request.body);
    return { status: 201, body: request.body };
  }
  const found = db.get(request.path);
  if (found === null) return { status: 404 };
  return { status: 200, body: found };
}`;
const authorize = `function authorize(request) {
  if (!request.headers.token) return 401;
  if (request.path.startsWith("/admin") && request.headers.role !== "admin") return 403;
  return true;
}`;
const deskTraffic = requests(
  every(3, [
    { client: USERS[0], path: "/users/1", headers: customer() },
    { client: USERS[1], path: "/users/9", headers: customer(USERS[1]) },
    { client: USERS[2], method: "POST", path: "/users", body: {}, headers: customer(USERS[2]) },
    {
      client: USERS[3],
      method: "POST",
      path: "/users",
      body: { name: "Vali" },
      headers: customer(USERS[3]),
    },
    { client: USERS[4], path: "/users/1" },
    { client: USERS[5], path: "/admin", headers: customer(USERS[5]) },
    { client: ADMIN, path: "/admin", headers: headersFor(ADMIN, "admin") },
  ]),
);

describe("a desk and a guard", () => {
  const withGuard = [{ pad: "pad", kind: "guard" as const }];
  const shift = (guard: string, answer = respond) =>
    run(desk, withGuard, { traffic: deskTraffic, code: { pad: guard, desk: answer } });

  it("answers with the statuses the desk's code returns, and writes to the rack", () => {
    const open = shift("function authorize() { return true; }");
    expect(statuses(open.packets)).toEqual([200, 404, 400, 201, 200, 200, 200]);
    expect(open.packets[0]?.body).toBe('{"name":"Ali"}');
    expect(open.racks.rack["/users/2"]).toEqual({ name: "Vali" });
    // Every request but the failed POST asked the rack once.
    expect(open.dbQueries).toBe(6);
    expect(open.packets[0]?.queries).toBe(1);
  });

  it("lets the guard turn away the anonymous and the non-admins", () => {
    const guarded = shift(authorize);
    expect(statuses(guarded.packets)).toEqual([200, 404, 400, 201, 401, 403, 200]);
    expect(guarded.packets[4]).toMatchObject({ cause: "guard", at: "pad" });
    expect(guarded.packets[6]?.body).toBe("secrets");
  });

  it("reads false as 403 and anything else from the guard as the code's fault", () => {
    const deny = shift("function authorize() { return false; }");
    expect(new Set(statuses(deny.packets))).toEqual(new Set([403]));
    const odd = shift('function authorize() { return "yes"; }');
    expect(odd.packets[0]).toMatchObject({
      status: 500,
      cause: "fault",
      fault: { kind: "answer", value: "yes" },
    });
  });

  it("answers 500 when the desk's answer has no status", () => {
    const sloppy = shift(
      "function authorize() { return true; }",
      "function respond() { return 'ok'; }",
    );
    expect(sloppy.packets[0]).toMatchObject({
      status: 500,
      fault: { kind: "answer", value: "ok" },
    });
  });

  it("waits for the rack: a query takes its ticks", () => {
    const fast = run(desk, withGuard, {
      traffic: deskTraffic,
      code: { pad: "function authorize() { return true; }", desk: respond },
    });
    const plain = shift(
      "function authorize() { return true; }",
      "function respond() { return { status: 204 }; }",
    );
    expect(plain.packets[0]?.queries).toBe(0);
    expect(fast.packets[0]?.finish).toBeGreaterThan(plain.packets[0]?.finish ?? Infinity);
  });
});

// Missions 9 and 10: a cache shelf in front of a rack.
const shelf: Blueprint = {
  cols: 4,
  rows: 2,
  fixtures: [
    { id: DOCK, kind: "dock", col: 0, row: 0 },
    {
      id: "rack",
      kind: "rack",
      col: 3,
      row: 0,
      settings: { data: { "/prices/tea": 8, "/prices/cake": 15, "/menu": "tea, cake" } },
    },
  ],
  pads: [{ id: "pad", col: 1, row: 0, accepts: ["cache"], fields: ["ttl"] }],
  belts: [
    [DOCK, "pad"],
    ["pad", "rack"],
  ],
  tray: ["cache"],
};
const reads = trafficFor({
  seed: 5,
  seconds: 4,
  rps: 10,
  mix: [{ path: "/menu" }, { path: "/prices/tea" }, { path: "/prices/cake" }],
});
const noCache = `function handle(request, cache, db) {
  return db.get(request.path);
}`;
const withCache = `function handle(request, cache, db) {
  if (request.method === "POST") {
    db.set(request.path, request.body);
    return request.body;
  }
  if (cache.has(request.path)) return cache.get(request.path);
  const answer = db.get(request.path);
  cache.set(request.path, answer);
  return answer;
}`;
const invalidating = withCache.replace(
  "db.set(request.path, request.body);",
  "db.set(request.path, request.body);\n    cache.delete(request.path);",
);

describe("a cache shelf", () => {
  const cache = [{ pad: "pad", kind: "cache" as const }];
  const shift = (source: string, traffic = reads, values: FieldValues = {}) =>
    run(shelf, cache, { traffic, code: { pad: source } }, values);
  const mean = (result: Run) =>
    result.packets.reduce((sum, packet) => sum + packet.finish - packet.arrival, 0) /
    result.packets.length;

  it("answers right either way, and from the shelf asks the rack far less", () => {
    const slow = shift(noCache);
    const fast = shift(withCache);
    expect(slow.packets.every((packet) => packet.status === 200)).toBe(true);
    expect(fast.packets.map((packet) => packet.body)).toEqual(
      slow.packets.map((packet) => packet.body),
    );
    expect(slow.dbQueries).toBe(reads.length);
    expect(fast.dbQueries).toBe(3);
    // The rack answers one query at a time: without the shelf the line grows.
    expect(mean(fast)).toBeLessThan(mean(slow) / 3);
  });

  it("answers 404 for what the rack does not hold", () => {
    const missing = requests([{ tick: 0, client: USERS[0], path: "/prices/pie" }]);
    expect(shift(withCache, missing).packets[0]?.status).toBe(404);
  });

  const priceChange = requests([
    { tick: 0, client: USERS[0], path: "/prices/tea" },
    { tick: 5, client: ADMIN, method: "POST", path: "/prices/tea", body: 9 },
    { tick: 10, client: USERS[1], path: "/prices/tea" },
  ]);

  it("tells a stale answer after a write, and none once the write deletes the key", () => {
    const stale = shift(withCache, priceChange);
    expect(stale.racks.rack["/prices/tea"]).toBe(9);
    expect(stale.packets[2]).toMatchObject({ body: "8", stale: true });
    const fresh = shift(invalidating, priceChange);
    expect(fresh.packets[2]).toMatchObject({ body: "9", stale: false });
    expect(fresh.packets[0]?.stale).toBe(false);
  });

  it("forgets after its time to live", () => {
    const later = shift(withCache, priceChange, { pad: { ttl: 3 } });
    expect(later.packets[2]).toMatchObject({ body: "9", stale: false });
  });

  it("explains a cache shelf that asks a rack it has no belt to", () => {
    const alone = run({ ...shelf, belts: [[DOCK, "pad"]] }, cache, {
      traffic: priceChange,
      code: { pad: noCache },
    });
    expect(alone.packets[0]).toMatchObject({
      status: 500,
      fault: { kind: "thrown", name: "WarehouseError", message: "no-rack" },
    });
  });
});

// Mission 11: a queue belt that feeds three workers.
const belt: Blueprint = {
  cols: 4,
  rows: 3,
  fixtures: [{ id: DOCK, kind: "dock", col: 0, row: 1 }],
  pads: [
    { id: "q", col: 1, row: 1, accepts: ["queue"], fields: ["capacity"] },
    { id: "w1", col: 2, row: 0, accepts: ["worker"] },
    { id: "w2", col: 2, row: 1, accepts: ["worker"] },
    { id: "w3", col: 2, row: 2, accepts: ["worker"] },
  ],
  belts: [
    [DOCK, "q"],
    ["q", "w1"],
    ["q", "w2"],
    ["q", "w3"],
  ],
  tray: ["queue", "worker"],
  budget: { worker: 3 },
};
// A peak of six parcels a tick for five ticks, then a quiet shift.
const peak = requests(
  Array.from({ length: 30 }, (_, n) => ({
    tick: Math.floor(n / 6),
    client: USERS[n % USERS.length],
    path: "/order",
  })),
);

describe("a queue belt", () => {
  const pieces = (workers: number): Piece[] => [
    { pad: "q", kind: "queue" },
    ...["w1", "w2", "w3"].slice(0, workers).map((pad) => ({ pad, kind: "worker" as const })),
  ];
  const shift = (workers: number, capacity: number) =>
    run(belt, pieces(workers), { traffic: peak }, { q: { capacity } });

  it("drops what does not fit, with 503", () => {
    const small = shift(3, 4);
    const dropped = small.packets.filter((packet) => packet.status === 503);
    expect(dropped.length).toBeGreaterThan(10);
    expect(dropped.every((packet) => packet.cause === "full" && packet.at === "q")).toBe(true);
  });

  it("absorbs the peak when it is long enough", () => {
    const long = shift(3, 30);
    expect(count(long.packets, (packet) => packet.status === 200)).toBe(30);
  });

  it("serves sooner with more workers", () => {
    const last = (result: Run) => result.end;
    expect(last(shift(3, 30))).toBeLessThan(last(shift(1, 30)));
  });

  it("spreads the work over the workers and meters it", () => {
    const result = shift(3, 30);
    const served = (id: string) =>
      count(result.packets, (packet) => packet.trail.some((visit) => visit.node === id));
    expect(served("w1") + served("w2") + served("w3")).toBe(30);
    expect(Math.min(served("w1"), served("w2"), served("w3"))).toBeGreaterThanOrEqual(9);
    const meter = result.meters.w1;
    expect(meter.load).toHaveLength(result.end + 1);
    expect(Math.max(...meter.load)).toBe(1);
    expect(Math.min(...meter.load)).toBe(0);
    const queue = result.meters.q;
    expect(Math.max(...queue.held)).toBeGreaterThan(10);
    expect(Math.max(...queue.load)).toBeLessThanOrEqual(1);
  });
});

// Missions 12 and 15: a balancer and three servers, the third an old slow one.
const balance: Blueprint = {
  cols: 4,
  rows: 3,
  fixtures: [{ id: DOCK, kind: "dock", col: 0, row: 1 }],
  pads: [
    { id: "b", col: 1, row: 1, accepts: ["balancer"] },
    { id: "s1", col: 3, row: 0, accepts: ["worker", "replica"] },
    { id: "s2", col: 3, row: 1, accepts: ["worker", "replica"] },
    { id: "s3", col: 3, row: 2, accepts: ["worker", "replica"], settings: { ticks: 6 } },
  ],
  belts: [
    [DOCK, "b"],
    ["b", "s1"],
    ["b", "s2"],
    ["b", "s3"],
  ],
  tray: ["balancer", "worker", "replica"],
};
const servers: Piece[] = [
  { pad: "b", kind: "balancer" },
  { pad: "s1", kind: "worker" },
  { pad: "s2", kind: "worker" },
  { pad: "s3", kind: "replica" },
];
const steady = (ticks: number, gap = 1) =>
  requests(
    Array.from({ length: ticks }, (_, n) => ({
      tick: n * gap,
      client: USERS[n % USERS.length],
      path: "/menu",
    })),
  );
const always0 = "function pick(servers) { return 0; }";
const leastWaiting = `function pick(servers, request) {
  let best = 0;
  for (let i = 1; i < servers.length; i++) {
    if (servers[i].waiting < servers[best].waiting) best = i;
  }
  return best;
}`;
const healthy = `function pick(servers, request) {
  let best = -1;
  for (let i = 0; i < servers.length; i++) {
    if (servers[i].down) continue;
    if (best < 0 || servers[i].waiting < servers[best].waiting) best = i;
  }
  return best;
}`;

describe("a balancer", () => {
  const shift = (source: string, traffic = steady(48), failures: Shift["failures"] = []) =>
    run(balance, servers, { traffic, code: { b: source }, failures });

  it("drops at the first server when it always picks it", () => {
    const result = shift(always0);
    const dropped = result.packets.filter((packet) => packet.status === 503);
    expect(dropped.length).toBeGreaterThan(15);
    expect(dropped.every((packet) => packet.at === "s1" && packet.cause === "full")).toBe(true);
  });

  it("drops nothing when it picks the server with the fewest parcels", () => {
    const result = shift(leastWaiting);
    expect(count(result.packets, (packet) => packet.status === 200)).toBe(48);
    for (const id of ["s1", "s2", "s3"]) {
      expect(Math.max(...result.meters[id].load)).toBeLessThanOrEqual(1);
    }
  });

  it("shows the code each server's name, line, speed and health", () => {
    const peek = `function pick(servers) {
  if (servers.map((s) => s.name).join() !== "worker-1,worker-2,replica-1") throw new Error("names");
  if (servers[2].speed !== 6 || servers[0].down !== false) throw new Error("fields");
  return 0;
}`;
    expect(shift(peek, steady(2)).packets.map((packet) => packet.status)).toEqual([200, 200]);
  });

  it("answers 502 when the code names no server", () => {
    const result = shift('function pick() { return "fast"; }', steady(2));
    expect(result.packets[0]).toMatchObject({
      status: 502,
      cause: "noTarget",
      fault: { kind: "answer", value: "fast" },
    });
  });

  it("loses the parcels of a server that goes down, unless the code skips it", () => {
    const failures = [{ node: "s1", fromTick: 10 }];
    const traffic = steady(40, 2);
    const blind = shift(leastWaiting, traffic, failures);
    const lost = blind.packets.filter((packet) => packet.cause === "down");
    expect(lost.length).toBeGreaterThan(5);
    expect(lost.every((packet) => packet.status === 503 && packet.at === "s1")).toBe(true);
    const aware = shift(healthy, traffic, failures);
    // Only what was already in its line when it died is lost.
    expect(count(aware.packets, (packet) => packet.status === 200)).toBeGreaterThanOrEqual(38);
    expect(
      aware.packets
        .filter((packet) => packet.arrival > 12)
        .every((packet) => packet.status === 200),
    ).toBe(true);
  });

  it("runs the same shift the same way", () => {
    expect(shift(leastWaiting)).toEqual(shift(leastWaiting));
  });
});

// The boss's limiter: a guard's `allow(request, counts)`.
describe("a limiter", () => {
  const limited: Blueprint = {
    cols: 3,
    rows: 1,
    fixtures: [
      { id: DOCK, kind: "dock", col: 0, row: 0 },
      { id: "desk", kind: "desk", col: 2, row: 0, settings: { functions: [], body: "ok" } },
    ],
    pads: [{ id: "g", col: 1, row: 0, accepts: ["guard"], settings: { functions: ["allow"] } }],
    belts: chain(DOCK, "g", "desk"),
    tray: ["guard"],
  };
  const traffic = trafficFor({
    seed: 3,
    seconds: 6,
    rps: 4,
    mix: [{ path: "/menu" }],
    bots: { count: 2, rps: 10, from: 1, to: 5, path: "/menu" },
  });
  const allow = `const LIMIT = 4;
function allow(request, counts) {
  const key = request.client + " " + Math.floor(request.time / 1000);
  const seen = (counts.get(key) ?? 0) + 1;
  counts.set(key, seen);
  return seen <= LIMIT;
}`;

  it("answers 429 to what it turns away, and keeps its counts for the whole shift", () => {
    const result = run(limited, [{ pad: "g", kind: "guard" }], { traffic, code: { g: allow } });
    const bots = result.packets.filter((packet) => !packet.user);
    const users = result.packets.filter((packet) => packet.user);
    expect(bots.length).toBe(80);
    // Ten a second each for four seconds; four a second each get in.
    expect(count(bots, (packet) => packet.status === 429)).toBe(80 - 2 * 4 * 4);
    expect(bots.filter((packet) => packet.status === 429).every((p) => p.cause === "limit")).toBe(
      true,
    );
    expect(users.every((packet) => packet.status === 200)).toBe(true);
    expect(result.packets.every((packet) => packet.user === !isBot(packet.client))).toBe(true);
  });
});

// Mission 14: a desk that charges a flaky supplier.
const pay: Blueprint = {
  cols: 3,
  rows: 1,
  fixtures: [
    { id: DOCK, kind: "dock", col: 0, row: 0 },
    { id: "desk", kind: "desk", col: 2, row: 0, settings: { functions: ["send"] } },
  ],
  pads: [],
  belts: [[DOCK, "desk"]],
  tray: [],
};
const payments = trafficFor({
  seed: 9,
  seconds: 10,
  rps: 3,
  mix: [{ method: "POST", path: "/pay", pay: true }],
  doubleClick: 0.3,
});
const supplier = { seed: 4, busy: 0.3, lost: 0.15 };
const once = `function send(order, supplier) {
  return supplier.charge(order.id, order.amount);
}`;
const retry = `function send(order, supplier) {
  for (let attempt = 1; ; attempt++) {
    try {
      return supplier.charge(order.id, order.amount);
    } catch (error) {
      if (attempt === 5) throw error;
      supplier.wait(100 * 2 ** attempt);
    }
  }
}`;
const retryWithKey = retry.replace("order.amount)", "order.amount, order.key)");

describe("a desk that charges the supplier", () => {
  const shift = (source: string) =>
    run(pay, [], { traffic: payments, code: { desk: source }, supplier });
  const doubled = (result: Run) =>
    Object.values(result.ledger?.charges ?? {}).filter((charges) => charges > 1).length;
  const orders = new Set(
    payments.map((request) => (request.body as { id: string } | null)?.id ?? ""),
  );

  it("passes the supplier's errors on as 502 when it does not retry", () => {
    const result = shift(once);
    const failed = result.packets.filter((packet) => packet.cause === "supplier");
    expect(failed.length).toBeGreaterThan(5);
    expect(failed.every((packet) => packet.status === 502)).toBe(true);
    expect(new Set(failed.map((packet) => packet.body))).toEqual(new Set(["busy", "timeout"]));
    expect(payments.length).toBeGreaterThan(orders.size);
  });

  it("charges twice when it retries without a key, and once with it", () => {
    const blind = shift(retry);
    expect(count(blind.packets, (packet) => packet.status === 200)).toBeGreaterThan(
      count(shift(once).packets, (packet) => packet.status === 200),
    );
    expect(doubled(blind)).toBeGreaterThan(3);
    const keyed = shift(retryWithKey);
    expect(doubled(keyed)).toBe(0);
    expect(Object.keys(keyed.ledger?.charges ?? {}).length).toBe(orders.size);
    expect(keyed.packets.every((packet) => packet.status === 200)).toBe(true);
    // Each payment's calls stay within its five attempts.
    const calls = Object.values(keyed.ledger?.calls ?? {});
    expect(Math.max(...calls)).toBeLessThanOrEqual(10);
  });

  it("takes the waits and the calls as time", () => {
    const keyed = shift(retryWithKey);
    const plain = shift(once);
    const time = (result: Run) =>
      result.packets.reduce((sum, packet) => sum + packet.finish - packet.arrival, 0);
    expect(time(keyed)).toBeGreaterThan(time(plain));
  });

  // A loop that never ends is the worker's to stop (5 s); one that only swallows the errors is not.
  it("fails a payment that calls too often, and one that never charged", () => {
    const greedy = `function send(order, supplier) {
  for (let i = 0; i < 30; i++) {
    try { supplier.charge(order.id, order.amount, order.key); } catch (e) {}
  }
  return "done";
}`;
    const result = shift(greedy);
    expect(result.packets[0]).toMatchObject({
      status: 502,
      cause: "supplier",
      body: "too-many-calls",
    });
    const lazy = shift('function send() { return "done"; }');
    expect(lazy.packets[0]).toMatchObject({ status: 502, cause: "unpaid" });
  });
});

describe("a run", () => {
  it("reports what the learner's code handed back as text", () => {
    expect(text("a")).toBe("a");
    expect(text(undefined)).toBe("undefined");
    expect(text({ a: 1 })).toBe('{"a":1}');
    expect(text(() => 1)).toBe("function");
    const loop: { self?: unknown } = {};
    loop.self = loop;
    expect(text(loop)).toBe("object");
  });

  it("ends when the last answer is back at the dock", () => {
    const result = run(firstGate, [{ pad: "pad", kind: "gate" }], { traffic: firstTraffic });
    expect(result.end).toBe(Math.max(...result.packets.map((packet) => packet.finish)));
    expect(result.ledger).toBeNull();
  });

  it("stops a parcel at a machine that is down", () => {
    const result = run(
      firstGate,
      [{ pad: "pad", kind: "gate" }],
      { traffic: firstTraffic, failures: [{ node: "users", fromTick: 0 }] },
      { pad: { routes: [{ method: "GET", path: "/users", to: "users" }] } },
    );
    expect(result.packets[0]).toMatchObject({ status: 503, cause: "down", at: "users" });
  });
});

// The boss's whole floor at its size: a limiter, a gate, a cache shelf on a rack, a paying desk,
// and a balancer over two workers and a replica that dies halfway (risk 5 of the brief: about
// 3,000 parcels must stay quick, in the worker's 5 s and in Node).
describe("a shift the size of Black Friday's", () => {
  const floor: Blueprint = {
    cols: 6,
    rows: 4,
    fixtures: [
      { id: DOCK, kind: "dock", col: 0, row: 1 },
      {
        id: "rack",
        kind: "rack",
        col: 5,
        row: 0,
        settings: { data: { "/items/1": "lamp", "/items/2": "rug", "/items/3": "tea" } },
      },
      { id: "desk", kind: "desk", col: 4, row: 1, name: "pay", settings: { functions: ["send"] } },
    ],
    pads: [
      { id: "guard", col: 1, row: 1, accepts: ["guard"], settings: { functions: ["allow"] } },
      { id: "gate", col: 2, row: 1, accepts: ["gate"] },
      { id: "cache", col: 4, row: 0, accepts: ["cache"], name: "items" },
      { id: "b", col: 3, row: 2, accepts: ["balancer"], name: "orders" },
      { id: "s1", col: 5, row: 2, accepts: ["worker"] },
      { id: "s2", col: 5, row: 3, accepts: ["worker"] },
      { id: "s3", col: 4, row: 3, accepts: ["replica"] },
    ],
    belts: [
      [DOCK, "guard"],
      ["guard", "gate"],
      ["gate", "cache"],
      ["gate", "desk"],
      ["gate", "b"],
      ["cache", "rack"],
      ["b", "s1"],
      ["b", "s2"],
      ["b", "s3"],
    ],
    tray: ["guard", "gate", "cache", "balancer", "worker", "replica"],
  };
  const pieces: Piece[] = [
    { pad: "guard", kind: "guard" },
    { pad: "gate", kind: "gate" },
    { pad: "cache", kind: "cache" },
    { pad: "b", kind: "balancer" },
    { pad: "s1", kind: "worker" },
    { pad: "s2", kind: "worker" },
    { pad: "s3", kind: "replica" },
  ];
  const traffic = trafficFor({
    seed: 77,
    seconds: 60,
    rps: 4,
    clients: 400,
    mix: [
      { path: "/items/:id", ids: [1, 3], weight: 6 },
      { path: "/orders/:id", weight: 3 },
      { method: "POST", path: "/pay", pay: true, weight: 1 },
    ],
    waves: [{ from: 10, to: 50, factor: 10 }],
    bots: { count: 4, rps: 10, from: 15, to: 45, path: "/items/1" },
    doubleClick: 0.2,
  });
  const code = {
    guard: `function allow(request, counts) {
  const key = request.client + " " + Math.floor(request.time / 1000);
  const seen = (counts.get(key) ?? 0) + 1;
  counts.set(key, seen);
  return seen <= 3;
}`,
    gate: `function route(request) {
  if (request.path.startsWith("/items/")) return "items";
  if (request.path === "/pay") return "pay";
  return "orders";
}`,
    cache: `function handle(request, cache, db) {
  if (cache.has(request.path)) return cache.get(request.path);
  const answer = db.get(request.path);
  cache.set(request.path, answer);
  return answer;
}`,
    b: healthy,
    desk: `function send(order, supplier) {
  for (let attempt = 1; ; attempt++) {
    try {
      return supplier.charge(order.id, order.amount, order.key);
    } catch (error) {
      if (attempt === 5) throw error;
      supplier.wait(100 * 2 ** attempt);
    }
  }
}`,
  };
  const shift = () =>
    simulate({
      floor: floorOf(floor, pieces),
      code,
      traffic,
      failures: [{ node: "s3", fromTick: 300 }],
      supplier: { seed: 5, busy: 0.2, lost: 0.1 },
    });

  it("runs about 3,000 parcels quickly, and the same way twice", () => {
    expect(traffic.length).toBeGreaterThan(2500);
    const started = performance.now();
    const result = shift();
    const elapsed = performance.now() - started;
    expect(result.error).toBeNull();
    expect(result.packets).toHaveLength(traffic.length);
    // Far inside the worker's 5 s, even on a slow machine.
    expect(elapsed).toBeLessThan(2500);
    expect(shift().packets.map((packet) => packet.status)).toEqual(
      result.packets.map((packet) => packet.status),
    );
  });

  it("turns the bots away and serves the customers through the wave", () => {
    const result = shift();
    const users = result.packets.filter((packet) => packet.user);
    const bots = result.packets.filter((packet) => !packet.user);
    const served = count(users, (packet) => packet.status >= 200 && packet.status < 300);
    expect(count(bots, (packet) => packet.status === 429)).toBeGreaterThan(bots.length / 2);
    expect(served / users.length).toBeGreaterThan(0.9);
    expect(Object.values(result.ledger?.charges ?? {}).every((charges) => charges === 1)).toBe(
      true,
    );
  });
});
