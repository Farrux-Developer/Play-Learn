// The dock's traffic: the same on every run, shaped by its description (rate, mix, waves, bots,
// tokens, payments and their double clicks), and in the order the simulation needs.

import { describe, expect, it } from "vitest";
import {
  ADMIN,
  TICK_MS,
  type TrafficSpec,
  USERS,
  headersFor,
  isBot,
  random,
  requests,
  tickOf,
  trafficFor,
} from "@/lib/games/warehouse/traffic";

const shop: TrafficSpec = {
  seed: 7,
  seconds: 20,
  rps: 5,
  mix: [
    { path: "/products/:id", ids: [1, 4], weight: 3 },
    { method: "POST", path: "/orders", body: { item: "tea" } },
    { method: "POST", path: "/pay", pay: true },
    { path: "/admin", role: "admin", weight: 0.5 },
  ],
};

describe("the generator of numbers", () => {
  it("gives the same numbers for the same seed, and others for another", () => {
    const a = random(3);
    const b = random(3);
    const c = random(4);
    const first = Array.from({ length: 5 }, a);
    expect(Array.from({ length: 5 }, b)).toEqual(first);
    expect(Array.from({ length: 5 }, c)).not.toEqual(first);
    for (const value of first) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("hand-made traffic", () => {
  const arrivals = [
    { tick: 2, client: USERS[0], path: "/b" },
    { tick: 0, client: USERS[1], method: "POST" as const, path: "/a", body: { n: 1 } },
    { tick: 2, client: ADMIN, path: "/c", headers: headersFor(ADMIN, "admin") },
  ];

  it("numbers the requests in the order they arrive, with defaults filled in", () => {
    const traffic = requests(arrivals);
    expect(traffic.map((request) => request.id)).toEqual([0, 1, 2]);
    expect(traffic[0]).toEqual({
      id: 0,
      time: 0,
      client: USERS[1],
      method: "POST",
      path: "/a",
      headers: {},
      body: { n: 1 },
    });
    expect(traffic.slice(1).map((request) => request.time)).toEqual([2 * TICK_MS, 2 * TICK_MS]);
    expect(traffic.find((request) => request.path === "/b")).toMatchObject({
      method: "GET",
      headers: {},
      body: null,
    });
  });

  it("shuffles the requests of one tick by the seed, the same way every time", () => {
    const order = (seed: number) => requests(arrivals, seed).map((request) => request.path);
    expect(order(1)).toEqual(order(1));
    const orders = new Set(Array.from({ length: 8 }, (_, seed) => order(seed).join()));
    expect(orders.size).toBe(2);
  });

  it("reads a request's tick from its time", () => {
    expect(tickOf({ time: 700 })).toBe(7);
  });
});

describe("tokens", () => {
  it("gives a customer and an administrator a token with their role, and the anonymous none", () => {
    expect(headersFor("10.0.0.4", "customer")).toEqual({ token: "t-4", role: "customer" });
    expect(headersFor(ADMIN, "admin")).toEqual({ token: "t-admin-2", role: "admin" });
    expect(headersFor("10.0.0.4", "none")).toEqual({});
  });

  it("tells bots by their range of addresses", () => {
    expect(isBot("172.16.6.6")).toBe(true);
    expect(USERS.some(isBot)).toBe(false);
  });
});

describe("a generated shift", () => {
  it("is the same on every run, and another with another seed", () => {
    expect(trafficFor(shop)).toEqual(trafficFor(shop));
    expect(trafficFor({ ...shop, seed: 8 })).not.toEqual(trafficFor(shop));
  });

  it("arrives in order, numbered, inside the shift", () => {
    const traffic = trafficFor(shop);
    traffic.forEach((request, index) => {
      expect(request.id).toBe(index);
      if (index > 0) expect(request.time).toBeGreaterThanOrEqual(traffic[index - 1].time);
    });
    expect(Math.max(...traffic.map(tickOf))).toBeLessThan(shop.seconds * 10 + 4);
  });

  it("sends about the rate it is given, which the load slider changes", () => {
    const count = (rps: number) => trafficFor(shop, rps).length;
    // 20 seconds at 5 a second is 100 on average; Poisson's spread is about 10.
    expect(count(5)).toBeGreaterThan(70);
    expect(count(5)).toBeLessThan(130);
    expect(count(20)).toBeGreaterThan(3 * count(5));
    expect(count(0)).toBe(0);
  });

  it("follows the mix: weights, ids, bodies and roles", () => {
    const traffic = trafficFor(shop, 50);
    const products = traffic.filter((request) => request.path.startsWith("/products/"));
    const orders = traffic.filter((request) => request.path === "/orders");
    expect(products.length).toBeGreaterThan(2 * orders.length);
    for (const request of products) {
      const id = Number(request.path.split("/")[2]);
      expect(id).toBeGreaterThanOrEqual(1);
      expect(id).toBeLessThanOrEqual(4);
    }
    expect(orders.every((request) => request.method === "POST")).toBe(true);
    expect(orders[0]?.body).toEqual({ item: "tea" });
    const admins = traffic.filter((request) => request.path === "/admin");
    expect(admins.length).toBeGreaterThan(0);
    expect(admins.every((request) => request.headers.role === "admin")).toBe(true);
    expect(products.every((request) => request.headers.role === "customer")).toBe(true);
  });

  it("sends a share of requests without a token", () => {
    const traffic = trafficFor({ ...shop, anonymous: 0.25 }, 50);
    const anonymous = traffic.filter((request) => request.headers.token === undefined);
    expect(anonymous.length / traffic.length).toBeGreaterThan(0.15);
    expect(anonymous.length / traffic.length).toBeLessThan(0.35);
    expect(anonymous.every((request) => request.headers.role === undefined)).toBe(true);
  });

  it("gives every payment its own order and key, and sends a share of them twice", () => {
    const pays = (doubleClick: number) =>
      trafficFor({ ...shop, doubleClick }, 50).filter((request) => request.path === "/pay");
    const once = pays(0);
    const keys = once.map((request) => request.headers.idempotencyKey);
    expect(new Set(keys).size).toBe(once.length);
    for (const request of once) {
      expect(request.body).toMatchObject({ id: expect.stringMatching(/^o-\d+$/) as string });
      expect(request.headers.idempotencyKey).toBe(`k-${(request.body as { id: string }).id}`);
    }
    const twice = pays(0.5);
    const byKey = new Map<string, typeof twice>();
    for (const request of twice) {
      const key = request.headers.idempotencyKey ?? "";
      byKey.set(key, [...(byKey.get(key) ?? []), request]);
    }
    const doubled = [...byKey.values()].filter((group) => group.length === 2);
    expect(doubled.length).toBeGreaterThan(0);
    expect([...byKey.values()].every((group) => group.length <= 2)).toBe(true);
    for (const [first, second] of doubled) {
      expect(second.body).toEqual(first.body);
      expect(second.client).toBe(first.client);
      const apart = tickOf(second) - tickOf(first);
      expect(apart).toBeGreaterThanOrEqual(1);
      expect(apart).toBeLessThanOrEqual(3);
    }
  });

  it("multiplies the rate during a wave", () => {
    const traffic = trafficFor({ ...shop, seconds: 30, waves: [{ from: 10, to: 20, factor: 10 }] });
    const inSeconds = (from: number, to: number) =>
      traffic.filter((request) => tickOf(request) >= from * 10 && tickOf(request) < to * 10).length;
    expect(inSeconds(10, 20)).toBeGreaterThan(6 * inSeconds(0, 10));
    expect(inSeconds(10, 20)).toBeGreaterThan(6 * inSeconds(20, 30));
  });

  it("adds bots that keep their beat, inside their window", () => {
    const traffic = trafficFor({
      ...shop,
      bots: { count: 3, rps: 5, from: 4, to: 14, path: "/products/1" },
    });
    const bots = traffic.filter((request) => isBot(request.client));
    expect(new Set(bots.map((request) => request.client)).size).toBe(3);
    // Five a second for ten seconds, each.
    expect(bots.length).toBe(3 * 50);
    for (const request of bots) {
      expect(tickOf(request)).toBeGreaterThanOrEqual(40);
      expect(tickOf(request)).toBeLessThan(140);
      expect(request.path).toBe("/products/1");
      expect(request.headers.token).toBeDefined();
    }
  });
});
