// The floor: a blueprint and the learner's pieces become the machines and belts a shift runs on,
// and everything that stands in the way becomes a problem, in the order a learner would fix it.

import { describe, expect, it } from "vitest";
import {
  type Blueprint,
  DOCK,
  FIELD_LIMITS,
  QUEUE_CAPACITY,
  QUEUE_LIMIT,
  WORKER_TICKS,
  chain,
  floorOf,
  matchPath,
  nodeOf,
  onward,
  problemsOf,
  runsCode,
} from "@/lib/games/warehouse/layout";

// A dock, a gate pad, a queue pad and three worker pads; a rack stands at the back.
const yard: Blueprint = {
  cols: 6,
  rows: 4,
  fixtures: [
    { id: DOCK, kind: "dock", col: 0, row: 1 },
    { id: "stock", kind: "rack", col: 5, row: 0, settings: { data: { "/tea": 8 } } },
  ],
  pads: [
    { id: "p-gate", col: 1, row: 1, accepts: ["gate"] },
    { id: "p-queue", col: 2, row: 1, accepts: ["queue"], fields: ["capacity"] },
    { id: "p-w1", col: 3, row: 0, accepts: ["worker"] },
    { id: "p-w2", col: 3, row: 1, accepts: ["worker"] },
    { id: "p-w3", col: 3, row: 2, accepts: ["worker"], settings: { ticks: 6 } },
  ],
  belts: [
    ...chain(DOCK, "p-gate", "p-queue"),
    ["p-queue", "p-w1"],
    ["p-queue", "p-w2"],
    ["p-queue", "p-w3"],
  ],
  tray: ["gate", "queue", "worker"],
  budget: { worker: 2 },
  needs: { queue: 1 },
};

const full = [
  { pad: "p-gate", kind: "gate" as const },
  { pad: "p-queue", kind: "queue" as const },
  { pad: "p-w1", kind: "worker" as const },
  { pad: "p-w2", kind: "worker" as const, rotation: 2 as const },
];

describe("paths", () => {
  it("match part by part, with a named part matching any one", () => {
    expect(matchPath("/orders/:id", "/orders/12")).toBe(true);
    expect(matchPath("/orders/:id", "/orders")).toBe(false);
    expect(matchPath("/orders/:id", "/orders/12/items")).toBe(false);
    expect(matchPath("/users", "/users")).toBe(true);
    expect(matchPath("/users", "/user")).toBe(false);
  });

  it("chain belts from each id to the next", () => {
    expect(chain("a", "b", "c")).toEqual([
      ["a", "b"],
      ["b", "c"],
    ]);
    expect(chain("a")).toEqual([]);
  });
});

describe("the floor", () => {
  const floor = floorOf(yard, full, { "p-queue": { capacity: 12 } });

  it("puts the fixtures first, then the pieces in the order of the pads", () => {
    expect(floor.nodes.map((node) => node.id)).toEqual([
      DOCK,
      "stock",
      "p-gate",
      "p-queue",
      "p-w1",
      "p-w2",
    ]);
    expect(floor.nodes.map((node) => node.fixed)).toEqual([true, true, false, false, false, false]);
    expect(nodeOf(floor, "p-w2")).toMatchObject({ kind: "worker", rotation: 2, col: 3, row: 1 });
  });

  it("names a machine by its kind and a number counted along the pads", () => {
    expect(floor.nodes.map((node) => node.name)).toEqual([
      DOCK,
      "stock",
      "gate-1",
      "queue-1",
      "worker-1",
      "worker-2",
    ]);
  });

  it("gives a machine its kind's defaults, the pad's settings and the learner's fields", () => {
    expect(nodeOf(floor, "p-w1")?.settings).toMatchObject({
      ticks: WORKER_TICKS,
      capacity: QUEUE_LIMIT - 1,
    });
    expect(nodeOf(floor, "p-queue")?.settings.capacity).toBe(12);
    expect(nodeOf(floorOf(yard, full), "p-queue")?.settings.capacity).toBe(QUEUE_CAPACITY);
    expect(nodeOf(floor, "stock")?.settings.data).toEqual({ "/tea": 8 });
    const slow = floorOf(yard, [...full.slice(0, 2), { pad: "p-w3", kind: "worker" }]);
    expect(nodeOf(slow, "p-w3")?.settings.ticks).toBe(6);
  });

  it("clamps a field to its limits and ignores fields the machine does not offer", () => {
    const wild = floorOf(yard, full, {
      "p-queue": { capacity: 999, ttl: 5 },
      "p-w1": { capacity: 40 },
    });
    expect(nodeOf(wild, "p-queue")?.settings.capacity).toBe(FIELD_LIMITS.capacity.max);
    expect(nodeOf(wild, "p-queue")?.settings.ttl).toBeUndefined();
    expect(nodeOf(wild, "p-w1")?.settings.capacity).toBe(QUEUE_LIMIT - 1);
  });

  it("runs only the belts with a machine at both ends", () => {
    expect(floor.belts).toEqual([
      [DOCK, "p-gate"],
      ["p-gate", "p-queue"],
      ["p-queue", "p-w1"],
      ["p-queue", "p-w2"],
    ]);
    expect(onward(floor, "p-queue")).toEqual(["p-w1", "p-w2"]);
    expect(onward(floor, "p-w1")).toEqual([]);
  });

  it("knows which machines run code", () => {
    expect(runsCode(nodeOf(floor, "p-gate") ?? floor.nodes[0])).toBe(true);
    expect(runsCode(nodeOf(floor, "p-queue") ?? floor.nodes[0])).toBe(false);
  });

  it("leaves off pieces that cannot stand where they are put", () => {
    const messy = floorOf(yard, [
      { pad: "p-gate", kind: "gate" },
      { pad: "p-gate", kind: "gate" },
      { pad: "nowhere", kind: "worker" },
      { pad: "p-w1", kind: "rack" },
      { pad: "p-w2", kind: "queue" },
    ]);
    expect(messy.nodes.filter((node) => !node.fixed).map((node) => node.id)).toEqual(["p-gate"]);
  });
});

describe("the floor's problems", () => {
  it("are none for a floor that can run", () => {
    // Without the rack, which no belt reaches.
    const runnable = { ...yard, fixtures: yard.fixtures.filter((fixture) => fixture.id === DOCK) };
    expect(problemsOf(runnable, full)).toEqual([]);
  });

  it("name misplaced pieces", () => {
    expect(
      problemsOf(yard, [
        ...full,
        { pad: "nowhere", kind: "worker" },
        { pad: "p-gate", kind: "gate" },
        { pad: "p-w3", kind: "rack" },
      ]),
    ).toEqual(
      expect.arrayContaining([
        { kind: "unknownPad", pad: "nowhere" },
        { kind: "padTaken", pad: "p-gate" },
        { kind: "notInTray", machine: "rack" },
      ]),
    );
    expect(
      problemsOf({ ...yard, tray: [...yard.tray, "rack"] }, [{ pad: "p-w3", kind: "rack" }]),
    ).toContainEqual({ kind: "notAccepted", pad: "p-w3", machine: "rack" });
  });

  it("hold the budget and the machines a mission needs", () => {
    const three = [...full, { pad: "p-w3", kind: "worker" as const }];
    expect(problemsOf(yard, three)).toContainEqual({
      kind: "overBudget",
      machine: "worker",
      used: 3,
      allowed: 2,
    });
    expect(
      problemsOf(
        yard,
        full.filter((piece) => piece.kind !== "queue"),
      ),
    ).toContainEqual({
      kind: "needs",
      machine: "queue",
      count: 1,
      placed: 0,
    });
  });

  it("name a field outside its limits", () => {
    expect(problemsOf(yard, full, { "p-queue": { capacity: 0 } })).toContainEqual({
      kind: "field",
      node: "p-queue",
      field: "capacity",
    });
    expect(problemsOf(yard, full, { "p-queue": { capacity: Number.NaN } })).toContainEqual({
      kind: "field",
      node: "p-queue",
      field: "capacity",
    });
    // A node the blueprint does not have: the course's mistake, not the learner's.
    expect(problemsOf(yard, full, { ghost: { capacity: 0 } })).toEqual(problemsOf(yard, full));
  });

  it("name machines that pass nothing on, and machines no belt reaches", () => {
    const noWorkers = problemsOf(
      yard,
      full.filter((piece) => piece.kind !== "worker"),
    );
    expect(noWorkers).toContainEqual({ kind: "noExit", node: "p-queue" });
    const noGate = problemsOf(
      yard,
      full.filter((piece) => piece.kind !== "gate"),
    );
    expect(noGate).toContainEqual({ kind: "noExit", node: DOCK });
    expect(noGate).toContainEqual({ kind: "unreachable", node: "p-queue" });
    // The rack stands at the back with no belt to it.
    expect(noGate).toContainEqual({ kind: "unreachable", node: "stock" });
  });

  it("name a cache shelf without a rack, a machine with two ways, and a route to nowhere", () => {
    const blueprint: Blueprint = {
      cols: 4,
      rows: 2,
      fixtures: [
        { id: DOCK, kind: "dock", col: 0, row: 0 },
        { id: "users", kind: "desk", col: 3, row: 0, name: "users", settings: { functions: [] } },
      ],
      pads: [
        {
          id: "g",
          col: 1,
          row: 0,
          accepts: ["gate"],
          settings: { functions: [], routes: [] },
          fields: ["routes"],
        },
        { id: "c", col: 2, row: 1, accepts: ["cache"] },
      ],
      belts: [
        [DOCK, "g"],
        ["g", "users"],
        ["g", "c"],
        [DOCK, "c"],
      ],
      tray: ["gate", "cache"],
    };
    const pieces = [
      { pad: "g", kind: "gate" as const },
      { pad: "c", kind: "cache" as const },
    ];
    const problems = problemsOf(blueprint, pieces, {
      g: { routes: [{ method: "GET", path: "/orders", to: "orders" }] },
    });
    expect(problems).toContainEqual({ kind: "noExit", node: "c" });
    expect(problems).toContainEqual({ kind: "fork", node: DOCK });
    expect(problems).toContainEqual({ kind: "noTarget", node: "g", to: "orders" });
    expect(problems).not.toContainEqual(expect.objectContaining({ kind: "fork", node: "g" }));
    const fine = problemsOf(
      {
        ...blueprint,
        belts: [
          [DOCK, "g"],
          ["g", "users"],
        ],
      },
      [pieces[0]],
      {
        g: { routes: [{ method: "GET", path: "/users", to: "users" }] },
      },
    );
    expect(fine).toEqual([]);
  });

  it("put placement first and the belts last", () => {
    const problems = problemsOf(yard, [{ pad: "nowhere", kind: "worker" }]);
    expect(problems[0]).toEqual({ kind: "unknownPad", pad: "nowhere" });
    expect(problems.at(-1)?.kind).toMatch(/noExit|unreachable|fork/);
  });
});
