import { describe, expect, it } from "vitest";
import type { BlocksChallenge, Placement } from "@/content/world-schema";
import {
  isArrangementAccepted,
  moveBlock,
  nestBlock,
  placeBlock,
  settleDepths,
} from "@/lib/world/blocks";

const challenge: BlocksChallenge = {
  id: "world-web-skeleton-1",
  title: "",
  goal: "",
  success: "",
  hints: ["?", "?", "?"],
  kind: "blocks",
  blocks: [
    { id: "html", html: "<html>" },
    { id: "body", html: "<body>" },
    { id: "h1", html: "<h1>" },
    { id: "div", html: "<div>" },
  ],
  accepted: [
    [
      { block: "html", depth: 0 },
      { block: "body", depth: 1 },
      { block: "h1", depth: 2 },
    ],
  ],
};

const at = (...pairs: [string, number][]): Placement[] =>
  pairs.map(([block, depth]) => ({ block, depth }));

describe("isArrangementAccepted", () => {
  it("accepts an accepted arrangement", () => {
    expect(isArrangementAccepted(at(["html", 0], ["body", 1], ["h1", 2]), challenge)).toBe(true);
  });

  it("rejects a wrong order, a wrong depth, a distractor and a missing block", () => {
    expect(isArrangementAccepted(at(["body", 0], ["html", 1], ["h1", 2]), challenge)).toBe(false);
    expect(isArrangementAccepted(at(["html", 0], ["body", 1], ["h1", 1]), challenge)).toBe(false);
    expect(
      isArrangementAccepted(at(["html", 0], ["body", 1], ["h1", 2], ["div", 2]), challenge),
    ).toBe(false);
    expect(isArrangementAccepted(at(["html", 0], ["body", 1]), challenge)).toBe(false);
  });
});

describe("moveBlock", () => {
  it("moves a block to another place and leaves the original alone", () => {
    const start = at(["html", 0], ["body", 0], ["h1", 0]);

    expect(moveBlock(start, 2, 0)).toEqual(at(["h1", 0], ["html", 0], ["body", 0]));
    expect(start).toEqual(at(["html", 0], ["body", 0], ["h1", 0]));
  });

  it("ignores places outside the list", () => {
    const start = at(["html", 0], ["body", 0]);

    expect(moveBlock(start, 0, 5)).toEqual(at(["body", 0], ["html", 0]));
    expect(moveBlock(start, 7, 0)).toEqual(start);
  });
});

describe("nestBlock", () => {
  it("never nests the first block", () => {
    expect(nestBlock(at(["html", 0], ["body", 0]), 0, 1)).toEqual(at(["html", 0], ["body", 0]));
  });

  it("nests at most one level under the block before", () => {
    const once = nestBlock(at(["html", 0], ["body", 0]), 1, 1);

    expect(once).toEqual(at(["html", 0], ["body", 1]));
    expect(nestBlock(once, 1, 1)).toEqual(once);
  });

  it("never unnests below zero", () => {
    expect(nestBlock(at(["html", 0]), 0, -1)).toEqual(at(["html", 0]));
    expect(nestBlock(at(["html", 0], ["body", 1]), 1, -1)).toEqual(at(["html", 0], ["body", 0]));
  });
});

describe("settleDepths", () => {
  it("keeps the first block at 0 and each block at most one under the one before it", () => {
    expect(settleDepths(at(["body", 1], ["h1", 3], ["div", 0], ["html", 2]))).toEqual(
      at(["body", 0], ["h1", 1], ["div", 0], ["html", 1]),
    );
  });

  it("leaves a valid arrangement as it is", () => {
    const valid = at(["html", 0], ["body", 1], ["h1", 2], ["div", 1]);

    expect(settleDepths(valid)).toEqual(valid);
  });
});

describe("placeBlock", () => {
  it("puts a block in at a place and a depth, within the rules", () => {
    expect(placeBlock(at(["html", 0], ["body", 1]), "h1", 2, 5)).toEqual(
      at(["html", 0], ["body", 1], ["h1", 2]),
    );
    expect(placeBlock(at(["html", 0], ["body", 1]), "div", 0, 3)).toEqual(
      at(["div", 0], ["html", 0], ["body", 1]),
    );
  });

  it("moves a block that is already there instead of doubling it", () => {
    expect(placeBlock(at(["html", 0], ["body", 1], ["h1", 2]), "html", 2, 0)).toEqual(
      at(["body", 0], ["h1", 1], ["html", 0]),
    );
  });

  it("clamps the place to the list", () => {
    expect(placeBlock(at(["html", 0]), "body", 9, 1)).toEqual(at(["html", 0], ["body", 1]));
    expect(placeBlock(at(["html", 0]), "body", -3, 0)).toEqual(at(["body", 0], ["html", 0]));
  });
});
