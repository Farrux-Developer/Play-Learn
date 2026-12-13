import { describe, expect, it } from "vitest";
import { bossIdOf, stageIdsOf } from "@/lib/game/stages";
import { emptyParts, hallParts } from "@/lib/play/hall";
import { parsePlayProgress } from "@/store/play-progress-store";
import { hintsAfter } from "@/store/play-session-store";

const now = "2026-12-13T00:00:00.000Z";

describe("the hall's island", () => {
  it("is bare at first", () => {
    expect(hallParts({}, {}, {})).toEqual(emptyParts);
  });

  it("lays a foundation for a game begun and raises the landmark of a finished one", () => {
    const won = { [stageIdsOf("web")[0] ?? ""]: now, [bossIdOf("ai")]: now };

    expect(hallParts(won, { backend: now }, { "game-dev": { one: now } })).toEqual({
      web: "begun",
      ai: "raised",
      backend: "raised",
      "game-dev": "begun",
    });
  });

  it("is not touched by the engine's test scene", () => {
    expect(hallParts({}, { lab: now }, { lab: { platforms: now } })).toEqual(emptyParts);
  });
});

describe("the saved progress of the games", () => {
  it("drops what is not a time", () => {
    expect(
      parsePlayProgress({ levels: { lab: { a: now, b: 3 }, web: 1 }, finished: { lab: "soon" } }),
    ).toEqual({ levels: { lab: { a: now }, web: {} }, finished: {} });
    expect(parsePlayProgress("broken")).toEqual({ levels: {}, finished: {} });
  });
});

describe("the tutorial", () => {
  const steps = [
    { id: "a", until: "move" },
    { id: "b", until: "jump" },
    { id: "c", until: { signal: "goal" } },
  ] as const;

  it("goes on when the learner does what it asks, and only then", () => {
    expect(hintsAfter(0, "jump", steps)).toBe(0);
    expect(hintsAfter(0, "move", steps)).toBe(1);
    expect(hintsAfter(3, "move", steps)).toBe(3);
  });

  it("is over once a later signal comes", () => {
    expect(hintsAfter(0, { signal: "goal" }, steps)).toBe(3);
    expect(hintsAfter(1, { signal: "other" }, steps)).toBe(1);
  });
});
