// The stages of Server Dispatcher, run for real: every starter falls short of its goal, every
// solution reaches it, and the attempts a learner is likely to make on the way fail or pass as
// the stage's words say they do.

import { describe, expect, it } from "vitest";
import { backendStages } from "@/content/games/backend";
import { problemsOf, progressOf, summarize } from "@/lib/games/backend/judge";
import { simulate } from "@/lib/games/backend/simulate";

const [routeStage, cacheStage, balanceStage, ddosStage] = backendStages;

type Stage = (typeof backendStages)[number];

const run = (stage: Stage, source: string) =>
  simulate(stage.kind, source, stage.traffic, stage.solution);
const solved = (stage: Stage, source: string) => problemsOf(stage, run(stage, source)).length === 0;

describe.each(backendStages.map((stage) => [stage.kind, stage] as const))(
  "the stage %s",
  (_, stage) => {
    it("starts short of its goal", () => {
      expect(solved(stage, stage.starter)).toBe(false);
      const progress = progressOf(stage, run(stage, stage.starter));
      expect(progress.done).toBeLessThan(progress.total);
    });

    it("reaches its goal with its solution, and its bar is full", () => {
      const result = run(stage, stage.solution);
      expect(result.error).toBeNull();
      expect(problemsOf(stage, result)).toEqual([]);
      const progress = progressOf(stage, result);
      expect(progress.done).toBe(progress.total);
    });

    it("holds its key lines in the solution and not in the starter", () => {
      for (const line of stage.keyLines) {
        expect(stage.solution).toContain(line);
        expect(stage.starter).not.toContain(line);
      }
    });
  },
);

describe("routing", () => {
  it("sends most requests wrong from the starter, with examples of where they went", () => {
    const problems = problemsOf(routeStage, run(routeStage, routeStage.starter));
    expect(problems[0]).toEqual({
      kind: "misrouted",
      method: "GET",
      path: "/menu/tea",
      answer: "notFound",
      expected: "menu",
    });
    expect(problems.at(-1)).toEqual({ kind: "more", count: 5 });
  });

  it("is not solved by the path alone: POST /menu must not reach the menu", () => {
    const pathOnly = routeStage.solution.replace('request.method === "GET" && ', "");
    expect(problemsOf(routeStage, run(routeStage, pathOnly))).toEqual([
      { kind: "misrouted", method: "POST", path: "/menu", answer: "menu", expected: "notFound" },
    ]);
  });
});

describe("the cache", () => {
  it("is slow without one: every request queues for the database", () => {
    const summary = summarize(run(cacheStage, cacheStage.starter));
    expect(summary.dbQueries).toBe(30);
    expect(summary.served).toBe(30);
    expect(summary.averageMs).toBeGreaterThan(3000);
  });

  it("asks the database once per page with one, and answers in time", () => {
    const summary = summarize(run(cacheStage, cacheStage.solution));
    expect(summary.dbQueries).toBe(3);
    expect(summary.averageMs).toBeLessThanOrEqual(300);
  });

  it("gives wrong answers when everything is kept under one key", () => {
    const oneKey = cacheStage.solution
      .replaceAll("cache.has(request.path)", 'cache.has("x")')
      .replaceAll("cache.get(request.path)", 'cache.get("x")')
      .replaceAll("cache.set(request.path, answer)", 'cache.set("x", answer)');
    const problems = problemsOf(cacheStage, run(cacheStage, oneKey));
    expect(problems[0]?.kind).toBe("wrongAnswer");
    expect(summarize(run(cacheStage, oneKey)).wrong).toBeGreaterThan(10);
  });
});

describe("the load balancer", () => {
  it("drops requests at server 0 with the starter", () => {
    expect(problemsOf(balanceStage, run(balanceStage, balanceStage.starter))).toEqual([
      { kind: "full", server: 0, count: 21 },
    ]);
  });

  it("drops requests at the slow server when they simply take turns", () => {
    const turns = "function pick(servers, request) { return request.id % 3; }";
    expect(problemsOf(balanceStage, run(balanceStage, turns))).toEqual([
      { kind: "full", server: 2, count: 5 },
    ]);
  });

  it("says so when pick names no server", () => {
    const problems = problemsOf(balanceStage, run(balanceStage, "function pick() { return 3; }"));
    expect(problems).toEqual([{ kind: "noServer", value: "3", count: 48 }]);
  });
});

describe("the DDoS wave", () => {
  const fix = (source: string, ...fixes: ("count" | "second" | "pick")[]) => {
    let fixed = source;
    if (fixes.includes("count")) fixed = fixed.replace("return true;", "return count <= LIMIT;");
    if (fixes.includes("second")) {
      fixed = fixed.replace(
        "const key = request.client;",
        'const key = request.client + " " + second;',
      );
    }
    if (fixes.includes("pick")) fixed = fixed.replace("waiting > servers", "waiting < servers");

    return fixed;
  };

  it("needs all three fixes: any two of them are not enough", () => {
    const { starter } = ddosStage;
    expect(solved(ddosStage, fix(starter, "count", "second", "pick"))).toBe(true);
    expect(solved(ddosStage, fix(starter, "count", "second"))).toBe(false);
    expect(solved(ddosStage, fix(starter, "count", "pick"))).toBe(false);
    expect(solved(ddosStage, fix(starter, "second", "pick"))).toBe(false);
  });

  it("explains a limit that counts the whole run: real users are turned away", () => {
    const problems = problemsOf(ddosStage, run(ddosStage, fix(ddosStage.starter, "count", "pick")));
    expect(problems.map((problem) => problem.kind)).toEqual(["users", "usersRejected"]);
  });

  it("accepts a limit of three or four a second, and no looser one", () => {
    for (const [limit, passes] of [
      [3, true],
      [4, true],
      [8, false],
    ] as const) {
      const source = ddosStage.solution.replace(
        "const LIMIT = 4;",
        `const LIMIT = ${String(limit)};`,
      );
      expect(solved(ddosStage, source), `limit ${String(limit)}`).toBe(passes);
    }
  });
});
