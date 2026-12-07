import { describe, expect, it } from "vitest";
import {
  COLOUR_TOLERANCE,
  type Piece,
  TOLERANCE,
  compareSnapshots,
  pieceTag,
} from "@/lib/games/web/compare";

const piece = (key: string, parent: string, x: number, y = 150, extra: Partial<Piece> = {}) => ({
  key,
  parent,
  x,
  y,
  width: 40,
  height: 16,
  colour: null,
  ...extra,
});

// The sketch of the flex bridge: a bridge holding four planks, 8 px apart, and a green island.
const bridge = piece("div.bridge", "body", 148, 150, { width: 184 });
const planks = [0, 1, 2, 3].map((index) => piece("img.plank", "div.bridge", 148 + index * 48));
const island = piece("div.island", "body", 332, 154, {
  width: 148,
  height: 12,
  colour: [76, 175, 80, 255],
});
const sketch = [island, bridge, ...planks];

describe("the comparison of a world with its sketch", () => {
  it("passes the sketch itself, in any order of its pieces", () => {
    expect(compareSnapshots(sketch, sketch)).toEqual({ matched: 6, total: 6, problems: [] });
    expect(compareSnapshots([...sketch].reverse(), sketch).problems).toEqual([]);
  });

  it("does not fail for sub-pixel rounding, of any zoom or screen, up to the tolerance", () => {
    // What a zoom of 110 %, 125 % or 150 %, or a screen of 1.5 or 3 device pixels, does to boxes:
    // fractions of a pixel, in either direction.
    for (const jitter of [0.25, 0.5, 0.75, 1, 1.5, -1.5, TOLERANCE, -TOLERANCE]) {
      const shaken = sketch.map((each) => ({
        ...each,
        x: each.x + jitter,
        y: each.y - jitter,
        width: each.width + jitter / 2,
      }));
      expect(compareSnapshots(shaken, sketch).problems, String(jitter)).toEqual([]);
    }
  });

  it("does not fail for the rounding of colour spaces", () => {
    const tinted = sketch.map((each) =>
      each.colour
        ? {
            ...each,
            colour: [
              each.colour[0] + COLOUR_TOLERANCE,
              each.colour[1] - COLOUR_TOLERANCE,
              each.colour[2],
              255,
            ] as const,
          }
        : each,
    );
    expect(compareSnapshots(tinted, sketch).problems).toEqual([]);
  });

  it("says how far a piece is from its place, once past the tolerance", () => {
    const moved = sketch.map((each) =>
      each.key === "div.island" ? { ...each, x: each.x - 48, y: each.y + 1 } : each,
    );
    expect(compareSnapshots(moved, sketch)).toEqual({
      matched: 5,
      total: 6,
      problems: [{ kind: "place", piece: "div.island", dx: 48, dy: 0 }],
    });
    const nudged = sketch.map((each) =>
      each.key === "div.island" ? { ...each, y: each.y - (TOLERANCE + 1) } : each,
    );
    expect(compareSnapshots(nudged, sketch).problems).toEqual([
      { kind: "place", piece: "div.island", dx: 0, dy: TOLERANCE + 1 },
    ]);
  });

  it("finds planks stacked in a column instead of a row, and a bridge too short", () => {
    // No flex: the planks stand on each other and the bridge is one plank wide.
    const column = [
      island,
      { ...bridge, width: 40, height: 64 },
      ...[0, 1, 2, 3].map((index) => piece("img.plank", "div.bridge", 148, 150 + index * 16)),
    ];
    const { matched, problems } = compareSnapshots(column, sketch);
    expect(matched).toBe(2);
    expect(problems).toEqual([
      {
        kind: "size",
        piece: "div.bridge",
        width: 40,
        height: 64,
        targetWidth: 184,
        targetHeight: 16,
      },
      // The second plank of the column is paired with the second of the row.
      { kind: "place", piece: "img.plank", dx: 48, dy: -16 },
    ]);
  });

  it("finds a wrong colour, and a colour where the sketch has none", () => {
    const grey = sketch.map((each) =>
      each.key === "div.island" ? { ...each, colour: [128, 128, 128, 255] as const } : each,
    );
    expect(compareSnapshots(grey, sketch).problems).toEqual([
      { kind: "colour", piece: "div.island", colour: "#4caf50" },
    ]);
    const painted = sketch.map((each) =>
      each.key === "div.bridge" ? { ...each, colour: [255, 0, 0, 255] as const } : each,
    );
    expect(compareSnapshots(painted, sketch).problems).toEqual([
      { kind: "colour", piece: "div.bridge", colour: null },
    ]);
  });

  it("tells a piece in the wrong place in the tree from a missing or an extra one", () => {
    // One plank left outside the bridge.
    const outside = [island, bridge, ...planks.slice(0, 3), piece("img.plank", "body", 0, 0)];
    expect(compareSnapshots(outside, sketch).problems).toEqual([
      { kind: "parent", piece: "img.plank", parent: "div.bridge", count: 1 },
    ]);
    // One plank short, and a lever the sketch does not have.
    const short = [island, bridge, ...planks.slice(1), piece("button.lever", "body", 424, 126)];
    expect(compareSnapshots(short, sketch).problems.slice(0, 2)).toEqual([
      { kind: "missing", piece: "img.plank", parent: "div.bridge", count: 1 },
      { kind: "extra", piece: "button.lever", parent: "body", count: 1 },
    ]);
  });

  it("counts an empty world as nothing matched", () => {
    expect(compareSnapshots([], sketch)).toMatchObject({ matched: 0, total: 6 });
  });
});

describe("pieceTag", () => {
  it("writes a piece as the tag the learner types", () => {
    expect(pieceTag("img.plank")).toBe('<img class="plank">');
    expect(pieceTag("div.big.island")).toBe('<div class="big island">');
    expect(pieceTag("button")).toBe("<button>");
    expect(pieceTag("body")).toBe("<body>");
  });
});
