// Reachability over jump arcs (docs/superpowers/specs/2026-12-11-world-workshop-design.md,
// sections 3 and 4): where the hero can stand on a level under given rules, which coins and which
// way out it can get to, and a route to each as an InputScript that the engine replays.
//
// The search starts from the hero at rest and tries a small set of moves from every place it can
// stand at rest: walks of a few lengths and jumps that hold a direction for a few lengths, each
// played by the engine itself until the hero is at rest again. A route is the moves one after
// another; each begins at rest, so the moves played in one run give the same run, tick for tick.
// The search is a lower bound: a place it does not find may still be reachable by a finer move.
// Enemies are left out (they move in time, and a route is searched move by move); a pushed crate
// changes the level, so a route through crates holds only if replaying it on the level agrees.
//
// Pure and deterministic.

import {
  type InputScript,
  type Keys,
  type Rules,
  TICK_RATE,
  type WorkshopLevel,
} from "@/content/workshop-schema";
import { type Run, reachedGoal, replay, simulate } from "@/lib/games/workshop/engine";

const EPSILON = 1e-6;
// Places closer than this along x are one place.
const GRAIN = 0.25;
// How long one move may last.
const MOVE_SECONDS = 4;
// How many places a search visits at most.
const MAX_PLACES = 300;

const NONE: Keys = { left: false, right: false, jump: false };
const keysOf = (direction: -1 | 0 | 1, jump: boolean): Keys => ({
  left: direction < 0,
  right: direction > 0,
  jump,
});

// The moves tried from every place: walks of 4, 12 and 30 ticks either way, jumps that hold a
// direction for 10, 24, 48 or 90 ticks either way, and a jump straight up.
const WALKS = [4, 12, 30];
const HOLDS = [10, 24, 48, 90];

const MOVES: InputScript[] = [
  ...([1, -1] as const).flatMap((direction) => [
    ...WALKS.map((ticks) => [
      { tick: 0, keys: keysOf(direction, false) },
      { tick: ticks, keys: NONE },
    ]),
    ...HOLDS.map((ticks) => [
      { tick: 0, keys: keysOf(direction, true) },
      { tick: 1, keys: keysOf(direction, false) },
      { tick: ticks, keys: NONE },
    ]),
  ]),
  [
    { tick: 0, keys: keysOf(0, true) },
    { tick: 1, keys: NONE },
  ],
];

export type Place = { x: number; y: number };

// A route: the keys from where it begins, and how many ticks they last.
export type Route = { script: InputScript; ticks: number };

// What one move from one place does.
type Step = {
  move: InputScript;
  ticks: number;
  rest: Place | null;
  ending: Run["ending"];
  coins: number[];
  goal: boolean;
};

// The moves from each place already played, by the place's key: one search's work, kept for the
// next search on the same level and rules.
export type Memo = Map<string, Step[]>;

const keyOf = (place: Place) =>
  `${String(Math.round(place.x / GRAIN))}:${String(Math.round(place.y * 100))}`;

const shifted = (script: InputScript, offset: number): InputScript =>
  script.map((entry) => ({ tick: entry.tick + offset, keys: entry.keys }));

const joined = (route: Route, move: InputScript, ticks: number): Route => ({
  script: [...route.script, ...shifted(move, route.ticks)],
  ticks: route.ticks + ticks,
});

function stepsFrom(level: WorkshopLevel, rules: Rules, place: Place, memo: Memo): Step[] {
  const key = keyOf(place);
  const known = memo.get(key);
  if (known !== undefined) return known;
  const steps = MOVES.map((move) => {
    const run = simulate({ ...level, start: place }, rules, replay(move), {
      frames: false,
      maxSeconds: MOVE_SECONDS,
    });

    return {
      move,
      ticks: run.ticks,
      rest: run.ending === "stopped" ? { x: run.x, y: run.y } : null,
      ending: run.ending,
      coins: run.coins.map((coin) => coin.index),
      goal: reachedGoal(level, run),
    };
  });
  memo.set(key, steps);

  return steps;
}

export type Reach = {
  // Every place it can stand at rest, with the route there.
  places: { place: Place; route: Route }[];
  // The cells it can stand in: a column from the left and the row its feet are in.
  cells: { column: number; row: number }[];
  // For each coin it can touch, the route that touches it first, where that route comes to rest
  // (null when its last move ended otherwise), and how its last move ended.
  coins: Map<number, { route: Route; rest: Place | null; ending: Run["ending"] }>;
  // A route to the level's goal, and one out through its exit.
  goal: Route | null;
  exit: Route | null;
};

// Searches `level` from `from` (its start unless given), fewest moves first.
export function explore(
  level: WorkshopLevel,
  rules: Rules,
  from: Place = level.start,
  memo: Memo = new Map(),
): Reach {
  const still: WorkshopLevel = { ...level, enemies: [] };
  const places: Reach["places"] = [{ place: from, route: { script: [], ticks: 0 } }];
  const seen = new Set([keyOf(from)]);
  const coins: Reach["coins"] = new Map();
  let goal: Route | null = null;
  let exit: Route | null = null;
  // The places found are appended as it goes, and visited in turn.
  for (const current of places) {
    if (places.length > MAX_PLACES) break;
    for (const step of stepsFrom(still, rules, current.place, memo)) {
      const route = joined(current.route, step.move, step.ticks);
      for (const coin of step.coins) {
        if (!coins.has(coin)) coins.set(coin, { route, rest: step.rest, ending: step.ending });
      }
      if (step.ending === "exited") exit ??= route;
      if (step.goal) goal ??= route;
      if (step.rest === null || seen.has(keyOf(step.rest))) continue;
      seen.add(keyOf(step.rest));
      places.push({ place: step.rest, route });
    }
  }
  const cells = new Map<string, { column: number; row: number }>();
  for (const { place } of places) {
    const cell = { column: Math.floor(place.x), row: Math.floor(place.y + EPSILON) };
    cells.set(`${String(cell.column)}:${String(cell.row)}`, cell);
  }

  return { places, cells: [...cells.values()], coins, goal, exit };
}

// Plays a route on the level from its start.
export function replayRoute(level: WorkshopLevel, rules: Rules, route: Route): Run {
  return simulate(level, rules, replay(route.script), {
    frames: false,
    maxSeconds: route.ticks / TICK_RATE + 1,
  });
}

// A proof that a level can be beaten: a route to its goal that, replayed on the level itself,
// gets there; or null.
export function solve(level: WorkshopLevel, rules: Rules): Route | null {
  const { goal } = explore(level, rules);
  if (goal === null) return null;

  return reachedGoal(level, replayRoute(level, rules, goal)) ? goal : null;
}

// How far it walks right, at most, when no coin is left in reach.
const WANDER_TICKS = 600;

export type CoinTrail = {
  // Everything it pressed, from the start.
  script: InputScript;
  // The coins in the order it took them, and how the replayed run ended.
  order: number[];
  run: Run;
};

// workshop-rewards' coin bot: from where it stands, it goes for the nearest coin (as the crow
// flies) it can reach that it has not taken, then the next, and with none left in reach it walks
// right. A coin taken on a move that leaves through the exit ends its way. The whole way is then
// replayed on the level, which says which coins it took, in which order, and how it ended.
export function followCoins(level: WorkshopLevel, rules: Rules): CoinTrail {
  const coins = level.coins ?? [];
  const memo: Memo = new Map();
  let route: Route = { script: [], ticks: 0 };
  let place: Place = level.start;
  const taken = new Set<number>();
  // Each round takes at least one coin more.
  while (taken.size < coins.length) {
    const reach = explore(level, rules, place, memo);
    const here = place;
    const nearest = [...reach.coins.entries()]
      .filter(
        ([index, found]) =>
          !taken.has(index) &&
          (found.rest !== null || found.ending === "exited" || found.ending === "reached"),
      )
      .map(([index, found]) => ({ index, found, coin: coins.at(index) ?? here }))
      .sort(
        (a, b) =>
          Math.hypot(a.coin.x - here.x, a.coin.y - here.y) -
            Math.hypot(b.coin.x - here.x, b.coin.y - here.y) || a.index - b.index,
      )
      .at(0);
    if (nearest === undefined) break;
    const { found } = nearest;
    route = joined(route, found.route.script, found.route.ticks);
    if (found.rest === null) return finish(level, rules, route, false);
    // Every coin the way there touched is taken.
    const run = simulate(
      { ...level, enemies: [], start: here },
      rules,
      replay(found.route.script),
      {
        frames: false,
        maxSeconds: found.route.ticks / TICK_RATE + 1,
      },
    );
    for (const coin of run.coins) taken.add(coin.index);
    taken.add(nearest.index);
    place = found.rest;
  }

  return finish(level, rules, route, true);
}

// The trail replayed on the level, after a walk to the right if `wander`.
function finish(level: WorkshopLevel, rules: Rules, route: Route, wander: boolean): CoinTrail {
  const script: InputScript = wander
    ? [
        ...route.script,
        { tick: route.ticks, keys: keysOf(1, false) },
        { tick: route.ticks + WANDER_TICKS, keys: NONE },
      ]
    : route.script;
  const run = replayRoute(level, rules, {
    script,
    ticks: route.ticks + (wander ? WANDER_TICKS : 0),
  });

  return { script, order: run.coins.map((coin) => coin.index), run };
}
