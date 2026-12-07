import { describe, expect, it } from "vitest";
import type { DebugChallenge, OrderChallenge, SchemeChallenge } from "@/content/island-schema";
import {
  isDebugRight,
  isOrderRight,
  isSchemeRight,
  linesInPlace,
  moveLine,
  orderStart,
  schemeParts,
  slotsRight,
} from "@/lib/game/challenges";

const base = { title: "T", prompt: "P", explanation: "E" };
const order: OrderChallenge = {
  ...base,
  kind: "order",
  id: "island-web-1-1",
  lines: ["<ul>", "  <li>A</li>", "  <li>B</li>", "</ul>"],
};
const scheme: SchemeChallenge = {
  ...base,
  kind: "scheme",
  id: "island-web-1-2",
  slots: [
    { label: "1", part: "Браузер" },
    { label: "2", part: "Сервер" },
    { label: "3", part: "База" },
  ],
  extras: ["Принтер"],
};
const debug: DebugChallenge = {
  ...base,
  kind: "debug",
  id: "island-web-2-1",
  code: ["a", "b", "c"],
  bug: 1,
  fixes: ["x", "y", "z"],
  fix: 2,
};

describe("an order challenge", () => {
  it("starts shuffled, the same way every time, with every line once", () => {
    const start = orderStart(order);

    expect(start).toEqual(orderStart(order));
    expect([...start].sort()).toEqual([0, 1, 2, 3]);
    expect(isOrderRight(start, order)).toBe(false);
  });

  it("never starts solved, even when equal lines could stand in for each other", () => {
    const twins: OrderChallenge = { ...order, id: "twins", lines: ["}", "}", "x"] };
    for (const id of ["a", "b", "c", "d", "e", "f", "g", "h"]) {
      expect(isOrderRight(orderStart({ ...twins, id }), twins)).toBe(false);
    }
  });

  it("is right in order, and equal lines may swap", () => {
    expect(isOrderRight([0, 1, 2, 3], order)).toBe(true);
    expect(isOrderRight([0, 2, 1, 3], order)).toBe(false);
    const twins: OrderChallenge = { ...order, lines: ["a", "}", "}"] };
    expect(isOrderRight([0, 2, 1], twins)).toBe(true);
  });

  it("says how many lines stand in their place", () => {
    expect(linesInPlace([0, 2, 1, 3], order)).toBe(2);
  });

  it("moves a line, clamped to the list", () => {
    expect(moveLine([0, 1, 2], 0, 2)).toEqual([1, 2, 0]);
    expect(moveLine([0, 1, 2], 2, -5)).toEqual([2, 0, 1]);
    expect(moveLine([0, 1, 2], 7, 0)).toEqual([0, 1, 2]);
  });
});

describe("a scheme challenge", () => {
  it("offers every part, extras included, in a fixed order", () => {
    expect([...schemeParts(scheme)].sort()).toEqual(["База", "Браузер", "Принтер", "Сервер"]);
    expect(schemeParts(scheme)).toEqual(schemeParts(scheme));
  });

  it("is right with each slot's part, and says how many slots are right", () => {
    expect(isSchemeRight(["Браузер", "Сервер", "База"], scheme)).toBe(true);
    expect(isSchemeRight(["Браузер", "База", "Сервер"], scheme)).toBe(false);
    expect(isSchemeRight(["Браузер", "Сервер", null], scheme)).toBe(false);
    expect(slotsRight(["Браузер", "Принтер", "База"], scheme)).toBe(2);
  });
});

describe("a debug challenge", () => {
  it("is right with the wrong line and its fix, both", () => {
    expect(isDebugRight(1, 2, debug)).toBe(true);
    expect(isDebugRight(1, 0, debug)).toBe(false);
    expect(isDebugRight(0, 2, debug)).toBe(false);
    expect(isDebugRight(null, null, debug)).toBe(false);
  });
});
