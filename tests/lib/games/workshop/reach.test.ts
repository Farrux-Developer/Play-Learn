// World Workshop's reachability: the search finds where the hero can stand, which coins and which
// way out it can get to, and routes that the engine replays to the same place; a goal behind a
// wall too high has no route; workshop-rewards' coin bot follows the solution's trail to the hidden
// exit, and the starter's to the dead end.

import { describe, expect, it } from "vitest";
import { type Piece, type Rules, type WorkshopLevel } from "@/content/workshop-schema";
import { withPieces } from "@/lib/games/workshop/engine";
import { explore, followCoins, replayRoute, solve } from "@/lib/games/workshop/reach";

const rules: Rules = { gravity: 9.8, jump: 7, run: 4, friction: 20, coyote: 0.1, buffer: 0.1 };
const platform = (left: number, right: number, top: number) => ({
  mesh: { left, right, bottom: top - 0.5, top },
});

// workshop-rewards: the floor runs right to a wall too high to jump (the dead end); ledges climb to
// the left, two metres at a time, to the hidden exit at the top left.
const rewards: WorkshopLevel = {
  width: 22,
  height: 10,
  solids: [
    { mesh: { left: 0, right: 20, bottom: -1, top: 0 } },
    { mesh: { left: 20, right: 22, bottom: -1, top: 4 } },
    platform(4, 6, 2),
    platform(0, 2, 4),
    platform(4, 6, 6),
    platform(0, 2, 8),
  ],
  start: { x: 9, y: 0 },
  goal: { solid: 0, left: 18, right: 20, rest: true },
  exit: { left: 0, right: 1.4, bottom: 8, top: 9.5 },
};
const coin = (column: number, row: number): Piece => ({ kind: "coin", column, row, turn: 0 });
const starterCoins = [coin(11, 0), coin(14, 0), coin(17, 0), coin(19, 1)];
const solutionCoins = [coin(5, 2), coin(1, 4), coin(4, 6), coin(1, 8)];

// The largest step between consecutive coins on the bot's way, in cells (Chebyshev).
const spacings = (coins: readonly Piece[], order: readonly number[]) =>
  order.slice(1).map((index, step) => {
    const a = coins.at(order.at(step) ?? 0);
    const b = coins.at(index);
    return a === undefined || b === undefined
      ? Infinity
      : Math.max(Math.abs(a.column - b.column), Math.abs(a.row - b.row));
  });

describe("explore", () => {
  const reach = explore(rewards, rules);

  it("stands on the floor and on every ledge, and finds the goal and the exit", () => {
    const rows = new Set(reach.cells.map((cell) => cell.row));
    expect([...rows].sort((a, b) => a - b)).toEqual([0, 2, 4, 6, 8]);
    expect(reach.cells.some((cell) => cell.column >= 20)).toBe(false);
    expect(reach.goal).not.toBeNull();
    expect(reach.exit).not.toBeNull();
  });

  it("gives routes that the engine replays to the same place", () => {
    for (const { place, route } of reach.places.filter((_, index) => index % 10 === 0)) {
      const run = replayRoute(rewards, rules, route);
      expect(run.x).toBeCloseTo(place.x, 9);
      expect(run.y).toBeCloseTo(place.y, 9);
    }
  });

  it("proves a level can be beaten, and finds no way over a wall too high", () => {
    const route = solve(rewards, rules);
    expect(route).not.toBeNull();
    const walled: WorkshopLevel = {
      ...rewards,
      solids: [
        ...rewards.solids.slice(0, 2),
        { mesh: { left: 22, right: 30, bottom: -1, top: 0 } },
      ],
      width: 30,
      goal: { solid: 2, left: 24, right: 30, rest: false },
      exit: undefined,
    };
    expect(solve(walled, rules)).toBeNull();
  });

  it("reaches a coin in the air within a jump's arc, and not one above it", () => {
    const level = withPieces(rewards, [coin(10, 1), coin(15, 9)]);
    const coins = explore(level, rules).coins;
    expect(coins.has(0)).toBe(true);
    expect(coins.has(1)).toBe(false);
  });
});

describe("workshop-rewards' coin bot", () => {
  it("follows the solution's trail up the ledges and out through the hidden exit", () => {
    const level = withPieces(rewards, solutionCoins);
    const trail = followCoins(level, rules);
    expect(trail.run.ending).toBe("exited");
    expect(trail.order).toEqual([0, 1, 2, 3]);
    expect(spacings(solutionCoins, trail.order)).toEqual([4, 3, 3]);
    expect([0, 1, 2, 3].every((index) => explore(level, rules).coins.has(index))).toBe(true);
  });

  it("follows the starter's trail to the dead end", () => {
    const trail = followCoins(withPieces(rewards, starterCoins), rules);
    expect(trail.order).toEqual([0, 1, 2, 3]);
    expect(trail.run.ending).not.toBe("exited");
    expect(trail.run.x).toBeGreaterThan(19);
  });

  it("finds the exit through coins too far apart, which the spacing goal then refuses", () => {
    const sparse = [coin(5, 2), coin(1, 8)];
    const trail = followCoins(withPieces(rewards, sparse), rules);
    expect(trail.run.ending).toBe("exited");
    expect(spacings(sparse, trail.order)).toEqual([6]);
  });

  it("goes for the nearest coin first, so a far one on the way can be skipped", () => {
    const skipped = [coin(5, 2), coin(1, 4), coin(5, 6), coin(1, 8)];
    const trail = followCoins(withPieces(rewards, skipped), rules);
    expect(trail.order).toEqual([0, 1, 3]);
  });
});
