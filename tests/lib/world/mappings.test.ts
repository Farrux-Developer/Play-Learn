import { describe, expect, it } from "vitest";
import type { BlocksChallenge, LevelScene, WebChallenge } from "@/content/world-schema";
import type { MeasuredBox } from "@/lib/checks/measure";
import {
  PX_PER_METRE,
  sceneFromBlocks,
  sceneFromCommands,
  sceneFromMeasure,
} from "@/lib/world/mappings";
import { initialScene } from "@/lib/world/scene-state";

const scene: LevelScene = { gap: 6, slots: 4 };
const base = { id: "c", title: "", goal: "", success: "", hints: ["?", "?", "?"] as const };

const blocks: BlocksChallenge = {
  ...base,
  kind: "blocks",
  blocks: [
    { id: "a", html: "<a>" },
    { id: "b", html: "<b>" },
    { id: "c", html: "<c>" },
  ],
  accepted: [
    [
      { block: "a", depth: 0 },
      { block: "b", depth: 1 },
      { block: "c", depth: 1 },
    ],
  ],
};

const web = (measure: WebChallenge["measure"]): WebChallenge => ({
  ...base,
  kind: "web",
  editable: "css",
  starter: { html: "", css: "" },
  solution: { html: "", css: "" },
  checks: [],
  measure,
});

const box = (partial: Partial<MeasuredBox>): MeasuredBox => ({
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  backgroundColor: "rgba(0, 0, 0, 0)",
  borderRadius: 0,
  text: "",
  ...partial,
});

describe("initialScene", () => {
  it("starts with an empty bridge of the level's slots, and nothing else", () => {
    expect(initialScene(scene)).toEqual({
      planks: ["missing", "missing", "missing", "missing"],
      plankColors: [null, null, null, null],
      platform: null,
      stones: [],
      sign: null,
      crossed: false,
    });
  });
});

describe("sceneFromBlocks", () => {
  it("makes a solid plank of each block in its place, and cracks the others", () => {
    const { planks } = sceneFromBlocks(
      [
        { block: "a", depth: 0 },
        { block: "c", depth: 1 },
      ],
      blocks,
      scene,
    );

    expect(planks).toEqual(["solid", "cracked", "missing", "missing"]);
  });

  it("never makes more planks than the bridge has places", () => {
    const many = Array.from({ length: 9 }, () => ({ block: "a", depth: 0 }));

    expect(sceneFromBlocks(many, blocks, scene).planks).toHaveLength(scene.slots);
  });
});

describe("sceneFromMeasure", () => {
  it("shapes the platform from the first measured box, in metres", () => {
    const measured = {
      ".platform": [
        box({
          width: 6 * PX_PER_METRE,
          height: PX_PER_METRE,
          backgroundColor: "rgb(0, 128, 128)",
          borderRadius: 16,
        }),
      ],
    };

    expect(sceneFromMeasure(measured, web({ platform: ".platform" }), scene).platform).toEqual({
      width: 6,
      depth: 1,
      color: "rgb(0, 128, 128)",
      radius: 0.5,
    });
  });

  it("has no platform for an empty or a negative box, and clamps a huge one", () => {
    const negative = { ".platform": [box({ width: -50, height: 32 })] };
    const huge = { ".platform": [box({ width: 1e6, height: 32 })] };

    expect(sceneFromMeasure(negative, web({ platform: ".platform" }), scene).platform).toBeNull();
    expect(
      sceneFromMeasure({ ".platform": [] }, web({ platform: ".platform" }), scene).platform,
    ).toBeNull();
    expect(sceneFromMeasure(huge, web({ platform: ".platform" }), scene).platform?.width).toBe(
      scene.gap + 2,
    );
  });

  it("reads a transparent background as the default colour", () => {
    const measured = { ".platform": [box({ width: 64, height: 32 })] };

    expect(
      sceneFromMeasure(measured, web({ platform: ".platform" }), scene).platform?.color,
    ).toBeNull();
  });

  it("puts the text of a heading on the sign", () => {
    const measured = { h1: [box({ width: 100, height: 20, text: "Hello" })] };

    expect(sceneFromMeasure(measured, web({ sign: "h1" }), scene)).toEqual({ sign: "Hello" });
  });

  it("places a stone at the middle of each box of a row, from the row's left", () => {
    const measured = {
      ".stone": [
        box({ x: 100, width: 32 }),
        box({ x: 164, width: 32 }),
        box({ x: 228, width: 32 }),
      ],
    };

    expect(sceneFromMeasure(measured, web({ stones: ".stone" }), scene).stones).toEqual([
      0.5, 2.5, 4.5,
    ]);
  });
});

describe("sceneFromCommands", () => {
  it("builds a bridge of the given length and colour, within the places", () => {
    expect(sceneFromCommands([{ type: "bridge", length: 2.6, color: "red" }], scene)).toEqual({
      planks: ["solid", "solid", "solid", "missing"],
      plankColors: ["red", "red", "red", null],
    });
    expect(
      sceneFromCommands([{ type: "bridge", length: 1e9, color: "red" }], scene).planks,
    ).toEqual(["solid", "solid", "solid", "solid"]);
  });

  it("lays planks one by one, and ignores places that do not exist", () => {
    const result = sceneFromCommands(
      [
        { type: "plank", index: 1, color: "blue" },
        { type: "plank", index: -1, color: null },
        { type: "plank", index: 4, color: null },
        { type: "plank", index: 2.5, color: null },
      ],
      scene,
    );

    expect(result).toEqual({
      planks: ["missing", "solid", "missing", "missing"],
      plankColors: [null, "blue", null, null],
    });
  });
});
