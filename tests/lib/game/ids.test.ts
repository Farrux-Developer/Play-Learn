import { describe, expect, it } from "vitest";
import { GAME_LEVELS, gameLevelId, levelState } from "@/lib/game/ids";

const time = "2026-12-05T10:00:00.000Z";

describe("game level ids", () => {
  it("names a level by its track and number", () => {
    expect(GAME_LEVELS).toBe(4);
    expect(gameLevelId("game-dev", 2)).toBe("quest-game-dev-2");
  });
});

describe("levelState", () => {
  it("opens the first level to everyone and locks the rest", () => {
    expect([1, 2, 3].map((level) => levelState({}, "web", level))).toEqual([
      "open",
      "locked",
      "locked",
    ]);
  });

  it("opens a level once the one before it is won", () => {
    const won = { "quest-web-1": time };

    expect([1, 2, 3].map((level) => levelState(won, "web", level))).toEqual([
      "won",
      "open",
      "locked",
    ]);
  });

  it("keeps the tracks apart", () => {
    expect(levelState({ "quest-web-1": time }, "ai", 2)).toBe("locked");
  });
});
