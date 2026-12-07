// What a run of the traffic means for a stage of Server Dispatcher: its numbers, what stands
// between it and the goal, and how far along it is. Pure, so Node tests it and the stage shows the
// same numbers as the check.

import type { BackendStage } from "@/content/games/backend";
import type { Packet, Run } from "@/lib/games/backend/simulate";
import { SERVER_SPEEDS } from "@/lib/games/backend/simulate";
import { TICK_MS, bots } from "@/lib/games/backend/traffic";

export type Summary = {
  total: number;
  served: number;
  wrong: number;
  dropped: number;
  rejected: number;
  // The average time from a request's arrival to its answer, of those answered.
  averageMs: number;
  dbQueries: number;
  // The requests of real users, not bots, and how many of them were served.
  users: number;
  usersServed: number;
};

const isUser = (packet: Packet) => !bots.includes(packet.client);

export function summarize(run: Run): Summary {
  const { packets } = run;
  const answered = packets.filter(
    (packet) => packet.outcome === "served" || packet.outcome === "wrong",
  );
  const wait = answered.reduce((sum, packet) => sum + packet.finish - packet.arrival, 0);
  const count = (outcome: Packet["outcome"]) =>
    packets.filter((packet) => packet.outcome === outcome).length;
  const users = packets.filter(isUser);

  return {
    total: packets.length,
    served: count("served"),
    wrong: count("wrong"),
    dropped: count("dropped"),
    rejected: count("rejected"),
    averageMs: answered.length === 0 ? 0 : Math.round((wait / answered.length) * TICK_MS),
    dbQueries: run.dbQueries,
    users: users.length,
    usersServed: users.filter((packet) => packet.outcome === "served").length,
  };
}

// A few examples of a kind of problem are enough: the rest are counted.
const EXAMPLES = 3;

export type Problem =
  | { kind: "missing"; name: string }
  | { kind: "thrown"; error: { name: string; message: string } }
  | { kind: "misrouted"; method: string; path: string; answer: string; expected: string }
  | { kind: "wrongAnswer"; method: string; path: string; answer: string; expected: string }
  | { kind: "more"; count: number }
  | { kind: "slow"; averageMs: number; goalMs: number; queries: number; requests: number }
  | { kind: "noServer"; value: string; count: number }
  | { kind: "full"; server: number; count: number }
  | { kind: "users"; served: number; total: number; goal: number }
  | { kind: "usersRejected"; count: number }
  | { kind: "usersDropped"; count: number };

function examples(wrong: readonly Packet[], kind: "misrouted" | "wrongAnswer"): Problem[] {
  const shown: Problem[] = wrong.slice(0, EXAMPLES).map((packet) => ({
    kind,
    method: packet.method,
    path: packet.path,
    answer: packet.answer ?? "",
    expected: packet.expected ?? "",
  }));

  return wrong.length > EXAMPLES
    ? [...shown, { kind: "more", count: wrong.length - EXAMPLES }]
    : shown;
}

// Where requests were dropped: at a server whose queue was full, or nowhere, when `pick` named no
// server. The packets are those it looks at: all of them, or the users' on the boss.
function drops(packets: readonly Packet[]): Problem[] {
  const dropped = packets.filter((packet) => packet.outcome === "dropped");
  const problems: Problem[] = [];
  const nowhere = dropped.filter((packet) => packet.target === "none");
  const first = nowhere.at(0);
  if (first) problems.push({ kind: "noServer", value: first.answer ?? "", count: nowhere.length });
  SERVER_SPEEDS.forEach((_, server) => {
    const count = dropped.filter((packet) => packet.target === String(server)).length;
    if (count > 0) problems.push({ kind: "full", server, count });
  });

  return problems;
}

// Everything that keeps the run from the stage's goal; empty when it is reached.
export function problemsOf(stage: BackendStage, run: Run): Problem[] {
  if (run.error?.kind === "missing") return [{ kind: "missing", name: run.error.name }];
  if (run.error) return [{ kind: "thrown", error: run.error }];
  const summary = summarize(run);
  const wrong = run.packets.filter((packet) => packet.outcome === "wrong");
  switch (stage.kind) {
    case "route":
      return examples(wrong, "misrouted");
    case "cache": {
      const goalMs = stage.goal.averageMs ?? Infinity;
      const problems = examples(wrong, "wrongAnswer");
      if (summary.averageMs > goalMs) {
        problems.push({
          kind: "slow",
          averageMs: summary.averageMs,
          goalMs,
          queries: summary.dbQueries,
          requests: summary.total,
        });
      }

      return problems;
    }
    case "balance":
      return drops(run.packets);
    case "ddos": {
      const goal = stage.goal.usersServed ?? summary.users;
      if (summary.usersServed >= goal) return [];
      const users = run.packets.filter(isUser);
      const rejected = users.filter((packet) => packet.outcome === "rejected").length;
      const dropped = users.filter((packet) => packet.outcome === "dropped").length;
      const problems: Problem[] = [
        { kind: "users", served: summary.usersServed, total: summary.users, goal },
      ];
      if (rejected > 0) problems.push({ kind: "usersRejected", count: rejected });
      if (dropped > 0) {
        problems.push({ kind: "usersDropped", count: dropped }, ...drops(run.packets));
      }

      return problems;
    }
  }
}

// How far along the goal is, for the HUD's bar.
export function progressOf(stage: BackendStage, run: Run | null): { done: number; total: number } {
  const summary = run && !run.error ? summarize(run) : null;
  switch (stage.kind) {
    case "route":
    case "balance": {
      const total = stage.traffic.length;
      const lost = summary ? summary.wrong + summary.dropped : total;

      return { done: total - lost, total };
    }
    case "cache": {
      if (!summary) return { done: 0, total: 100 };
      const right = summary.served / Math.max(1, summary.total);
      const goalMs = stage.goal.averageMs ?? summary.averageMs;
      const fast = Math.min(1, goalMs / Math.max(1, summary.averageMs));

      return { done: Math.floor(100 * right * fast), total: 100 };
    }
    case "ddos": {
      const goal = stage.goal.usersServed ?? 0;

      return { done: Math.min(goal, summary?.usersServed ?? 0), total: goal };
    }
  }
}
