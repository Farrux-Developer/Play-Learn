// World Workshop's deck: a published game's pieces become a level whose hero stands in the start
// cell and whose goal is the flag's cell on the solid under it; a start or a flag over nothing
// gives no level; the scene the Lag's cost model draws counts the deck's pieces and the wave's.

import { describe, expect, it } from "vitest";
import type { Piece, Rules } from "@/content/workshop-schema";
import { waveOf } from "@/lib/games/workshop/cost";
import { deckLevel, sceneryOf } from "@/lib/games/workshop/deck";
import { reachedGoal } from "@/lib/games/workshop/engine";
import { replayRoute, solve } from "@/lib/games/workshop/reach";

const piece = (kind: Piece["kind"], column: number, row: number, turn: Piece["turn"] = 0) => ({
  kind,
  column,
  row,
  turn,
});
const rules: Rules = { gravity: 9.8, jump: 7, run: 4, friction: 20, coyote: 0.1, buffer: 0.1 };

// Two platforms, a gap of 2 m, and a third one step up.
const pieces: Piece[] = [
  piece("platform", 0, 0),
  piece("platform", 2, 0),
  piece("platform", 6, 0),
  piece("platform", 8, 1),
  piece("coin", 5, 2),
  piece("lamp", 1, 1),
  piece("spike", 4, 0),
];

describe("deckLevel", () => {
  it("stands the hero in the start cell and puts the goal on the solid under the flag", () => {
    const level = deckLevel({ pieces, start: { column: 0, row: 1 }, flag: { column: 9, row: 2 } });
    expect(level).not.toBeNull();
    expect(level?.start).toEqual({ x: 0.5, y: 1 });
    expect(level?.goal).toEqual({ solid: 3, left: 9, right: 10, rest: false });
    expect(level?.solids).toHaveLength(4);
    expect(level?.coins).toEqual([{ x: 5.5, y: 2.5 }]);
    expect(level?.spikes).toEqual([{ left: 4, right: 5, bottom: 0, top: 0.5 }]);
  });

  it("gives no level when the start or the flag stands over nothing", () => {
    expect(deckLevel({ pieces, start: { column: 4, row: 1 }, flag: { column: 9, row: 2 } })).toBe(
      null,
    );
    expect(deckLevel({ pieces, start: { column: 0, row: 1 }, flag: { column: 9, row: 3 } })).toBe(
      null,
    );
    expect(
      deckLevel({ pieces: [], start: { column: 0, row: 0 }, flag: { column: 1, row: 0 } }),
    ).toBe(null);
  });

  it("can be proved beatable by the solver", () => {
    const level = deckLevel({ pieces, start: { column: 0, row: 1 }, flag: { column: 9, row: 2 } });
    if (level === null) throw new Error("the deck makes a level");
    const route = solve(level, rules);
    expect(route).not.toBeNull();
    if (route !== null) expect(reachedGoal(level, replayRoute(level, rules, route))).toBe(true);
  });
});

describe("sceneryOf", () => {
  it("counts the deck's pieces by group, and the wave's coins and particles", () => {
    const wave = waveOf(5);
    expect(sceneryOf(pieces, 5)).toEqual({
      tiles: 4,
      coins: 1 + wave.coins,
      spikes: 1,
      crates: 0,
      lamps: 1,
      projectiles: 0,
      particles: wave.particles,
    });
  });
});
