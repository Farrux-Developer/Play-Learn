// The boss's deck as a level (docs/superpowers/specs/2026-12-11-world-workshop-design.md, section 3,
// "The boss"): a published game's pieces on the deck of DECK_COLUMNS by DECK_ROWS cells of 1 m,
// with the hero standing in its start cell and the flag in its flag cell, and the scene the Lag's
// cost model draws at a wave. The deck has no floor of its own: what is not built is a pit.
//
// Pure: the page, the worker and Node turn a game into the same level.

import {
  DECK_COLUMNS,
  DECK_ROWS,
  type Piece,
  type SceneryGroup,
  type WorkshopLevel,
} from "@/content/workshop-schema";
import { type Scenery, waveOf } from "@/lib/games/workshop/cost";
import { colliderOf, withPieces } from "@/lib/games/workshop/engine";
import type { Cell } from "@/lib/games/workshop/share";

// What a level on the deck is: its pieces, and the cells of the start and the flag.
export type Deck = { pieces: readonly Piece[]; start: Cell; flag: Cell };

const EPSILON = 1e-9;

// The solid the hero would stand on in `cell`: one whose top is the cell's bottom, under the
// cell's middle. The last one placed wins, as it is drawn on top.
function solidUnder(level: WorkshopLevel, cell: Cell): number {
  const middle = cell.column + 0.5;
  let found = -1;
  level.solids.forEach((solid, index) => {
    const box = colliderOf(solid);
    if (Math.abs(box.top - cell.row) < EPSILON && box.left <= middle && middle <= box.right) {
      found = index;
    }
  });

  return found;
}

// The deck as a level: the start stands on a solid, and the goal is the flag's cell on the solid
// under it, reached by standing there once. Null when the start or the flag stands on nothing.
export function deckLevel(deck: Deck): WorkshopLevel | null {
  const built = withPieces(
    {
      width: DECK_COLUMNS,
      height: DECK_ROWS,
      solids: [],
      start: { x: deck.start.column + 0.5, y: deck.start.row },
      goal: { solid: -1, left: deck.flag.column, right: deck.flag.column + 1, rest: false },
    },
    deck.pieces,
  );
  const goal = solidUnder(built, deck.flag);
  if (solidUnder(built, deck.start) < 0 || goal < 0) return null;

  return { ...built, goal: { ...built.goal, solid: goal } };
}

// The deck while it is being built, for the scene: the hero waits over the start's cell, or at the
// left where there is none yet, and the flag is nowhere until it stands on something.
export function draftLevel(pieces: readonly Piece[], start: Cell | undefined): WorkshopLevel {
  return withPieces(
    {
      width: DECK_COLUMNS,
      height: DECK_ROWS,
      solids: [],
      start: start ? { x: start.column + 0.5, y: start.row } : { x: 1.5, y: 1 },
      goal: { solid: -1, left: Number.NaN, right: Number.NaN, rest: false },
    },
    pieces,
  );
}

const count = (pieces: readonly Piece[], kind: Piece["kind"]) =>
  pieces.filter((piece) => piece.kind === kind).length;

// What the cost model draws of the deck at the Lag's `wave`: the deck's own pieces, and the coins
// and particles the wave brings. The projectiles' count is the attack's own.
export function sceneryOf(pieces: readonly Piece[], wave: number): Scenery {
  const attack = waveOf(wave);
  const scenery: Record<SceneryGroup, number> = {
    tiles: count(pieces, "platform"),
    coins: count(pieces, "coin") + attack.coins,
    spikes: count(pieces, "spike"),
    crates: count(pieces, "crate"),
    lamps: count(pieces, "lamp"),
    projectiles: 0,
    particles: attack.particles,
  };

  return scenery;
}
