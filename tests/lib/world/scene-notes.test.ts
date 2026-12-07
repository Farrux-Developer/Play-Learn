import { describe, expect, it } from "vitest";
import { sceneNotes } from "@/lib/world/scene-notes";
import { initialScene } from "@/lib/world/scene-state";

const start = initialScene({ gap: 6, slots: 6 });

describe("sceneNotes", () => {
  it("say nothing when nothing changed", () => {
    expect(sceneNotes(start, { ...start })).toEqual([]);
  });

  it("count the planks in place and the cracked ones", () => {
    const planks = ["solid", "solid", "cracked", "missing", "missing", "missing"] as const;

    expect(sceneNotes(start, { ...start, planks: [...planks] })).toEqual([
      { kind: "bridge", solid: 2, cracked: 1, total: 6 },
    ]);
  });

  it("notice a change of colour alone", () => {
    expect(
      sceneNotes(start, { ...start, plankColors: ["teal", null, null, null, null, null] }),
    ).toHaveLength(1);
  });

  it("give the platform in metres, to a tenth, and say when it is gone", () => {
    const shaped = {
      ...start,
      platform: { width: 5, depth: 1.234, color: null, radius: 0 },
    };

    expect(sceneNotes(start, shaped)).toEqual([{ kind: "platform", width: 5, depth: 1.2 }]);
    expect(sceneNotes(shaped, start)).toEqual([{ kind: "noPlatform" }]);
  });

  it("give the stones and how far the last one lies from the first", () => {
    expect(sceneNotes(start, { ...start, stones: [0.5, 3, 5.55] })).toEqual([
      { kind: "stones", count: 3, reach: 5.1 },
    ]);
    expect(sceneNotes({ ...start, stones: [1] }, start)).toEqual([{ kind: "noStones" }]);
  });

  it("read the sign, and the crossing last", () => {
    expect(sceneNotes(start, { ...start, sign: "Привет", crossed: true })).toEqual([
      { kind: "sign", text: "Привет" },
      { kind: "crossed" },
    ]);
    expect(sceneNotes({ ...start, sign: "Привет" }, start)).toEqual([{ kind: "noSign" }]);
  });
});
