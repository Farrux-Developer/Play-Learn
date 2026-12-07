// The stages of Server Dispatcher, the Backend island's game: the traffic, the learner's starting
// code, a solution and the goal. The same in every language; the words are in
// content/<language>/games/backend.ts. tests/lib/games/backend/stages.test.ts runs every starter
// and every solution: no starter passes, every solution does.

import type { StageKind } from "@/lib/games/backend/simulate";
import {
  type Request,
  balanceTraffic,
  cacheTraffic,
  ddosTraffic,
  routeTraffic,
} from "@/lib/games/backend/traffic";

// What counts as done: every request answered right (`all`), and on the cache stage an average
// answer no slower than `averageMs`; on the boss, at least `usersServed` of the users' requests.
type Goal = { averageMs?: number; usersServed?: number };

export type BackendStage = {
  kind: StageKind;
  traffic: readonly Request[];
  starter: string;
  solution: string;
  goal: Goal;
  // Lines of the solution that would give the answer away: no hint may hold them
  // (tests/content/games.test.ts).
  keyLines: readonly string[];
  // In seconds, for the boss.
  timeLimit?: number;
};

const routeStarter = `function route(request) {
  if (request.path === "/menu") return "menu";
  return "notFound";
}
`;

const routeSolution = `function route(request) {
  if (request.method === "GET" && request.path.startsWith("/menu")) return "menu";
  if (request.path.startsWith("/orders")) return "orders";
  return "notFound";
}
`;

const cacheStarter = `function handle(request, cache, db) {
  const answer = db.query(request.path);
  return answer;
}
`;

const cacheSolution = `function handle(request, cache, db) {
  if (cache.has(request.path)) return cache.get(request.path);
  const answer = db.query(request.path);
  cache.set(request.path, answer);
  return answer;
}
`;

const balanceStarter = `function pick(servers, request) {
  return 0;
}
`;

const balanceSolution = `function pick(servers, request) {
  let best = 0;
  for (let i = 1; i < servers.length; i++) {
    if (servers[i].waiting < servers[best].waiting) best = i;
  }
  return best;
}
`;

const ddosStarter = `const LIMIT = 4;

function allow(request, counts) {
  const second = Math.floor(request.time / 1000);
  const key = request.client;
  const count = (counts.get(key) ?? 0) + 1;
  counts.set(key, count);
  return true;
}

function pick(servers, request) {
  let best = 0;
  for (let i = 1; i < servers.length; i++) {
    if (servers[i].waiting > servers[best].waiting) best = i;
  }
  return best;
}
`;

const ddosSolution = `const LIMIT = 4;

function allow(request, counts) {
  const second = Math.floor(request.time / 1000);
  const key = request.client + " " + second;
  const count = (counts.get(key) ?? 0) + 1;
  counts.set(key, count);
  return count <= LIMIT;
}

function pick(servers, request) {
  let best = 0;
  for (let i = 1; i < servers.length; i++) {
    if (servers[i].waiting < servers[best].waiting) best = i;
  }
  return best;
}
`;

export const backendStages: readonly [BackendStage, BackendStage, BackendStage, BackendStage] = [
  {
    kind: "route",
    traffic: routeTraffic,
    starter: routeStarter,
    solution: routeSolution,
    goal: {},
    keyLines: ['request.path.startsWith("/orders")', 'request.method === "GET"'],
  },
  {
    kind: "cache",
    traffic: cacheTraffic,
    starter: cacheStarter,
    solution: cacheSolution,
    goal: { averageMs: 300 },
    keyLines: ["cache.set(request.path, answer)", "cache.get(request.path)"],
  },
  {
    kind: "balance",
    traffic: balanceTraffic,
    starter: balanceStarter,
    solution: balanceSolution,
    goal: {},
    keyLines: ["servers[i].waiting < servers[best].waiting"],
  },
  {
    kind: "ddos",
    traffic: ddosTraffic,
    starter: ddosStarter,
    solution: ddosSolution,
    goal: { usersServed: 34 },
    keyLines: ["count <= LIMIT", 'request.client + " " + second'],
    timeLimit: 180,
  },
];
