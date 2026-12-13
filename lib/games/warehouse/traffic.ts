// The requests that reach the dock of Warehouse-Server, the Backend island's game
// (docs/superpowers/specs/2026-12-11-warehouse-server-design.md). Generated from seeds, so every
// run, every device and every test sees the same traffic. Copied from Server Dispatcher's
// lib/games/backend/traffic.ts and grown: headers, bodies, idempotency keys, and a generator of
// whole shifts (`trafficFor`) for the missions with a load slider and for the boss.

// One tick of the simulation, in milliseconds.
export const TICK_MS = 100;

export type Method = "GET" | "POST" | "PUT" | "DELETE";

// What a token proves about its owner. The dock has already checked the token's signature.
export type Role = "customer" | "admin";

export type JsonValue =
  null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };

export type Headers = {
  token?: string;
  role?: Role;
  // The same for both clicks of a double-clicked payment.
  idempotencyKey?: string;
};

export type Request = {
  id: number;
  // When it arrives at the dock, in milliseconds from the start.
  time: number;
  // Who sent it: an address such as "10.0.0.4".
  client: string;
  method: Method;
  path: string;
  headers: Headers;
  body: JsonValue;
};

// mulberry32: a small generator of numbers from 0 to 1, the same for the same seed. A copy until
// the shared lib/random.ts exists (step G0 of the redesign).
export function random(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Arrival = {
  tick: number;
  client: string;
  method?: Method;
  path: string;
  headers?: Headers;
  body?: JsonValue;
};

// Requests that arrive in the same tick come in an order of their own, shuffled by the seed. For
// the missions' hand-made traffic.
export function requests(arrivals: readonly Arrival[], seed = 1): Request[] {
  const order = random(seed);

  return arrivals
    .map((arrival) => ({ arrival, key: arrival.tick + order() }))
    .sort((a, b) => a.key - b.key)
    .map(({ arrival }, id) => ({
      id,
      time: arrival.tick * TICK_MS,
      client: arrival.client,
      method: arrival.method ?? "GET",
      path: arrival.path,
      headers: { ...arrival.headers },
      body: arrival.body ?? null,
    }));
}

export const tickOf = (request: Pick<Request, "time">) => Math.round(request.time / TICK_MS);

// The customers of the hand-made traffic, and the one administrator.
export const USERS = [
  "10.0.0.4",
  "10.0.0.9",
  "10.0.0.15",
  "10.0.0.23",
  "10.0.0.42",
  "10.0.0.77",
] as const;
export const ADMIN = "10.0.0.2";

// Bots come from their own range; the learner's code sees only the address, as a server does.
export const isBot = (client: string) => client.startsWith("172.16.");
const botAddress = (n: number) => `172.16.6.${String(6 + n)}`;
// The customers of a generated shift.
const userAddress = (n: number) => `10.1.${String(Math.floor(n / 200))}.${String(10 + (n % 200))}`;

const lastPart = (client: string) => client.split(".").at(-1) ?? client;

// The headers of a request sent by someone with this role, or by someone without a token.
export function headersFor(client: string, role: Role | "none"): Headers {
  if (role === "none") return {};
  if (role === "admin") return { token: `t-admin-${lastPart(client)}`, role };

  return { token: `t-${lastPart(client)}`, role };
}

// One kind of request in a shift's mix.
export type Ask = {
  method?: Method;
  // ":id" is replaced by a whole number drawn from `ids`.
  path: string;
  weight?: number;
  ids?: readonly [number, number];
  // Copied into every such request. A payment makes its own.
  body?: JsonValue;
  // Who sends it; a customer when left out.
  role?: Role | "none";
  // A payment: the body is `{ id, amount }` with an order number of its own, and it carries an
  // idempotency key; `doubleClick` of them are sent twice.
  pay?: boolean;
};

// From `from` to `to` seconds, the customers send `factor` times as many requests.
export type Wave = { from: number; to: number; factor: number };

// Bots that send `rps` requests a second each, all to one address, as evenly as a machine does.
export type BotSpec = {
  count: number;
  rps: number;
  from: number;
  to: number;
  path: string;
  method?: Method;
};

export type TrafficSpec = {
  seed: number;
  seconds: number;
  // The customers' requests per second, on average; a load slider changes it.
  rps: number;
  mix: readonly Ask[];
  // How many different customers there are.
  clients?: number;
  // The share of the customers' requests sent without a token.
  anonymous?: number;
  waves?: readonly Wave[];
  bots?: BotSpec;
  // The share of payments that are sent twice, 1 to 3 ticks apart, with the same key.
  doubleClick?: number;
};

// How many arrivals a tick gets when `rate` are expected: Knuth's method, from the seeded draws.
function poisson(rate: number, draw: () => number): number {
  const limit = Math.exp(-rate);
  let count = 0;
  let product = draw();
  while (product > limit) {
    count += 1;
    product *= draw();
  }

  return count;
}

const TICKS_PER_SECOND = 1000 / TICK_MS;

// A whole shift, from its description. `rps` overrides the description's own rate.
export function trafficFor(spec: TrafficSpec, rps = spec.rps): Request[] {
  const draw = random(spec.seed);
  const clients = Math.max(1, spec.clients ?? 12);
  const weights = spec.mix.map((ask) => ask.weight ?? 1);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const pickAsk = () => {
    let left = draw() * totalWeight;
    for (const [index, ask] of spec.mix.entries()) {
      left -= weights[index] ?? 0;
      if (left < 0) return ask;
    }

    return spec.mix.at(-1);
  };
  const factorAt = (second: number) =>
    (spec.waves ?? [])
      .filter((wave) => second >= wave.from && second < wave.to)
      .reduce((factor, wave) => factor * wave.factor, 1);
  const arrivals: Arrival[] = [];
  let orders = 0;
  const ticks = Math.round(spec.seconds * TICKS_PER_SECOND);
  for (let tick = 0; tick < ticks; tick++) {
    const rate = (Math.max(0, rps) * factorAt(tick / TICKS_PER_SECOND)) / TICKS_PER_SECOND;
    const count = poisson(rate, draw);
    for (let n = 0; n < count; n++) {
      const ask = pickAsk();
      if (!ask) break;
      const client = userAddress(Math.floor(draw() * clients));
      const role = draw() < (spec.anonymous ?? 0) ? "none" : (ask.role ?? "customer");
      const [low, high] = ask.ids ?? [1, 9];
      const id = low + Math.floor(draw() * (high - low + 1));
      const path = ask.path.replaceAll(":id", String(id));
      const arrival: Arrival = {
        tick,
        client,
        method: ask.method ?? "GET",
        path,
        headers: headersFor(client, role),
        body: ask.body ?? null,
      };
      if (ask.pay) {
        orders += 1;
        const order = `o-${String(orders)}`;
        const amount = 5 * (1 + Math.floor(draw() * 19));
        arrival.body = { id: order, amount };
        arrival.headers = { ...arrival.headers, idempotencyKey: `k-${order}` };
        if (draw() < (spec.doubleClick ?? 0)) {
          arrivals.push({ ...arrival, tick: tick + 1 + Math.floor(draw() * 3) });
        }
      }
      arrivals.push(arrival);
    }
  }
  const bots = spec.bots;
  if (bots) {
    const every = TICKS_PER_SECOND / bots.rps;
    for (let bot = 0; bot < bots.count; bot++) {
      const client = botAddress(bot);
      const from = Math.round(bots.from * TICKS_PER_SECOND);
      const to = Math.round(bots.to * TICKS_PER_SECOND);
      // Each bot starts a little apart from the others, then keeps its beat.
      for (let at = from + (bot % Math.max(1, Math.floor(every))); at < to; at += every) {
        arrivals.push({
          tick: Math.floor(at),
          client,
          method: bots.method ?? "GET",
          path: bots.path,
          headers: headersFor(client, "customer"),
        });
      }
    }
  }

  return requests(arrivals, spec.seed + 1);
}
