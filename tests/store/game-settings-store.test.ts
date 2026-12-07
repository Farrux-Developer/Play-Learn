import { describe, expect, it } from "vitest";
import { parseGameSettings } from "@/store/game-settings-store";

describe("the game's settings", () => {
  it("read what was saved", () => {
    expect(parseGameSettings({ paint: "ai", effects: false })).toEqual({
      paint: "ai",
      effects: false,
    });
  });

  it("fall back to the classic paint and to following the system", () => {
    expect(parseGameSettings(null)).toEqual({ paint: "classic", effects: null });
    expect(parseGameSettings({ paint: 3, effects: "yes" })).toEqual({
      paint: "classic",
      effects: null,
    });
  });
});
