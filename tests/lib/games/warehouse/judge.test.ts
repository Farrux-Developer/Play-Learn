// The judge on hand-made floor missions: the checklist, the problems with their examples, the drop
// analysis, the load slider's rates, survival of each failure, payments, oversold stock, and the
// verdicts of a rack's SQL and of the race.

import { describe, expect, it } from "vitest";
import type { FloorDraft, FloorRule, RaceMission, SqlMission } from "@/content/warehouse-schema";
import {
  EXAMPLES,
  describeFault,
  isMatch,
  judgeFloor,
  judgeRace,
  judgeRack,
  percentile,
  summarize,
} from "@/lib/games/warehouse/judge";
import { type Blueprint, DOCK, chain } from "@/lib/games/warehouse/layout";
import type { RaceResult } from "@/lib/games/warehouse/race";
import {
  type FloorMission,
  codeOf,
  playShift,
  trafficOf,
  trialsOf,
} from "@/lib/games/warehouse/shift";
import type { RackResult } from "@/lib/games/warehouse/sql-floor";
import { ADMIN, type Arrival, USERS, headersFor, requests } from "@/lib/games/warehouse/traffic";
import { sandboxMessages } from "@/tests/helpers/messages";

const every = (ticks: number, list: readonly Omit<Arrival, "tick">[]): Arrival[] =>
  list.map((arrival, index) => ({ ...arrival, tick: index * ticks }));

const customer = (client: string) => headersFor(client, "customer");

const check = (mission: FloorMission, draft: FloorDraft) =>
  judgeFloor(mission, trialsOf(mission, draft));

const mission = (
  fields: Omit<FloorMission, "id" | "world" | "keyLines" | "kind" | "edits"> &
    Partial<Pick<FloorMission, "kind">> & { edits?: readonly string[] },
): FloorMission => {
  const base = { id: "warehouse-test", world: "dock" as const, keyLines: [] };
  const { edits, kind, ...rest } = fields;

  return kind === "build" || edits === undefined
    ? { ...base, ...rest, kind: "build" }
    : { ...base, ...rest, kind: kind === "boss" ? "boss" : "code", edits };
};

// Mission 1: a gate whose table sends GET /users to the users' desk.
const firstGate = mission({
  blueprint: {
    cols: 4,
    rows: 1,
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
  },
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: every(2, [
        { client: USERS[0], path: "/users" },
        { client: USERS[1], path: "/orders" },
        { client: USERS[2], method: "POST", path: "/users" },
        { client: USERS[3], path: "/users" },
      ]),
    },
  },
  starter: { pieces: [] },
  solution: {
    pieces: [{ pad: "pad", kind: "gate" }],
    values: { pad: { routes: [{ method: "GET", path: "/users", to: "users" }] } },
  },
  rules: [
    { kind: "floor" },
    { kind: "status", where: { method: "GET", path: "/users" }, status: 200 },
    { kind: "status", unless: { method: "GET", path: "/users" }, status: 404 },
  ],
});

describe("a build mission", () => {
  it("passes the solution, with every check ticked and the bar full", () => {
    const verdict = check(firstGate, firstGate.solution);
    expect(verdict).toEqual({
      passed: true,
      checks: [true, true, true],
      problems: [],
      progress: 100,
      rps: null,
    });
  });

  it("fails an empty floor on every check, the layout's problem first", () => {
    const verdict = check(firstGate, firstGate.starter);
    expect(verdict.checks).toEqual([false, false, false]);
    expect(verdict.problems.at(0)).toEqual({
      kind: "layout",
      problem: { kind: "noExit", node: DOCK },
    });
    expect(verdict.progress).toBe(0);
  });

  it("shows the requests a status rule wants otherwise, with a part of the bar", () => {
    const empty = { pieces: firstGate.solution.pieces };
    const verdict = check(firstGate, empty);
    expect(verdict.checks).toEqual([true, false, true]);
    expect(verdict.problems).toEqual([
      {
        kind: "answers",
        rule: 1,
        wrong: 2,
        of: 2,
        want: 200,
        more: 0,
        examples: [
          expect.objectContaining({ method: "GET", path: "/users", status: 404, cause: "route" }),
          expect.objectContaining({ method: "GET", path: "/users", status: 404 }),
        ] as unknown,
      },
    ]);
    expect(verdict.progress).toBe(66);
  });
});

// Mission 2: the gate's route, compared with the solution's on the same traffic.
const routes = mission({
  blueprint: {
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
  },
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: every(1, [
        { client: USERS[0], path: "/orders" },
        { client: USERS[1], method: "POST", path: "/orders" },
        { client: USERS[2], path: "/orders/12" },
        { client: USERS[3], path: "/orders/7" },
        { client: USERS[4], method: "POST", path: "/orders" },
        { client: USERS[5], path: "/orders/3" },
        { client: USERS[0], method: "DELETE", path: "/orders/7" },
      ]),
    },
  },
  edits: ["pad"],
  starter: {
    pieces: [{ pad: "pad", kind: "gate" }],
    code: {
      pad: `function route(request) {
  if (request.path === "/orders") return "orders";
  return "none";
}`,
    },
  },
  solution: {
    pieces: [{ pad: "pad", kind: "gate" }],
    code: {
      pad: `function route(request) {
  const parts = request.path.split("/");
  if (parts[1] !== "orders") return "none";
  if (parts.length === 2 && request.method === "GET") return "orders";
  if (parts.length === 2 && request.method === "POST") return "create";
  if (parts.length === 3 && request.method === "GET") return "order";
  return "none";
}`,
    },
  },
  rules: [{ kind: "reference" }],
});

describe("a code mission compared with the solution", () => {
  it("passes the solution and fails the starter with three examples and the rest counted", () => {
    expect(check(routes, routes.solution).passed).toBe(true);
    const verdict = check(routes, routes.starter);
    expect(verdict.checks).toEqual([false]);
    const [problem] = verdict.problems;
    expect(problem).toMatchObject({ kind: "answers", rule: 0, wrong: 5, of: 7, more: 2 });
    expect(problem.kind === "answers" ? problem.examples : []).toHaveLength(EXAMPLES);
    expect(problem.kind === "answers" ? problem.examples[0] : null).toMatchObject({
      method: "POST",
      path: "/orders",
      status: 200,
      body: "orders",
      expected: { status: 200, body: "create" },
    });
    expect(verdict.progress).toBe(28);
  });

  it("runs only the machines the mission lets the learner write", () => {
    const sneaky: FloorDraft = { ...routes.solution, code: { pad: "x", users: "y" } };
    expect(codeOf(routes, sneaky)).toEqual({ pad: "x" });
    expect(codeOf(firstGate, { pieces: [], code: { pad: "x" } })).toEqual({});
  });

  it("stops at code that lacks its function: nothing else is judged", () => {
    const verdict = check(routes, { ...routes.starter, code: { pad: "function rout() {}" } });
    expect(verdict).toEqual({
      passed: false,
      checks: [false],
      problems: [{ kind: "code", node: "pad", error: { kind: "missing", name: "route" } }],
      progress: 0,
      rps: null,
    });
  });

  it("puts a thrown error into the sandbox's words", () => {
    const messages = sandboxMessages.en;
    expect(describeFault({ kind: "missing", name: "route" }, messages)).toContain("“route”");
    expect(
      describeFault(
        {
          kind: "thrown",
          name: "TypeError",
          message: "Cannot read properties of undefined (reading 'path')",
        },
        messages,
      ),
    ).toContain("“path”");
  });
});

// Mission 4: a guard before a gate that sends /admin to the admin's desk.
const guards = mission({
  blueprint: {
    cols: 5,
    rows: 2,
    fixtures: [
      { id: DOCK, kind: "dock", col: 0, row: 0 },
      {
        id: "gate",
        kind: "gate",
        col: 2,
        row: 0,
        settings: {
          functions: [],
          routes: [
            { method: "GET", path: "/admin", to: "admin" },
            { method: "GET", path: "/shop", to: "shop" },
          ],
        },
      },
      {
        id: "admin",
        kind: "desk",
        col: 4,
        row: 0,
        name: "admin",
        settings: { functions: [], body: "secrets" },
      },
      {
        id: "shop",
        kind: "desk",
        col: 4,
        row: 1,
        name: "shop",
        settings: { functions: [], body: "tea" },
      },
    ],
    pads: [{ id: "pad", col: 1, row: 0, accepts: ["guard"] }],
    belts: [
      [DOCK, "pad"],
      ["pad", "gate"],
      ["gate", "admin"],
      ["gate", "shop"],
    ],
    tray: ["guard"],
    needs: { guard: 1 },
  },
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: every(2, [
        { client: USERS[0], path: "/shop", headers: customer(USERS[0]) },
        { client: USERS[1], path: "/shop" },
        { client: USERS[2], path: "/admin", headers: customer(USERS[2]) },
        { client: USERS[3], path: "/admin" },
        { client: ADMIN, path: "/admin", headers: headersFor(ADMIN, "admin") },
        { client: USERS[4], path: "/admin", headers: customer(USERS[4]) },
      ]),
    },
  },
  edits: ["pad"],
  starter: { pieces: [], code: { pad: "function authorize(request) {\n  return true;\n}" } },
  solution: {
    pieces: [{ pad: "pad", kind: "guard" }],
    code: {
      pad: `function authorize(request) {
  if (!request.headers.token) return 401;
  if (request.path.startsWith("/admin") && request.headers.role !== "admin") return 403;
  return true;
}`,
    },
  },
  rules: [
    { kind: "floor" },
    { kind: "status", where: { role: "none" }, status: 401 },
    { kind: "status", where: { path: "/admin", role: "customer" }, status: 403 },
    { kind: "never", where: { role: "customer" }, reaches: "admin" },
  ],
});

describe("a guard", () => {
  it("passes the solution", () => {
    expect(check(guards, guards.solution).passed).toBe(true);
  });

  it("asks for the guard on its pad, then for each rule it lets through", () => {
    const missing = check(guards, guards.starter);
    expect(missing.problems.at(0)).toEqual({
      kind: "layout",
      problem: { kind: "needs", machine: "guard", count: 1, placed: 0 },
    });
    const open = check(guards, { pieces: guards.solution.pieces, code: guards.starter.code });
    expect(open.checks).toEqual([true, false, false, false]);
    expect(open.problems.at(-1)).toMatchObject({
      kind: "leak",
      rule: 3,
      reaches: "admin",
      count: 2,
    });
  });

  it("tells a guard that checks the token but not the role", () => {
    const tokens = `function authorize(request) {
  if (!request.headers.token) return 401;
  return true;
}`;
    const verdict = check(guards, { pieces: guards.solution.pieces, code: { pad: tokens } });
    expect(verdict.checks).toEqual([true, true, false, false]);
  });

  it("matches requests by method, path, role and bot", () => {
    const [request] = requests([
      {
        tick: 0,
        client: "172.16.6.6",
        method: "POST",
        path: "/orders/5",
        headers: customer("172.16.6.6"),
      },
    ]);
    expect(isMatch(request, undefined)).toBe(true);
    expect(
      isMatch(request, { method: "POST", path: "/orders/:id", role: "customer", bot: true }),
    ).toBe(true);
    expect(isMatch(request, { method: "GET" })).toBe(false);
    expect(isMatch(request, { path: "/orders" })).toBe(false);
    expect(isMatch(request, { role: "none" })).toBe(false);
    expect(isMatch(request, { bot: false })).toBe(false);
  });
});

// Missions 9 and 10: a cache shelf before a rack of prices.
const shelf: Blueprint = {
  cols: 4,
  rows: 1,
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
  pads: [{ id: "pad", col: 1, row: 0, accepts: ["cache"] }],
  belts: [
    [DOCK, "pad"],
    ["pad", "rack"],
  ],
  tray: ["cache"],
};
const noCache = "function handle(request, cache, db) {\n  return db.get(request.path);\n}";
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
const cacheMission = mission({
  blueprint: shelf,
  shift: {
    traffic: {
      kind: "generated",
      spec: {
        seed: 5,
        seconds: 4,
        rps: 10,
        mix: [{ path: "/menu" }, { path: "/prices/tea" }, { path: "/prices/cake" }],
      },
    },
  },
  edits: ["pad"],
  starter: { pieces: [{ pad: "pad", kind: "cache" }], code: { pad: noCache } },
  solution: { pieces: [{ pad: "pad", kind: "cache" }], code: { pad: withCache } },
  rules: [
    { kind: "floor" },
    { kind: "reference" },
    { kind: "meanMs", atMost: 600 },
    { kind: "queries", atMost: 6 },
  ],
});

describe("a cache", () => {
  it("passes the shelf, and calls the rack alone slow, with its queries", () => {
    expect(check(cacheMission, cacheMission.solution).passed).toBe(true);
    const verdict = check(cacheMission, cacheMission.starter);
    expect(verdict.checks).toEqual([true, true, false, false]);
    const requestsCount = trafficOf(cacheMission.shift).length;
    expect(verdict.problems).toEqual([
      expect.objectContaining({
        kind: "slow",
        rule: 2,
        measure: "mean",
        atMost: 600,
        queries: requestsCount,
      }),
      { kind: "queries", rule: 3, count: requestsCount, atMost: 6, requests: requestsCount },
    ]);
    const slow = verdict.problems[0];
    expect(slow.kind === "slow" ? slow.ms : 0).toBeGreaterThan(5000);
  });

  it("tells stale answers after a price change, and passes once the write deletes the key", () => {
    const invalidate = mission({
      blueprint: shelf,
      shift: {
        traffic: {
          kind: "arrivals",
          arrivals: [
            { tick: 0, client: USERS[0], path: "/prices/tea" },
            { tick: 2, client: USERS[1], path: "/prices/tea" },
            { tick: 5, client: ADMIN, method: "POST", path: "/prices/tea", body: 9 },
            { tick: 10, client: USERS[1], path: "/prices/tea" },
            { tick: 12, client: USERS[2], path: "/prices/tea" },
          ],
        },
      },
      edits: ["pad"],
      starter: cacheMission.solution,
      solution: { pieces: [{ pad: "pad", kind: "cache" }], code: { pad: invalidating } },
      rules: [{ kind: "reference" }, { kind: "fresh" }],
    });
    expect(check(invalidate, invalidate.solution).passed).toBe(true);
    const verdict = check(invalidate, invalidate.starter);
    expect(verdict.checks).toEqual([false, false]);
    expect(verdict.problems.at(1)).toMatchObject({
      kind: "stale",
      rule: 1,
      count: 2,
      examples: [
        { path: "/prices/tea", body: "8" },
        { path: "/prices/tea", body: "8" },
      ],
    });
  });
});

// Mission 11 with a load slider: a queue belt before three workers, checked at two rates.
const queue = mission({
  blueprint: {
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
  },
  shift: {
    traffic: {
      kind: "generated",
      spec: { seed: 11, seconds: 3, rps: 10, mix: [{ path: "/order" }] },
    },
    load: { min: 5, max: 30, step: 5, checkAt: [10, 20] },
  },
  starter: { pieces: [{ pad: "q", kind: "queue" }] },
  solution: {
    pieces: [
      { pad: "q", kind: "queue" },
      { pad: "w1", kind: "worker" },
      { pad: "w2", kind: "worker" },
      { pad: "w3", kind: "worker" },
    ],
    values: { q: { capacity: 30 } },
  },
  rules: [{ kind: "floor" }, { kind: "dropped", atMost: 0 }, { kind: "p95Ms", atMost: 1500 }],
});

describe("a load mission", () => {
  it("passes when the queue is long enough at every rate", () => {
    expect(check(queue, queue.solution).passed).toBe(true);
  });

  it("fails at the rate where a short queue drops, and says where", () => {
    const short: FloorDraft = { ...queue.solution, values: { q: { capacity: 2 } } };
    const trials = trialsOf(queue, short);
    expect(trials.map((trial) => trial.rps)).toEqual([10, 20]);
    const verdict = judgeFloor(queue, trials);
    expect(verdict.checks[1]).toBe(false);
    expect(verdict.rps).toBe(20);
    const dropped = verdict.problems.find((problem) => problem.kind === "dropped");
    expect(dropped).toMatchObject({ kind: "dropped", rule: 1, atMost: 0 });
    expect(dropped?.kind === "dropped" ? dropped.drops : []).toEqual([
      { node: "q", cause: "full", count: dropped?.kind === "dropped" ? dropped.count : -1 },
    ]);
  });

  it("asks for workers within the budget", () => {
    const greedy: FloorDraft = {
      pieces: [
        { pad: "q", kind: "queue" },
        { pad: "w1", kind: "worker" },
        { pad: "w9", kind: "worker" },
      ],
    };
    const verdict = check(queue, greedy);
    expect(verdict.problems.at(0)).toEqual({
      kind: "layout",
      problem: { kind: "unknownPad", pad: "w9" },
    });
  });

  it("plays a shift at the slider's rate", () => {
    const slow = playShift(queue, queue.solution, { rps: 5 });
    const fast = playShift(queue, queue.solution, { rps: 30 });
    expect(slow.rps).toBe(5);
    expect(fast.traffic.length).toBeGreaterThan(3 * slow.traffic.length);
  });
});

// Mission 15: a balancer that must survive each server going down.
const chaos = mission({
  blueprint: {
    cols: 4,
    rows: 3,
    fixtures: [{ id: DOCK, kind: "dock", col: 0, row: 1 }],
    pads: [
      { id: "b", col: 1, row: 1, accepts: ["balancer"] },
      { id: "s1", col: 3, row: 0, accepts: ["worker"] },
      { id: "s2", col: 3, row: 1, accepts: ["worker"] },
      { id: "s3", col: 3, row: 2, accepts: ["replica"], settings: { ticks: 6 } },
    ],
    belts: [
      [DOCK, "b"],
      ["b", "s1"],
      ["b", "s2"],
      ["b", "s3"],
    ],
    tray: ["balancer", "worker", "replica"],
    needs: { replica: 1 },
  },
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: Array.from({ length: 40 }, (_, n) => ({
        tick: 2 * n,
        client: USERS[n % USERS.length],
        path: "/menu",
      })),
    },
  },
  edits: ["b"],
  starter: {
    pieces: [
      { pad: "b", kind: "balancer" },
      { pad: "s1", kind: "worker" },
      { pad: "s2", kind: "worker" },
    ],
    code: {
      b: `function pick(servers, request) {
  let best = 0;
  for (let i = 1; i < servers.length; i++) {
    if (servers[i].waiting < servers[best].waiting) best = i;
  }
  return best;
}`,
    },
  },
  solution: {
    pieces: [
      { pad: "b", kind: "balancer" },
      { pad: "s1", kind: "worker" },
      { pad: "s2", kind: "worker" },
      { pad: "s3", kind: "replica" },
    ],
    code: {
      b: `function pick(servers, request) {
  let best = -1;
  for (let i = 0; i < servers.length; i++) {
    if (servers[i].down) continue;
    if (best < 0 || servers[i].waiting < servers[best].waiting) best = i;
  }
  return best;
}`,
    },
  },
  rules: [
    { kind: "floor" },
    { kind: "survives", nodes: ["s1", "s2", "s3"], fromTick: 10, atLeast: 90 },
  ],
});

describe("surviving each failure", () => {
  it("runs the shift once per node down, and passes a pick that skips the dead", () => {
    const trials = trialsOf(chaos, chaos.solution);
    expect(trials[0]?.survivals.map((survival) => survival.node)).toEqual(["s1", "s2", "s3"]);
    expect(judgeFloor(chaos, trials).passed).toBe(true);
  });

  it("names the first server whose fall the floor does not survive", () => {
    const blind: FloorDraft = { pieces: chaos.solution.pieces, code: chaos.starter.code };
    const verdict = check(chaos, blind);
    expect(verdict.checks).toEqual([true, false]);
    expect(verdict.problems).toEqual([
      expect.objectContaining({ kind: "fell", rule: 1, node: "s1", of: 40, atLeast: 90 }),
    ]);
  });
});

// Mission 14: a desk that charges a flaky supplier.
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
const pay = mission({
  blueprint: {
    cols: 3,
    rows: 1,
    fixtures: [
      { id: DOCK, kind: "dock", col: 0, row: 0 },
      { id: "desk", kind: "desk", col: 2, row: 0, settings: { functions: ["send"] } },
    ],
    pads: [],
    belts: [[DOCK, "desk"]],
    tray: [],
  },
  shift: {
    traffic: {
      kind: "generated",
      spec: {
        seed: 9,
        seconds: 10,
        rps: 3,
        mix: [{ method: "POST", path: "/pay", pay: true }],
        doubleClick: 0.3,
      },
    },
    supplier: { seed: 4, busy: 0.3, lost: 0.15 },
  },
  edits: ["desk"],
  starter: {
    pieces: [],
    code: {
      desk: "function send(order, supplier) {\n  return supplier.charge(order.id, order.amount);\n}",
    },
  },
  solution: { pieces: [], code: { desk: retryWithKey } },
  rules: [{ kind: "allPaid" }, { kind: "chargedOnce" }, { kind: "calls", atMost: 10 }],
});

describe("payments", () => {
  it("passes a retry with the idempotency key", () => {
    expect(check(pay, pay.solution).passed).toBe(true);
  });

  it("leaves orders unpaid without a retry, and charges twice without the key either way", () => {
    const once = check(pay, pay.starter);
    // A double click charges twice even without a retry: the key is what tells the two apart.
    expect(once.checks).toEqual([false, false, true]);
    expect(once.problems[0]).toMatchObject({ kind: "unpaid", rule: 0 });
    const blind = check(pay, { pieces: [], code: { desk: retry } });
    expect(blind.checks).toEqual([true, false, true]);
    const [problem] = blind.problems;
    expect(problem).toMatchObject({ kind: "doubleCharge", rule: 1 });
    expect(problem.kind === "doubleCharge" ? problem.orders : []).toHaveLength(EXAMPLES);
  });

  it("counts the calls of each payment, not of each order", () => {
    const greedy = `function send(order, supplier) {
  let receipt = "";
  for (let i = 0; i < 12; i++) {
    try { receipt = supplier.charge(order.id, order.amount, order.key); } catch (e) {}
  }
  return receipt;
}`;
    const verdict = check(pay, { pieces: [], code: { desk: greedy } });
    expect(verdict.checks).toEqual([true, true, false]);
    expect(verdict.problems).toEqual([{ kind: "calls", rule: 2, most: 12, atMost: 10 }]);
  });
});

// The boss's "0 oversold" and "customers served": a desk that sells from a rack of stock.
const shop = (respond: string, rules: readonly FloorRule[]) =>
  mission({
    blueprint: {
      cols: 3,
      rows: 1,
      fixtures: [
        { id: DOCK, kind: "dock", col: 0, row: 0 },
        { id: "desk", kind: "desk", col: 1, row: 0 },
        {
          id: "rack",
          kind: "rack",
          col: 2,
          row: 0,
          settings: { data: { "/stock/lamp": 2, "/stock/rug": 5 } },
        },
      ],
      pads: [],
      belts: [
        [DOCK, "desk"],
        ["desk", "rack"],
      ],
      tray: [],
    },
    shift: {
      traffic: {
        kind: "arrivals",
        arrivals: every(3, [
          { client: USERS[0], method: "POST", path: "/buy/lamp" },
          { client: USERS[1], method: "POST", path: "/buy/lamp" },
          { client: USERS[2], method: "POST", path: "/buy/lamp" },
          { client: "172.16.6.6", method: "POST", path: "/buy/lamp" },
        ]),
      },
    },
    edits: ["desk"],
    starter: { pieces: [], code: { desk: respond } },
    solution: { pieces: [], code: { desk: respond } },
    rules,
  });
const naiveSale = `function respond(request, db) {
  const key = "/stock/" + request.path.split("/")[2];
  db.set(key, db.get(key) - 1);
  return { status: 200, body: "sold" };
}`;
const checkedSale = `function respond(request, db) {
  const key = "/stock/" + request.path.split("/")[2];
  const left = db.get(key);
  if (left <= 0) return { status: 409, body: "sold out" };
  db.set(key, left - 1);
  return { status: 200, body: "sold" };
}`;

describe("stock", () => {
  const rules: FloorRule[] = [
    { kind: "stock", rack: "rack", prefix: "/stock/" },
    { kind: "served", where: { bot: false }, atLeast: 60 },
  ];

  it("tells the key that went below zero", () => {
    const verdict = check(shop(naiveSale, rules), { pieces: [] });
    expect(verdict.checks).toEqual([false, true]);
    expect(verdict.problems).toEqual([
      { kind: "oversold", rule: 0, rack: "rack", key: "/stock/lamp", value: -2 },
    ]);
  });

  it("judges the share of the customers served, leaving the bots out", () => {
    const verdict = check(shop(checkedSale, rules), { pieces: [] });
    expect(verdict.checks).toEqual([true, true]);
    const strict = check(
      shop(checkedSale, [{ kind: "served", where: { bot: false }, atLeast: 70 }]),
      {
        pieces: [],
      },
    );
    expect(strict.problems).toEqual([
      expect.objectContaining({ kind: "served", rule: 0, ok: 2, of: 3, atLeast: 70, more: 0 }),
    ]);
    expect(strict.progress).toBe(95);
  });

  it("fails a stock rule on a rack the floor does not have", () => {
    const verdict = check(shop(checkedSale, [{ kind: "stock", rack: "shelf", prefix: "/" }]), {
      pieces: [],
    });
    expect(verdict.checks).toEqual([false]);
  });
});

describe("summarize", () => {
  it("counts the answers by class, the drops by machine and the customers", () => {
    const run = playShift(
      queue,
      { ...queue.solution, values: { q: { capacity: 2 } } },
      { rps: 20 },
    ).run;
    const summary = summarize(run);
    expect(summary.total).toBe(run.packets.length);
    expect(summary.ok + summary.clientErrors + summary.serverErrors).toBe(summary.total);
    expect(summary.dropped).toBe(summary.drops.reduce((sum, drop) => sum + drop.count, 0));
    expect(summary.dropped).toBeGreaterThan(0);
    expect(summary.users).toBe(summary.total);
    expect(summary.p95Ms).toBeGreaterThanOrEqual(summary.meanMs);
  });

  it("takes the p95 by the nearest rank", () => {
    expect(percentile([], 95)).toBe(0);
    expect(percentile([300], 95)).toBe(300);
    const hundred = Array.from({ length: 100 }, (_, n) => 100 - n);
    expect(percentile(hundred, 95)).toBe(95);
    expect(percentile(hundred, 100)).toBe(100);
    expect(percentile([1, 2, 3, 4], 50)).toBe(2);
  });
});

describe("the verdicts of SQL", () => {
  const rack: SqlMission = {
    id: "warehouse-index",
    world: "rush",
    kind: "sql",
    keyLines: [],
    setup: "",
    starter: "",
    solution: "",
    probe: "SELECT 1",
    rules: [{ kind: "plan", table: "orders" }, { kind: "result" }],
  };
  const result = (checks: boolean[], passed: boolean): RackResult => ({
    outcome: {
      passed,
      results: [{ name: "result", passed, ...(passed ? {} : { message: "rows differ" }) }],
      logs: [],
    },
    checks,
    plan: [{ table: "orders", how: "scan", index: null, rows: 60, detail: "SCAN orders" }],
    planOf: "probe",
  });

  it("turns a scan into a problem, and a wrong result into the sandbox's sentence", () => {
    expect(judgeRack(rack, result([false, true], true))).toEqual({
      passed: false,
      checks: [false, true],
      problems: [{ kind: "scan", rule: 0, table: "orders", detail: "SCAN orders" }],
      progress: 50,
    });
    expect(judgeRack(rack, result([true, false], false)).problems).toEqual([
      { kind: "sql", message: "rows differ" },
    ]);
    expect(judgeRack(rack, result([true, true], true)).passed).toBe(true);
  });

  it("names the race's broken rule with the order that broke it", () => {
    const race: RaceMission = {
      id: "warehouse-transaction",
      world: "reliability",
      kind: "race",
      keyLines: [],
      setup: "",
      starter: "",
      solution: "",
      robots: [{ robot: 1 }, { robot: 2 }],
      rules: [
        { kind: "sequential", query: "SELECT 1" },
        { kind: "invariant", query: "SELECT 1" },
      ],
    };
    const base: RaceResult = {
      error: null,
      units: 2,
      orders: 6,
      tried: 2,
      checks: [true, false],
      sequential: null,
      shown: { order: [0, 1, 0, 1], steps: [], tables: [], held: [null, false] },
    };
    expect(judgeRace(race, base)).toEqual({
      passed: false,
      checks: [true, false],
      problems: [{ kind: "interleaving", rule: 1, order: [0, 1, 0, 1] }],
      progress: 50,
    });
    expect(judgeRace(race, { ...base, checks: [false, true] }).problems).toEqual([
      { kind: "sequential", rule: 0 },
    ]);
    expect(
      judgeRace(race, { ...base, error: { kind: "unclosed" }, checks: [false, false] }),
    ).toEqual({
      passed: false,
      checks: [false, false],
      problems: [{ kind: "race", error: { kind: "unclosed" } }],
      progress: 0,
    });
  });
});
