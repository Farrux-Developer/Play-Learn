import { describe, expect, it } from "vitest";
import { clockText, openingStage } from "@/lib/games/clock";

describe("the boss's clock", () => {
  it("shows minutes and seconds in digits, rounding up, never below zero", () => {
    expect(clockText(120)).toBe("2:00");
    expect(clockText(65.2)).toBe("1:06");
    expect(clockText(9)).toBe("0:09");
    expect(clockText(0.1)).toBe("0:01");
    expect(clockText(-3)).toBe("0:00");
  });
});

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
