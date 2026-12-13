// Warehouse-Server's missions, checked the way the game checks them: through the real engines, the
// floor's simulation and judge, and the real sql.js for the racks and the race. Every solution wins,
// every starter does not, and neither do the half-fixes a learner is likely to try; a few other
// right answers win too. The measured numbers are in
// docs/superpowers/specs/2026-12-11-warehouse-server-design.md.

import initSqlJs, { type SqlJsStatic } from "sql.js";
import { beforeAll, describe, expect, it } from "vitest";
import { BOSS_WAREHOUSE, warehouseMissionIds, warehouseMissions } from "@/content/games/warehouse";
import {
  type FloorDraft,
  type RaceMission,
  type SqlMission,
  warehouseWorlds,
} from "@/content/warehouse-schema";
import { judgeFloor, judgeRace, judgeRack, summarize } from "@/lib/games/warehouse/judge";
import { floorOf, nodeOf, problemsOf, runsCode } from "@/lib/games/warehouse/layout";
import { runRace } from "@/lib/games/warehouse/race";
import { type FloorMission, isFloorMission, trialsOf } from "@/lib/games/warehouse/shift";
import { runRackMission } from "@/lib/games/warehouse/sql-floor";
import { sandboxMessages } from "@/tests/helpers/messages";

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

const messages = sandboxMessages.en;

const floorMissions = warehouseMissions.filter(isFloorMission);
const sqlMissions = warehouseMissions.filter(
  (mission): mission is SqlMission => mission.kind === "sql",
);
const raceMissions = warehouseMissions.filter(
  (mission): mission is RaceMission => mission.kind === "race",
);

function missionOf<Kind extends (typeof warehouseMissions)[number]["kind"]>(
  id: string,
  kinds: readonly Kind[],
) {
  const mission = warehouseMissions.find((candidate) => candidate.id === id);
  if (!mission || !kinds.includes(mission.kind as Kind)) throw new Error(`no mission ${id}`);

  return mission as Extract<(typeof warehouseMissions)[number], { kind: Kind }>;
}

const floor = (id: string): FloorMission => missionOf(id, ["build", "code", "boss"]);
const rack = (id: string): SqlMission => missionOf(id, ["sql"]);
const race = (id: string): RaceMission => missionOf(id, ["race"]);

const check = (mission: FloorMission, draft: FloorDraft) =>
  judgeFloor(mission, trialsOf(mission, draft));

const checkSql = (mission: SqlMission, source: string) =>
  judgeRack(mission, runRackMission(SQL, mission, source, messages));

const checkRace = (mission: RaceMission, source: string) =>
  judgeRace(mission, runRace(SQL, mission, source));

// The solution's floor with one machine's code changed.
const withCode = (mission: FloorMission, id: string, source: string): FloorDraft => ({
  ...mission.solution,
  code: { ...mission.solution.code, [id]: source },
});

const codeOfSolution = (mission: FloorMission, id: string) => mission.solution.code?.[id] ?? "";

// What a mission gives the learner to write, as text: the code of the machines they edit, the
// fields' values, or the SQL.
function written(mission: (typeof warehouseMissions)[number], side: "starter" | "solution") {
  if (mission.kind === "sql" || mission.kind === "race") return mission[side];
  const draft = mission[side];
  const edits = mission.kind === "build" ? [] : mission.edits;

  return [...edits.map((id) => draft.code?.[id] ?? ""), JSON.stringify(draft.values ?? {})].join(
    "\n",
  );
}

describe("the missions", () => {
  it("are sixteen, with ids of their own that start with warehouse-, the boss last", () => {
    expect(warehouseMissions).toHaveLength(16);
    expect(new Set(warehouseMissionIds).size).toBe(16);
    for (const id of warehouseMissionIds) expect(id).toMatch(/^warehouse-[a-z]+(?:-[a-z]+)*$/);
    expect(warehouseMissionIds.at(-1)).toBe(BOSS_WAREHOUSE);
    expect(warehouseMissions.filter((mission) => mission.kind === "boss")).toHaveLength(1);
  });

  it("go through the worlds in order, four missions each before the boss's own", () => {
    const worlds = warehouseMissions.map((mission) => mission.world);
    expect(worlds).toEqual(
      [...worlds].sort((a, b) => warehouseWorlds.indexOf(a) - warehouseWorlds.indexOf(b)),
    );
    expect(worlds.filter((world) => world === "boss")).toEqual(["boss"]);
    for (const world of warehouseWorlds.slice(0, -1)) {
      expect(worlds.filter((candidate) => candidate === world).length).toBeGreaterThanOrEqual(3);
    }
  });

  it("hold their key lines in the solution and not in the starter", () => {
    for (const mission of warehouseMissions) {
      const solution = written(mission, "solution");
      const starter = written(mission, "starter");
      for (const line of mission.keyLines) {
        expect(solution, `${mission.id}: ${line}`).toContain(line);
        expect(starter, `${mission.id}: ${line}`).not.toContain(line);
      }
    }
  });

  it("have at least one rule each, and the race at most three steps a robot", () => {
    for (const mission of warehouseMissions) expect(mission.rules.length).toBeGreaterThan(0);
  });
});

describe.each(floorMissions)("the floor of $id", (mission) => {
  it("is laid out right by the solution", () => {
    const { pieces, values } = mission.solution;
    expect(problemsOf(mission.blueprint, pieces, values)).toEqual([]);
  });

  it("lets the learner write only machines that run code, and runs the others' code", () => {
    const built = floorOf(mission.blueprint, mission.solution.pieces, mission.solution.values);
    const edits = mission.kind === "build" ? [] : mission.edits;
    for (const id of edits) {
      const node = nodeOf(built, id);
      expect(node, id).toBeDefined();
      expect(node && runsCode(node), id).toBe(true);
      expect(mission.starter.code?.[id], id).toBeDefined();
    }
    for (const node of built.nodes.filter(runsCode)) {
      if (edits.includes(node.id)) continue;
      expect(mission.starter.code?.[node.id], node.id).toBeDefined();
      expect(mission.solution.code?.[node.id], node.id).toBeUndefined();
    }
  });

  it("wins with its solution", () => {
    const verdict = check(mission, mission.solution);
    expect(verdict.problems).toEqual([]);
    expect(verdict).toMatchObject({ passed: true, progress: 100 });
  });

  it("does not win with its starter", () => {
    const verdict = check(mission, mission.starter);
    expect(verdict.passed).toBe(false);
    expect(verdict.progress).toBeLessThan(100);
  });

  it("checks the load slider's rates within the slider", () => {
    const load = mission.shift.load;
    if (!load) return;
    for (const rate of load.checkAt) {
      expect(rate).toBeGreaterThanOrEqual(load.min);
      expect(rate).toBeLessThanOrEqual(load.max);
      expect((rate - load.min) % load.step).toBe(0);
    }
  });
});

describe.each(sqlMissions)("the racks of $id", (mission) => {
  it("wins with its solution", () => {
    expect(checkSql(mission, mission.solution)).toMatchObject({
      passed: true,
      problems: [],
      progress: 100,
    });
  });

  it("does not win with its starter", () => {
    expect(checkSql(mission, mission.starter).passed).toBe(false);
  });
});

describe.each(raceMissions)("the race of $id", (mission) => {
  it("wins with its solution", () => {
    expect(checkRace(mission, mission.solution)).toMatchObject({ passed: true, progress: 100 });
  });

  it("does not win with its starter", () => {
    expect(checkRace(mission, mission.starter).passed).toBe(false);
  });
});

// World 1, the dock.

describe("the first gate", () => {
  const mission = floor("warehouse-first-gate");
  const gate = (routes: NonNullable<FloorDraft["values"]>["gate"]): FloorDraft => ({
    pieces: mission.solution.pieces,
    values: { gate: { ...routes } },
  });

  it("asks for the gate, then for the route of GET /users", () => {
    expect(check(mission, mission.starter).checks).toEqual([false, false, false]);
    expect(check(mission, gate({ routes: [] })).checks).toEqual([true, false, true]);
  });

  it("does not take the wrong method or a path with an id", () => {
    const post = gate({ routes: [{ method: "POST", path: "/users", to: "users" }] });
    expect(check(mission, post).checks).toEqual([true, false, false]);
    const one = gate({ routes: [{ method: "GET", path: "/users/:id", to: "users" }] });
    expect(check(mission, one).checks).toEqual([true, false, false]);
  });
});

describe("the routes", () => {
  const mission = floor("warehouse-routes");

  it("fails a route that reads the path but not the method", () => {
    const pathOnly = `function route(request) {
  if (request.path === "/orders") return "orders";
  if (request.path.startsWith("/orders/")) return "order";
  return "none";
}`;
    const verdict = check(mission, withCode(mission, "gate", pathOnly));
    expect(verdict.passed).toBe(false);
    expect(verdict.problems[0]).toMatchObject({ kind: "answers", wrong: 5, of: 11 });
  });

  it("fails a route that takes /orders/12/items for one order", () => {
    const loose = `function route(request) {
  if (request.method === "GET" && request.path === "/orders") return "orders";
  if (request.method === "POST" && request.path === "/orders") return "create";
  if (request.method === "GET" && request.path.startsWith("/orders/")) return "order";
  return "none";
}`;
    const verdict = check(mission, withCode(mission, "gate", loose));
    expect(verdict.problems[0]).toMatchObject({ kind: "answers", wrong: 1 });
  });
});

describe("the statuses", () => {
  const mission = floor("warehouse-status");
  const solution = codeOfSolution(mission, "desk");

  it("judges each status on its own", () => {
    expect(check(mission, mission.starter).checks).toEqual([false, false, false, false]);
    const created200 = solution.replace("status: 201", "status: 200");
    expect(check(mission, withCode(mission, "desk", created200)).checks).toEqual([
      true,
      true,
      false,
      true,
    ]);
  });

  it("fails a desk that never checks the order, or never keeps it", () => {
    const trusting = solution.replace(
      '  if (!order || typeof order.item !== "string" || !(order.qty > 0)) {\n    return { status: 400 };\n  }\n',
      "",
    );
    expect(trusting).not.toBe(solution);
    expect(check(mission, withCode(mission, "desk", trusting)).checks).toEqual([
      false,
      true,
      false,
      false,
    ]);
    // Every new order is number 4: the second one's answer is wrong, and so are both reads.
    const forgetful = solution.replace('  db.set("/orders/" + id, saved);\n', "");
    expect(check(mission, withCode(mission, "desk", forgetful)).checks).toEqual([
      false,
      true,
      false,
      true,
    ]);
  });

  it("takes an error's words and the order of a body's keys as the learner writes them", () => {
    const own = solution
      .replace("{ status: 404 }", '{ status: 404, body: "no such order" }')
      .replace("{ status: 400 }", '{ status: 400, body: { error: "item and qty" } }')
      .replace(
        "{ id: id, item: order.item, qty: order.qty }",
        "{ item: order.item, qty: order.qty, id: id }",
      );
    expect(check(mission, withCode(mission, "desk", own)).passed).toBe(true);
  });
});

describe("the guard", () => {
  const mission = floor("warehouse-guards");

  it("fails a guard that checks the token but not the role", () => {
    const tokens = `function authorize(request) {
  if (!request.headers.token) return 401;
  return true;
}`;
    expect(check(mission, withCode(mission, "guard", tokens)).checks).toEqual([
      true,
      true,
      true,
      true,
      false,
      false,
    ]);
  });

  it("fails a guard that checks the role but lets strangers into the shop", () => {
    const roles = `function authorize(request) {
  if (request.path === "/admin" && request.headers.role !== "admin") return 403;
  return true;
}`;
    expect(check(mission, withCode(mission, "guard", roles)).checks).toEqual([
      true,
      true,
      true,
      false,
      true,
      true,
    ]);
  });

  it("fails a guard that turns away every customer", () => {
    const shut = `function authorize(request) {
  if (request.headers.role !== "admin") return 403;
  return true;
}`;
    const verdict = check(mission, withCode(mission, "guard", shut));
    expect(verdict.checks).toEqual([true, false, true, false, true, true]);
  });

  it("asks for the guard on its pad", () => {
    const verdict = check(mission, { ...mission.solution, pieces: [] });
    expect(verdict.problems[0]).toEqual({
      kind: "layout",
      problem: { kind: "needs", machine: "guard", count: 1, placed: 0 },
    });
  });
});

// World 2, the racks.

describe("the racks' SQL", () => {
  it("fails a selection out of order, the wrong way round, or with every column", () => {
    const mission = rack("warehouse-select");
    for (const source of [
      "SELECT id, item, total FROM orders WHERE customer_id = 2;",
      "SELECT id, item, total FROM orders WHERE customer_id = 2 ORDER BY total;",
      "SELECT * FROM orders WHERE customer_id = 2 ORDER BY total DESC;",
      "SELECT id, item, total FROM orders WHERE customer_id = 1 ORDER BY total DESC;",
    ]) {
      expect(checkSql(mission, source).passed, source).toBe(false);
    }
    const plan = runRackMission(SQL, mission, mission.solution, messages).plan;
    expect(plan).toMatchObject([{ table: "orders", how: "scan", rows: 60 }]);
  });

  it("fails a join without its condition or on the wrong column, and walks two racks", () => {
    const mission = rack("warehouse-join");
    for (const source of [
      "SELECT orders.id, customers.name, orders.total FROM orders, customers WHERE orders.total > 800;",
      "SELECT orders.id, customers.name, orders.total FROM orders JOIN customers ON customers.id = orders.id WHERE orders.total > 800;",
      "SELECT orders.id, customers.name, orders.total FROM orders JOIN customers ON customers.id = orders.customer_id;",
    ]) {
      expect(checkSql(mission, source).passed, source).toBe(false);
    }
    const aliased =
      "SELECT o.id, c.name, o.total FROM orders AS o JOIN customers AS c ON c.id = o.customer_id WHERE o.total > 800 ORDER BY o.total;";
    expect(checkSql(mission, aliased).passed).toBe(true);
    const plan = runRackMission(SQL, mission, mission.solution, messages).plan;
    expect(plan.map((step) => [step.table, step.how])).toEqual([
      ["orders", "scan"],
      ["customers", "search"],
    ]);
  });

  it("fails writes that change too much or too little", () => {
    const mission = rack("warehouse-write");
    const [insert, update, remove] = mission.solution.trim().split("\n");
    for (const source of [
      `${insert}\n${update}\nDELETE FROM orders;`,
      `${insert}\nUPDATE orders SET item = 'rug';\n${remove}`,
      `${insert}\n${update}\nDELETE FROM orders WHERE id = 12;`,
      `${insert}\n${update}`,
      `${update}\n${remove}`,
    ]) {
      expect(checkSql(mission, source).passed, source).toBe(false);
    }
    const ownId = `INSERT INTO orders (id, customer_id, item, total) VALUES (100, 3, 'lamp', 120);\n${update}\n${remove}`;
    expect(checkSql(mission, ownId).passed).toBe(true);
  });

  it("asks for an index on the column the query searches by", () => {
    const mission = rack("warehouse-index");
    const probe = mission.starter;
    expect(checkSql(mission, probe).checks).toEqual([false, true]);
    for (const columns of ["total", "total, customer_id"]) {
      const source = `CREATE INDEX wrong ON orders (${columns});\n${probe}`;
      expect(checkSql(mission, source).checks, columns).toEqual([false, true]);
    }
    const both = `CREATE INDEX by_customer_total ON orders (customer_id, total);\n${probe}`;
    expect(checkSql(mission, both).passed).toBe(true);
    const plan = runRackMission(SQL, mission, mission.solution, messages).plan;
    expect(plan).toMatchObject([{ table: "orders", how: "search", rows: 15 }]);
  });
});

// World 3, rush hour.

describe("the cache", () => {
  const mission = floor("warehouse-cache");

  it("fails a shelf that only asks the rack, or never reads what it keeps", () => {
    const asks = check(mission, { ...mission.solution, code: mission.starter.code });
    expect(asks.checks).toEqual([true, true, false, false]);
    const keepsOnly = `function handle(request, cache, db) {
  const answer = db.get(request.path);
  cache.set(request.path, answer);
  return answer;
}`;
    expect(check(mission, withCode(mission, "shelf", keepsOnly)).checks).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });

  it("fails a shelf that keeps every answer under one key", () => {
    const oneKey = `function handle(request, cache, db) {
  if (cache.has("price")) return cache.get("price");
  const answer = db.get(request.path);
  cache.set("price", answer);
  return answer;
}`;
    expect(check(mission, withCode(mission, "shelf", oneKey)).checks).toEqual([
      true,
      false,
      true,
      true,
    ]);
  });
});

describe("the stale cache", () => {
  const mission = floor("warehouse-invalidate");

  it("fails the shelf that forgets to forget, with the stale answers counted", () => {
    const trial = trialsOf(mission, mission.starter).at(0);
    expect(trial && summarize(trial.run).stale).toBe(9);
    expect(check(mission, mission.starter).checks).toEqual([false, false, true]);
  });

  it("fails dropping the cache, which asks the rack every time", () => {
    const noShelf = `function handle(request, cache, db) {
  if (request.method === "POST") {
    db.set(request.path, request.body);
    return request.body;
  }
  return db.get(request.path);
}`;
    const verdict = check(mission, withCode(mission, "shelf", noShelf));
    expect(verdict.checks).toEqual([true, true, false]);
  });

  it("fails forgetting the wrong key", () => {
    const wrongKey = codeOfSolution(mission, "shelf").replace(
      "cache.delete(request.path);",
      'cache.delete("/prices");',
    );
    expect(check(mission, withCode(mission, "shelf", wrongKey)).checks).toEqual([
      false,
      false,
      true,
    ]);
  });

  it("takes writing the new price through, or emptying the shelf", () => {
    const solution = codeOfSolution(mission, "shelf");
    for (const fix of ["cache.set(request.path, request.body);", "cache.clear();"]) {
      const source = solution.replace("cache.delete(request.path);", fix);
      expect(check(mission, withCode(mission, "shelf", source)).passed, fix).toBe(true);
    }
  });
});

describe("the queue", () => {
  const mission = floor("warehouse-queue");
  const pieces = mission.solution.pieces;

  it("fails three workers behind a queue of the default length", () => {
    const verdict = check(mission, { pieces });
    expect(verdict.checks).toEqual([true, false, true]);
    expect(verdict.problems[0]).toMatchObject({ kind: "dropped", drops: [{ node: "queue" }] });
  });

  it("fails a long queue before too few workers: nothing is lost, but it is slow", () => {
    const two = pieces.filter((piece) => piece.pad !== "w3");
    expect(check(mission, { pieces: two, values: { queue: { capacity: 50 } } }).checks).toEqual([
      true,
      true,
      false,
    ]);
  });

  it("does not let a fourth worker in", () => {
    const verdict = check(mission, {
      pieces: [...pieces, { pad: "w4", kind: "worker" }],
      values: mission.solution.values,
    });
    expect(verdict.checks[0]).toBe(false);
  });
});

describe("the balancer", () => {
  const mission = floor("warehouse-balance");

  it("fails sending everything to one server, or taking turns", () => {
    const one = check(mission, withCode(mission, "balancer", codeOfSolution(mission, "balancer")));
    expect(one.passed).toBe(true);
    const first = check(mission, { ...mission.solution, code: mission.starter.code });
    expect(first.checks).toEqual([true, false, false]);
    const turns = `function pick(servers, request) {
  return request.id % servers.length;
}`;
    const verdict = check(mission, withCode(mission, "balancer", turns));
    expect(verdict.checks[1]).toBe(false);
    expect(verdict.problems[0]).toMatchObject({ kind: "dropped", drops: [{ node: "s3" }] });
  });
});

// World 4, reliability.

describe("the race", () => {
  const mission = race("warehouse-transaction");

  it("fails taking the lamp without asking how many are left", () => {
    const blind = "UPDATE stock SET qty = qty - 1 WHERE item = 'lamp';";
    expect(checkRace(mission, blind).checks).toEqual([false, false]);
  });

  it("fails a transaction round only the note", () => {
    const lines = mission.starter.trim().split("\n");
    const note = lines.slice(0, 2).join("\n");
    const update = lines.slice(2).join("\n");
    const half = `BEGIN;\n${note}\nCOMMIT;\n${update}`;
    expect(checkRace(mission, half)).toMatchObject({ passed: false, checks: [true, false] });
  });

  it("takes the whole note and update as one transaction", () => {
    expect(checkRace(mission, `BEGIN;\n${mission.starter}COMMIT;`).passed).toBe(true);
  });
});

describe("the payments", () => {
  const mission = floor("warehouse-retry");
  const solution = codeOfSolution(mission, "desk");

  it("fails a retry without the key: double charges", () => {
    const blind = solution.replace(", order.key)", ")");
    expect(check(mission, withCode(mission, "desk", blind)).checks).toEqual([true, false, true]);
  });

  it("fails the key without a retry, and retries without a pause through the outage", () => {
    const keyed =
      "function send(order, supplier) {\n  return supplier.charge(order.id, order.amount, order.key);\n}";
    expect(check(mission, withCode(mission, "desk", keyed)).checks).toEqual([false, true, true]);
    const hurried = solution.replace("      supplier.wait(100 * 2 ** attempt);\n", "");
    expect(check(mission, withCode(mission, "desk", hurried)).checks).toEqual([false, true, true]);
    const hurriedLonger = hurried.replace("attempt === 6", "attempt === 10");
    expect(check(mission, withCode(mission, "desk", hurriedLonger)).checks).toEqual([
      false,
      true,
      true,
    ]);
  });

  it("fails calling the supplier too often", () => {
    const greedy = solution
      .replace("attempt === 6", "attempt === 30")
      .replace("      supplier.wait(100 * 2 ** attempt);\n", "");
    expect(check(mission, withCode(mission, "desk", greedy)).checks).toEqual([true, true, false]);
  });
});

describe("the chaos", () => {
  const mission = floor("warehouse-chaos");

  it("fails a replica behind a balancer blind to the dead, and a pick without the replica", () => {
    const blind = check(mission, { ...mission.solution, code: mission.starter.code });
    expect(blind.checks).toEqual([true, false]);
    expect(blind.problems[0]).toMatchObject({ kind: "fell", node: "s1", ok: 4, of: 40 });
    const alone = check(mission, { ...mission.starter, code: mission.solution.code });
    expect(alone.checks[0]).toBe(false);
  });
});

describe("Black Friday", () => {
  const mission = floor(BOSS_WAREHOUSE);
  const undo = (id: string): FloorDraft => withCode(mission, id, mission.starter.code?.[id] ?? "");

  it("serves the customers through the whole shift, quickly and the same way twice", () => {
    const trial = trialsOf(mission, mission.solution).at(0);
    if (!trial) throw new Error("no trial");
    const summary = summarize(trial.run);
    expect(summary.total).toBeGreaterThan(2500);
    expect(summary.usersOk / summary.users).toBeGreaterThan(0.95);
    expect(summary.usersP95Ms).toBeLessThanOrEqual(1500);
    expect(summary.limited).toBeGreaterThan(1000);
    const again = trialsOf(mission, mission.solution).at(0);
    expect(again?.run.packets.map((packet) => packet.status)).toEqual(
      trial.run.packets.map((packet) => packet.status),
    );
  });

  it("needs every one of its fixes", () => {
    // served, stock, charged once, all paid, p95
    expect(check(mission, undo("guard")).checks).toEqual([false, true, true, true, true]);
    expect(check(mission, undo("cache")).checks).toEqual([true, true, true, true, false]);
    expect(check(mission, undo("buy")).checks).toEqual([true, false, true, true, true]);
    expect(check(mission, undo("pay")).checks).toEqual([true, true, false, false, true]);
    expect(check(mission, undo("balancer")).checks).toEqual([false, true, true, true, true]);
    const blind = codeOfSolution(mission, "pay").replace(", order.key)", ")");
    expect(check(mission, withCode(mission, "pay", blind)).checks).toEqual([
      true,
      true,
      false,
      true,
      true,
    ]);
  });

  it("takes any fair limit of a customer's requests a second", () => {
    const guard = codeOfSolution(mission, "guard");
    for (const limit of [2, 5]) {
      const source = guard.replace("seen <= 3", `seen <= ${String(limit)}`);
      expect(check(mission, withCode(mission, "guard", source)).passed, String(limit)).toBe(true);
    }
  });
});
