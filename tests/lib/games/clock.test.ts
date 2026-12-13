import { describe, expect, it } from "vitest";
import { openingStage } from "@/lib/games/clock";

describe("the stage a game opens on", () => {
  it("is the one the address names, if it is a stage", () => {
    expect(openingStage("3", 1, 4)).toBe(3);
    expect(openingStage("4", undefined, 4)).toBe(4);
  });

  it("is otherwise the first not won, or the first when all are", () => {
    for (const requested of [null, "", "0", "5", "2.5", "boss"]) {
      expect(openingStage(requested, 2, 4), String(requested)).toBe(2);
    }
    expect(openingStage(null, undefined, 4)).toBe(1);
  });
});
