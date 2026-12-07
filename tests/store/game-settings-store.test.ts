import { describe, expect, it } from "vitest";
import { parseGameSettings } from "@/store/game-settings-store";

describe("the game's settings", () => {
  it("read what was saved", () => {
    expect(parseGameSettings({ effects: false })).toEqual({ effects: false });
  });

  it("follow the system when nothing usable was saved, and forget the robot's old paint", () => {
    expect(parseGameSettings(null)).toEqual({ effects: null });
    expect(parseGameSettings({ paint: "ai", effects: "yes" })).toEqual({ effects: null });
  });
});
