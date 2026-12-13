// The requests that reach the server room on each stage of Server Dispatcher. Generated from
// seeds (the site's one mulberry32), so every run, every device and every test sees the same
// traffic.

import { mulberry32 } from "@/lib/random";

// One tick of the simulation, in milliseconds.
export const TICK_MS = 100;

export type Request = {
  id: number;
  // When it arrives, in milliseconds from the start.
  time: number;
  // Who sent it: an address such as "10.0.0.4".
  client: string;
  method: "GET" | "POST";
  path: string;
};

type Arrival = { tick: number; client: string; method?: "GET" | "POST"; path: string };

// Requests that arrive in the same tick come in an order of their own, shuffled by the seed.
function requests(arrivals: readonly Arrival[], seed = 1): Request[] {
  const order = mulberry32(seed);

  return arrivals
    .map((arrival) => ({ arrival, key: arrival.tick + order() }))
    .sort((a, b) => a.key - b.key)
    .map(({ arrival }) => arrival)
    .map(({ tick, client, method = "GET", path }, id) => ({
      id,
      time: tick * TICK_MS,
      client,
      method,
      path,
    }));
}

const users = ["10.0.0.4", "10.0.0.9", "10.0.0.15", "10.0.0.23", "10.0.0.42", "10.0.0.77"];

// Stage 1: a dozen requests, one of each kind a café's server is asked.
export const routeTraffic: readonly Request[] = requests(
  [
    ["GET", "/menu"],
    ["GET", "/menu/tea"],
    ["POST", "/orders"],
    ["GET", "/orders/12"],
    ["GET", "/admin"],
    ["GET", "/menu/cake"],
    ["POST", "/menu"],
    ["GET", "/orders"],
    ["GET", "/"],
    ["POST", "/orders"],
    ["GET", "/menu"],
    ["GET", "/orders/7"],
  ].map(([method, path], index) => ({
    tick: index * 2,
    client: users[index % users.length] ?? "10.0.0.1",
    method: method as "GET" | "POST",
    path,
  })),
);

// Stage 2: one request a tick, all asking for the same three pages.
export const cacheTraffic: readonly Request[] = (() => {
  const pick = mulberry32(5);
  const paths = ["/menu", "/prices/tea", "/prices/cake"];

  return requests(
    Array.from({ length: 30 }, (_, tick) => ({
      tick,
      client: users[Math.floor(pick() * users.length)] ?? "10.0.0.1",
      path: paths[Math.floor(pick() * paths.length)] ?? "/menu",
    })),
  );
})();

// Stage 3: one request a tick, more than any one server can take.
export const balanceTraffic: readonly Request[] = (() => {
  const pick = mulberry32(11);

  return requests(
    Array.from({ length: 48 }, (_, tick) => ({
      tick,
      client: users[Math.floor(pick() * users.length)] ?? "10.0.0.1",
      path: "/menu",
    })),
  );
})();

export const bots = ["172.16.6.6", "172.16.6.66"];

// The boss: the users as usual, and from the tenth tick to the fiftieth, two bots that send two
// requests every tick.
export const ddosTraffic: readonly Request[] = (() => {
  const pick = mulberry32(23);
  const arrivals: Arrival[] = [];
  for (let tick = 0; tick < 60; tick++) {
    for (const client of users) {
      if (pick() < 0.1) arrivals.push({ tick, client, path: "/menu" });
    }
    if (tick >= 10 && tick < 50) {
      for (const client of bots) {
        arrivals.push({ tick, client, path: "/menu" }, { tick, client, path: "/menu" });
      }
    }
  }

  return requests(arrivals, 29);
})();
