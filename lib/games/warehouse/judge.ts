// What a shift, a rack's SQL or a race means for a mission of Warehouse-Server: the checklist (one
// boolean per rule), the problems the verdict puts into words, and how close the floor is to the
// goal. It grows Server Dispatcher's summarize, problemsOf and progressOf
// (lib/games/backend/judge.ts): examples with "more", the drop analysis, p95, stale answers,
// oversold stock, double charges, and surviving each failure. Pure, so the worker and the page
// judge alike, and Node tests it.

import type { FloorRule, RaceMission, RequestMatch, SqlMission } from "@/content/warehouse-schema";
import type { CodeError } from "@/lib/games/compile";
import { type LayoutProblem, matchPath } from "@/lib/games/warehouse/layout";
import type { RaceError, RaceResult } from "@/lib/games/warehouse/race";
import type { FloorMission, Trial } from "@/lib/games/warehouse/shift";
import {
  type Cause,
  type Fault,
  type Packet,
  type Run,
  matches,
} from "@/lib/games/warehouse/simulate";
import type { RackResult } from "@/lib/games/warehouse/sql-floor";
import { type JsonValue, type Request, TICK_MS, isBot } from "@/lib/games/warehouse/traffic";
import { describeError } from "@/lib/sandbox/errors";
import { type SandboxMessages, fill } from "@/lib/sandbox/messages";

// A few examples of a kind of problem are enough: the rest are counted.
export const EXAMPLES = 3;

// The causes of a parcel lost on the floor rather than answered.
const lostCauses: ReadonlySet<Cause> = new Set(["full", "down"]);

const waitMs = (packet: Packet) => (packet.finish - packet.arrival) * TICK_MS;

const isOk = (status: number) => status >= 200 && status < 300;

// The p-th percentile by the nearest rank: the smallest value that p per cent are at or under.
export function percentile(values: readonly number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.max(1, Math.ceil((p / 100) * sorted.length));

  return sorted[rank - 1] ?? 0;
}

// Where parcels were lost, by machine and why, most first.
export type Drop = { node: string; cause: "full" | "down"; count: number };

function dropsOf(packets: readonly Packet[]): Drop[] {
  const counted = new Map<string, Drop>();
  for (const packet of packets) {
    if (packet.cause !== "full" && packet.cause !== "down") continue;
    const key = `${packet.cause} ${packet.at}`;
    const drop = counted.get(key) ?? { node: packet.at, cause: packet.cause, count: 0 };
    drop.count += 1;
    counted.set(key, drop);
  }

  return [...counted.values()].sort((a, b) => b.count - a.count);
}

// The numbers of a shift, for the run log, the live region and the HUD.
export type Summary = {
  total: number;
  // Answered with a 2xx, a 4xx, a 5xx.
  ok: number;
  clientErrors: number;
  serverErrors: number;
  // Lost to a full line or a machine that was down.
  dropped: number;
  // Turned away by `allow`.
  limited: number;
  // The customers' requests (not the bots'), and how many got a 2xx.
  users: number;
  usersOk: number;
  meanMs: number;
  p95Ms: number;
  // The customers' p95, which the boss judges.
  usersP95Ms: number;
  dbQueries: number;
  stale: number;
  drops: Drop[];
};

export function summarize(run: Run): Summary {
  const { packets } = run;
  const users = packets.filter((packet) => packet.user);
  const waits = packets.map(waitMs);
  const count = (test: (packet: Packet) => boolean) => packets.filter(test).length;

  return {
    total: packets.length,
    ok: count((packet) => isOk(packet.status)),
    clientErrors: count((packet) => packet.status >= 400 && packet.status < 500),
    serverErrors: count((packet) => packet.status >= 500),
    dropped: count((packet) => lostCauses.has(packet.cause)),
    limited: count((packet) => packet.cause === "limit"),
    users: users.length,
    usersOk: users.filter((packet) => isOk(packet.status)).length,
    meanMs:
      waits.length === 0
        ? 0
        : Math.round(waits.reduce((sum, wait) => sum + wait, 0) / waits.length),
    p95Ms: percentile(waits, 95),
    usersP95Ms: percentile(users.map(waitMs), 95),
    dbQueries: run.dbQueries,
    stale: count((packet) => packet.stale === true),
    drops: dropsOf(packets),
  };
}

// Whether a request is one that a rule speaks of.
export function isMatch(request: Request, where: RequestMatch | undefined): boolean {
  if (!where) return true;
  if (where.method !== undefined && request.method !== where.method) return false;
  if (where.path !== undefined && !matchPath(where.path, request.path)) return false;
  if (where.role !== undefined) {
    const role = request.headers.token === undefined ? "none" : (request.headers.role ?? "none");
    if (role !== where.role) return false;
  }
  if (where.bot !== undefined && isBot(request.client) !== where.bot) return false;

  return true;
}

// A parcel, as a problem shows it.
export type Example = {
  id: number;
  method: string;
  path: string;
  status: number;
  body: string;
  cause: Cause;
  at: string;
  expected?: { status: number; body: string };
  fault?: Fault;
};

const exampleOf = (packet: Packet): Example => ({
  id: packet.id,
  method: packet.method,
  path: packet.path,
  status: packet.status,
  body: packet.body,
  cause: packet.cause,
  at: packet.at,
  ...(packet.expected ? { expected: packet.expected } : {}),
  ...(packet.fault ? { fault: packet.fault } : {}),
});

const examplesOf = (packets: readonly Packet[]) => ({
  examples: packets.slice(0, EXAMPLES).map(exampleOf),
  more: Math.max(0, packets.length - EXAMPLES),
});

type Examples = { examples: Example[]; more: number };

// What keeps a floor mission from its goal. `rule` is the index of the rule in the mission.
export type FloorProblem =
  | { kind: "code"; node: string; error: CodeError }
  | { kind: "layout"; problem: LayoutProblem }
  // Requests answered otherwise than the rule wants (`status`, `reference`); `want` is the status
  // of a status rule.
  | ({ kind: "answers"; rule: number; wrong: number; of: number; want?: number } & Examples)
  | ({ kind: "served"; rule: number; ok: number; of: number; atLeast: number } & Examples)
  | { kind: "dropped"; rule: number; count: number; atMost: number; drops: Drop[] }
  | {
      kind: "slow";
      rule: number;
      measure: "mean" | "p95";
      ms: number;
      atMost: number;
      queries: number;
      drops: Drop[];
    }
  | { kind: "queries"; rule: number; count: number; atMost: number; requests: number }
  | ({ kind: "stale"; rule: number; count: number } & Examples)
  | ({ kind: "leak"; rule: number; reaches: string; count: number } & Examples)
  | { kind: "unpaid"; rule: number; count: number; orders: string[] }
  | { kind: "doubleCharge"; rule: number; count: number; orders: string[] }
  | { kind: "calls"; rule: number; most: number; atMost: number }
  | { kind: "fell"; rule: number; node: string; ok: number; of: number; atLeast: number }
  | { kind: "oversold"; rule: number; rack: string; key: string; value: number };

export type RackProblem =
  | { kind: "sql"; message: string }
  | { kind: "scan"; rule: number; table: string; detail: string | null };

export type RaceProblem =
  | { kind: "race"; error: RaceError }
  // Some order of the robots' steps broke the rule: the shown order.
  | { kind: "interleaving"; rule: number; order: number[] }
  // Even one robot after the other did not sell the last box once.
  | { kind: "sequential"; rule: number };

export type Verdict<Problem> = {
  passed: boolean;
  // One per rule of the mission, in order.
  checks: boolean[];
  problems: Problem[];
  // From 0 to 100: how close the floor is to the goal, for the HUD's bar.
  progress: number;
};

// The verdict of a floor mission, with the rate of the load slider whose trial it speaks of.
export type FloorVerdict = Verdict<FloorProblem> & { rps: number | null };

// How close a measure that must stay at or under a limit is, from 0 to 1.
const under = (value: number, limit: number) =>
  value <= limit ? 1 : limit > 0 ? limit / value : 1 / (1 + value - limit);

// How close a share that must reach a goal is, from 0 to 1.
const reaching = (share: number, goal: number) => (goal <= 0 ? 1 : Math.min(1, share / goal));

const percent = (part: number, whole: number) => (whole === 0 ? 0 : (100 * part) / whole);

type Judged = { held: boolean; score: number; problem?: FloorProblem };

const isRecord = (value: JsonValue): value is Readonly<Record<string, JsonValue>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// The orders that payments name: a body with an `id`, sent with an idempotency key or an amount.
function ordersOf(traffic: readonly Request[]): string[] {
  const orders = new Set<string>();
  for (const request of traffic) {
    const { body } = request;
    if (!isRecord(body)) continue;
    const id = body.id;
    const paying = request.headers.idempotencyKey !== undefined || "amount" in body;
    if (paying && (typeof id === "string" || typeof id === "number")) orders.add(String(id));
  }

  return [...orders];
}

function judgeRule(rule: FloorRule, index: number, trial: Trial, layout: boolean): Judged {
  const { run, traffic } = trial;
  const byId = new Map(traffic.map((request) => [request.id, request]));
  const matching = (where: RequestMatch | undefined, unless?: RequestMatch) =>
    run.packets.filter((packet) => {
      const request = byId.get(packet.id);

      return (
        request !== undefined &&
        isMatch(request, where) &&
        (unless === undefined || !isMatch(request, unless))
      );
    });
  const summary = summarize(run);
  switch (rule.kind) {
    case "floor":
      return { held: layout, score: layout ? 1 : 0 };
    case "status":
    case "reference": {
      const of =
        rule.kind === "status"
          ? matching(rule.where, rule.unless)
          : matching(rule.where).filter(
              (packet) => rule.answer === undefined || packet.expected?.status === rule.answer,
            );
      const right = (packet: Packet) =>
        rule.kind === "status" ? packet.status === rule.status : matches(packet);
      const wrong = of.filter((packet) => !right(packet));
      const held = of.length > 0 && wrong.length === 0;
      if (held) return { held, score: 1 };

      return {
        held,
        score: of.length === 0 ? 0 : 1 - wrong.length / of.length,
        problem: {
          kind: "answers",
          rule: index,
          wrong: wrong.length,
          of: of.length,
          ...(rule.kind === "status" ? { want: rule.status } : {}),
          ...examplesOf(wrong),
        },
      };
    }
    case "served": {
      const of = matching(rule.where);
      const ok = of.filter((packet) => isOk(packet.status));
      const share = percent(ok.length, of.length);
      const held = of.length > 0 && share >= rule.atLeast;
      if (held) return { held, score: 1 };

      return {
        held,
        score: reaching(share, rule.atLeast),
        problem: {
          kind: "served",
          rule: index,
          ok: ok.length,
          of: of.length,
          atLeast: rule.atLeast,
          ...examplesOf(of.filter((packet) => !isOk(packet.status))),
        },
      };
    }
    case "dropped": {
      const held = summary.dropped <= rule.atMost;

      return held
        ? { held, score: 1 }
        : {
            held,
            score: under(summary.dropped, rule.atMost),
            problem: {
              kind: "dropped",
              rule: index,
              count: summary.dropped,
              atMost: rule.atMost,
              drops: summary.drops,
            },
          };
    }
    case "meanMs":
    case "p95Ms": {
      const waits =
        rule.kind === "meanMs" ? run.packets.map(waitMs) : matching(rule.where).map(waitMs);
      const ms =
        rule.kind === "meanMs"
          ? waits.length === 0
            ? 0
            : Math.round(waits.reduce((sum, wait) => sum + wait, 0) / waits.length)
          : percentile(waits, 95);
      const held = waits.length > 0 && ms <= rule.atMost;

      return held
        ? { held, score: 1 }
        : {
            held,
            score: waits.length === 0 ? 0 : under(ms, rule.atMost),
            problem: {
              kind: "slow",
              rule: index,
              measure: rule.kind === "meanMs" ? "mean" : "p95",
              ms,
              atMost: rule.atMost,
              queries: run.dbQueries,
              drops: summary.drops,
            },
          };
    }
    case "queries": {
      const held = run.dbQueries <= rule.atMost;

      return held
        ? { held, score: 1 }
        : {
            held,
            score: under(run.dbQueries, rule.atMost),
            problem: {
              kind: "queries",
              rule: index,
              count: run.dbQueries,
              atMost: rule.atMost,
              requests: run.packets.length,
            },
          };
    }
    case "fresh": {
      const stale = run.packets.filter((packet) => packet.stale === true);
      const reads = run.packets.filter((packet) => packet.stale !== undefined).length;
      const held = stale.length === 0;

      return held
        ? { held, score: 1 }
        : {
            held,
            score: 1 - stale.length / Math.max(1, reads),
            problem: { kind: "stale", rule: index, count: stale.length, ...examplesOf(stale) },
          };
    }
    case "never": {
      const of = matching(rule.where);
      const leaked = of.filter((packet) =>
        packet.trail.some((visit) => visit.node === rule.reaches),
      );
      const held = leaked.length === 0;

      return held
        ? { held, score: 1 }
        : {
            held,
            score: 1 - leaked.length / Math.max(1, of.length),
            problem: {
              kind: "leak",
              rule: index,
              reaches: rule.reaches,
              count: leaked.length,
              ...examplesOf(leaked),
            },
          };
    }
    case "allPaid": {
      const orders = ordersOf(traffic);
      const unpaid = orders.filter((order) => (run.ledger?.charges[order] ?? 0) === 0);
      const held = orders.length > 0 && unpaid.length === 0;

      return held
        ? { held, score: 1 }
        : {
            held,
            score: orders.length === 0 ? 0 : 1 - unpaid.length / orders.length,
            problem: {
              kind: "unpaid",
              rule: index,
              count: unpaid.length,
              orders: unpaid.slice(0, EXAMPLES),
            },
          };
    }
    case "chargedOnce": {
      const charges = Object.entries(run.ledger?.charges ?? {});
      const twice = charges.filter(([, times]) => times > 1).map(([order]) => order);
      const held = twice.length === 0;

      return held
        ? { held, score: 1 }
        : {
            held,
            score: 1 - twice.length / Math.max(1, charges.length),
            problem: {
              kind: "doubleCharge",
              rule: index,
              count: twice.length,
              orders: twice.slice(0, EXAMPLES),
            },
          };
    }
    case "calls": {
      const most = run.packets.reduce((max, packet) => Math.max(max, packet.calls ?? 0), 0);
      const held = most <= rule.atMost;

      return held
        ? { held, score: 1 }
        : {
            held,
            score: under(most, rule.atMost),
            problem: { kind: "calls", rule: index, most, atMost: rule.atMost },
          };
    }
    case "survives": {
      let score = 1;
      let problem: FloorProblem | undefined;
      for (const node of rule.nodes) {
        const survival = trial.survivals.find(
          (candidate) => candidate.node === node && candidate.fromTick === rule.fromTick,
        );
        const users = survival?.run.packets.filter((packet) => packet.user) ?? [];
        const ok = users.filter((packet) => isOk(packet.status)).length;
        const share = percent(ok, users.length);
        const held = survival !== undefined && !survival.run.error && share >= rule.atLeast;
        score = Math.min(score, held ? 1 : reaching(share, rule.atLeast));
        if (!held && !problem) {
          problem = {
            kind: "fell",
            rule: index,
            node,
            ok,
            of: users.length,
            atLeast: rule.atLeast,
          };
        }
      }

      return problem ? { held: false, score, problem } : { held: true, score: 1 };
    }
    case "stock": {
      // A rack the floor does not have holds nothing to judge: the rule fails.
      if (!Object.hasOwn(run.racks, rule.rack)) return { held: false, score: 0 };
      const oversold = Object.entries(run.racks[rule.rack]).find(
        ([key, value]) => key.startsWith(rule.prefix) && typeof value === "number" && value < 0,
      );
      if (!oversold) return { held: true, score: 1 };
      const [key, value] = oversold;

      return {
        held: false,
        score: 0,
        problem: { kind: "oversold", rule: index, rack: rule.rack, key, value: Number(value) },
      };
    }
  }
}

// One trial (one rate of the load slider) against the mission's rules.
function judgeTrial(mission: FloorMission, trial: Trial): FloorVerdict {
  const layout = trial.layout.length === 0;
  const layoutProblems = trial.layout.map((problem): FloorProblem => ({ kind: "layout", problem }));
  const { error } = trial.run;
  if (error) {
    // Nothing ran: only the floor's own rule can hold.
    const checks = mission.rules.map((rule) => rule.kind === "floor" && layout);

    return {
      passed: false,
      checks,
      problems: [{ kind: "code", node: error.node, error: error.error }, ...layoutProblems],
      progress: 0,
      rps: trial.rps,
    };
  }
  const judged = mission.rules.map((rule, index) => judgeRule(rule, index, trial, layout));
  const checks = judged.map((result) => result.held);
  const problems = [
    ...layoutProblems,
    ...judged.flatMap((result) => (result.problem ? [result.problem] : [])),
  ];
  const score =
    judged.length === 0 ? 0 : judged.reduce((sum, result) => sum + result.score, 0) / judged.length;
  const passed = checks.length > 0 && checks.every(Boolean);

  return {
    passed,
    checks,
    problems,
    progress: passed ? 100 : Math.min(99, Math.floor(100 * score)),
    rps: trial.rps,
  };
}

// A floor mission's verdict over its trials: a rule holds when it holds at every rate, and the
// problems are those of the first trial that fails.
export function judgeFloor(mission: FloorMission, trials: readonly Trial[]): FloorVerdict {
  const verdicts = trials.map((trial) => judgeTrial(mission, trial));
  const first = verdicts.at(0);
  if (!first) {
    return {
      passed: false,
      checks: mission.rules.map(() => false),
      problems: [],
      progress: 0,
      rps: null,
    };
  }
  const failing = verdicts.find((verdict) => !verdict.passed) ?? first;
  const checks = mission.rules.map((_, index) =>
    verdicts.every((verdict) => verdict.checks[index]),
  );
  const passed = checks.length > 0 && checks.every(Boolean);

  return {
    passed,
    checks,
    problems: failing.problems,
    progress: passed ? 100 : Math.min(...verdicts.map((verdict) => verdict.progress)),
    rps: failing.rps,
  };
}

// The verdict of a rack mission.
export function judgeRack(mission: SqlMission, result: RackResult): Verdict<RackProblem> {
  const problems: RackProblem[] = [];
  const { outcome } = result;
  if (outcome.error !== undefined) problems.push({ kind: "sql", message: outcome.error });
  for (const check of outcome.results) {
    if (!check.passed && check.message !== undefined) {
      problems.push({ kind: "sql", message: check.message });
    }
  }
  mission.rules.forEach((rule, index) => {
    if (rule.kind !== "plan" || result.checks[index]) return;
    const step = result.plan.find(
      (candidate) => candidate.table.toLowerCase() === rule.table.toLowerCase(),
    );
    problems.push({ kind: "scan", rule: index, table: rule.table, detail: step?.detail ?? null });
  });
  const held = result.checks.filter(Boolean).length;
  const passed = result.checks.length > 0 && result.checks.every(Boolean);

  return {
    passed,
    checks: result.checks,
    problems,
    progress: passed ? 100 : Math.floor((100 * held) / Math.max(1, result.checks.length)),
  };
}

// The verdict of the race.
export function judgeRace(mission: RaceMission, result: RaceResult): Verdict<RaceProblem> {
  if (result.error) {
    return {
      passed: false,
      checks: result.checks,
      problems: [{ kind: "race", error: result.error }],
      progress: 0,
    };
  }
  const problems = mission.rules.flatMap((rule, index): RaceProblem[] => {
    if (result.checks[index]) return [];
    if (rule.kind === "sequential") return [{ kind: "sequential", rule: index }];

    return [{ kind: "interleaving", rule: index, order: result.shown?.order ?? [] }];
  });
  const held = result.checks.filter(Boolean).length;
  const passed = result.checks.length > 0 && result.checks.every(Boolean);

  return {
    passed,
    checks: result.checks,
    problems,
    progress: passed ? 100 : Math.floor((100 * held) / Math.max(1, result.checks.length)),
  };
}

// An error of the learner's code in words a beginner can act on, through the sandbox's messages: a
// function it does not declare, or an error it threw. An answer that is not one is the game's own
// words to explain.
export function describeFault(
  fault: Exclude<Fault | CodeError, { kind: "answer" }>,
  messages: SandboxMessages,
): string {
  if (fault.kind === "missing") return fill(messages.notDefined, { name: fault.name });
  const error = new Error(fault.message);
  error.name = fault.name;

  return describeError(error, messages);
}
