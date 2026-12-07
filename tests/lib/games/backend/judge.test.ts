import { describe, expect, it } from "vitest";
import { backendStages } from "@/content/games/backend";
import { problemsOf, progressOf, summarize } from "@/lib/games/backend/judge";
import type { Packet, Run } from "@/lib/games/backend/simulate";

const [routeStage, cacheStage, , ddosStage] = backendStages;

const packet = (overrides: Partial<Packet>): Packet => ({
  id: 0,
  client: "10.0.0.1",
  method: "GET",
  path: "/menu",
  arrival: 0,
  start: 0,
  finish: 2,
  outcome: "served",
  target: "menu",
  ...overrides,
});

const runOf = (packets: Packet[], dbQueries = 0): Run => ({
  packets,
  dbQueries,
  end: Math.max(0, ...packets.map((p) => p.finish)),
  error: null,
});

describe("summarize", () => {
  it("counts outcomes and averages the wait of the answered requests only", () => {
    const summary = summarize(
      runOf([
        packet({ id: 1, finish: 2 }),
        packet({ id: 2, finish: 4, outcome: "wrong" }),
        packet({ id: 3, finish: 9, outcome: "dropped" }),
      ]),
    );
    expect(summary).toMatchObject({ total: 3, served: 1, wrong: 1, dropped: 1, averageMs: 300 });
  });

  it("tells real users from the bots", () => {
    const summary = summarize(runOf([packet({ id: 1 }), packet({ id: 2, client: "172.16.6.6" })]));
    expect(summary).toMatchObject({ users: 1, usersServed: 1 });
  });
});

describe("problemsOf", () => {
  it("reports a missing function and an error before anything else", () => {
    const missing: Run = { ...runOf([]), error: { kind: "missing", name: "route" } };
    expect(problemsOf(routeStage, missing)).toEqual([{ kind: "missing", name: "route" }]);
    const thrown: Run = {
      ...runOf([]),
      error: { kind: "thrown", name: "TypeError", message: "x" },
    };
    expect(problemsOf(routeStage, thrown)).toEqual([
      { kind: "thrown", error: { kind: "thrown", name: "TypeError", message: "x" } },
    ]);
  });

  it("shows three examples and counts the rest", () => {
    const wrong = Array.from({ length: 5 }, (_, id) =>
      packet({ id, outcome: "wrong", answer: "orders", expected: "menu" }),
    );
    const problems = problemsOf(routeStage, runOf(wrong));
    expect(problems).toHaveLength(4);
    expect(problems.at(-1)).toEqual({ kind: "more", count: 2 });
  });

  it("calls a cache slow above its goal, with the number of queries", () => {
    const slow = [packet({ id: 1, finish: 40, answer: "a", expected: "a" })];
    expect(problemsOf(cacheStage, runOf(slow, 1))).toEqual([
      { kind: "slow", averageMs: 4000, goalMs: 300, queries: 1, requests: 1 },
    ]);
  });
});

describe("progressOf", () => {
  it("is empty before any run", () => {
    for (const stage of backendStages) expect(progressOf(stage, null).done).toBe(0);
  });

  it("counts a run that stopped with an error as nothing", () => {
    const failed: Run = { ...runOf([packet({})]), error: { kind: "missing", name: "route" } };
    expect(progressOf(routeStage, failed).done).toBe(0);
  });

  it("caps the boss's bar at its goal", () => {
    const users = Array.from({ length: 40 }, (_, id) => packet({ id }));
    expect(progressOf(ddosStage, runOf(users))).toEqual({ done: 34, total: 34 });
  });
});
