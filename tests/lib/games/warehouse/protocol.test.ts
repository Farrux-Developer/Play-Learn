// What the warehouse worker answers, without the worker: a shift as typed arrays for the timeline,
// a check with its verdict and the run it speaks of, and the SQL requests with the real sql.js.

import initSqlJs, { type SqlJsStatic } from "sql.js";
import { beforeAll, describe, expect, it } from "vitest";
import type { RaceMission, SqlMission } from "@/content/warehouse-schema";
import { type Blueprint, DOCK, floorOf } from "@/lib/games/warehouse/layout";
import { answerFloor, answerSql } from "@/lib/games/warehouse/protocol";
import { type FloorMission, trafficOf } from "@/lib/games/warehouse/shift";
import { simulate } from "@/lib/games/warehouse/simulate";
import { causes, methods, stopsOf, timelineOf } from "@/lib/games/warehouse/timeline";
import { sandboxMessages } from "@/tests/helpers/messages";

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

// A balancer over two servers, the second slow, at a rate the load slider sets.
const blueprint: Blueprint = {
  cols: 4,
  rows: 2,
  fixtures: [{ id: DOCK, kind: "dock", col: 0, row: 0 }],
  pads: [
    { id: "b", col: 1, row: 0, accepts: ["balancer"] },
    { id: "s1", col: 3, row: 0, accepts: ["worker"] },
    { id: "s2", col: 3, row: 1, accepts: ["worker"], settings: { ticks: 6 } },
  ],
  belts: [
    [DOCK, "b"],
    ["b", "s1"],
    ["b", "s2"],
  ],
  tray: ["balancer", "worker"],
};
const pieces = [
  { pad: "b", kind: "balancer" as const },
  { pad: "s1", kind: "worker" as const },
  { pad: "s2", kind: "worker" as const },
];
const leastWaiting = `function pick(servers) {
  let best = 0;
  for (let i = 1; i < servers.length; i++) {
    if (servers[i].waiting < servers[best].waiting) best = i;
  }
  return best;
}`;
const mission: FloorMission = {
  id: "warehouse-balance",
  world: "rush",
  kind: "code",
  keyLines: [],
  blueprint,
  shift: {
    traffic: {
      kind: "generated",
      spec: {
        seed: 2,
        seconds: 4,
        rps: 4,
        mix: [{ path: "/menu" }, { method: "POST", path: "/order" }],
      },
    },
    load: { min: 2, max: 20, step: 2, checkAt: [4, 8] },
  },
  edits: ["b"],
  starter: { pieces, code: { b: "function pick() {\n  return 0;\n}" } },
  solution: { pieces, code: { b: leastWaiting } },
  rules: [{ kind: "dropped", atMost: 0 }],
};

describe("the timeline", () => {
  const run = simulate({
    floor: floorOf(blueprint, pieces),
    code: { b: leastWaiting },
    traffic: trafficOf(mission.shift, 8),
  });
  const timeline = timelineOf(run);

  it("keeps every parcel and every stop of the run, as typed arrays", () => {
    expect(timeline.count).toBe(run.packets.length);
    expect(timeline.arrival).toBeInstanceOf(Uint32Array);
    expect(timeline.first).toHaveLength(run.packets.length + 1);
    run.packets.forEach((packet, index) => {
      expect(stopsOf(timeline, index)).toEqual(packet.trail);
      expect(timeline.status[index]).toBe(packet.status);
      expect(causes[timeline.cause[index] ?? -1]).toBe(packet.cause);
      expect(methods[timeline.method[index] ?? -1]).toBe(packet.method);
      expect(timeline.nodes[timeline.at[index] ?? -1]).toBe(packet.at);
      expect(timeline.finish[index]).toBe(packet.finish);
      expect(timeline.user[index]).toBe(packet.user ? 1 : 0);
    });
    expect(timeline.stopNode).toHaveLength(
      run.packets.reduce((sum, packet) => sum + packet.trail.length, 0),
    );
    expect(timeline.meters).toBe(run.meters);
    expect(timeline.end).toBe(run.end);
  });
});

describe("answerFloor", () => {
  it("plays a shift at the slider's rate with a plug pulled", () => {
    const response = answerFloor({
      kind: "shift",
      mission,
      draft: mission.solution,
      rps: 8,
      failures: [{ node: "s2", fromTick: 5 }],
    });
    if (response.kind !== "shift") throw new Error(response.kind);
    const { shift } = response;
    expect(shift.rps).toBe(8);
    expect(shift.layout).toEqual([]);
    expect(shift.error).toBeNull();
    expect(shift.summary.total).toBe(shift.timeline.count);
    expect(shift.summary.drops.some((drop) => drop.node === "s2" && drop.cause === "down")).toBe(
      true,
    );
  });

  it("checks at every rate and plays the run of the rate that failed", () => {
    const response = answerFloor({ kind: "check", mission, draft: mission.starter });
    if (response.kind !== "check") throw new Error(response.kind);
    expect(response.verdict.passed).toBe(false);
    expect(response.verdict.rps).toBe(4);
    expect(response.shift.rps).toBe(4);
    const solved = answerFloor({ kind: "check", mission, draft: mission.solution });
    expect(solved.kind === "check" && solved.verdict.passed).toBe(true);
  });

  it("sends back what can cross to the page", () => {
    const response = answerFloor({ kind: "check", mission, draft: mission.solution });
    expect(structuredClone(response)).toEqual(response);
  });
});

describe("answerSql", () => {
  it("answers a rack mission with its verdict and the robot's walk", () => {
    const rack: SqlMission = {
      id: "warehouse-select",
      world: "racks",
      kind: "sql",
      keyLines: [],
      setup:
        "CREATE TABLE boxes (id INTEGER PRIMARY KEY, shelf TEXT);\nINSERT INTO boxes VALUES (1, 'a'), (2, 'b'), (3, 'a');",
      starter: "SELECT * FROM boxes;",
      solution: "SELECT id FROM boxes WHERE shelf = 'a' ORDER BY id;",
      ordered: true,
      rules: [{ kind: "result" }],
    };
    const response = answerSql(SQL, {
      kind: "sql",
      mission: rack,
      source: rack.solution,
      messages: sandboxMessages.en,
    });
    if (response.kind !== "sql") throw new Error(response.kind);
    expect(response.verdict).toEqual({ passed: true, checks: [true], problems: [], progress: 100 });
    expect(response.result.plan).toMatchObject([{ table: "boxes", how: "scan", rows: 3 }]);
  });

  it("answers the race with the order that oversold", () => {
    const race: RaceMission = {
      id: "warehouse-transaction",
      world: "reliability",
      kind: "race",
      keyLines: [],
      setup:
        "CREATE TABLE stock (qty INTEGER);\nINSERT INTO stock VALUES (1);\nCREATE TABLE seen (robot INTEGER, qty INTEGER);",
      starter: "",
      solution: "UPDATE stock SET qty = qty - 1 WHERE qty > 0;",
      robots: [{ robot: 1 }, { robot: 2 }],
      rules: [{ kind: "invariant", query: "SELECT qty >= 0 FROM stock" }],
    };
    const naive = `INSERT INTO seen SELECT :robot, qty FROM stock;
UPDATE stock SET qty = qty - 1 WHERE (SELECT qty FROM seen WHERE robot = :robot) > 0;`;
    const response = answerSql(SQL, { kind: "race", mission: race, source: naive });
    if (response.kind !== "race") throw new Error(response.kind);
    expect(response.verdict.problems).toEqual([
      { kind: "interleaving", rule: 0, order: [0, 1, 0, 1] },
    ]);
    const fixed = answerSql(SQL, { kind: "race", mission: race, source: race.solution });
    expect(fixed.kind === "race" && fixed.verdict.passed).toBe(true);
  });
});
