import { beforeEach, describe, expect, it, vi } from "vitest";
import { emptyProgress } from "@/lib/progress/data";
import { totalXp } from "@/lib/progress/xp";
import { useGameStore } from "@/store/game-store";
import { useProgressStore } from "@/store/progress-store";

// The tests run in Node, so a map stands in for the browser's localStorage.
const saved = new Map<string, string>();

vi.stubGlobal("window", {
  localStorage: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  },
});

const game = () => useGameStore.getState();
const modules = [2, 2, 1];

function winStage(stage: number, island = "web") {
  game().dispatch({ type: "start", island, stage });
  for (let index = 0; index < modules[stage - 1]; index += 1) {
    game().dispatch({ type: "touch-module", index });
    game().dispatch({ type: "check", isRight: true });
    game().dispatch({ type: "close" });
  }
  if (stage === 3) {
    game().dispatch({ type: "touch-boss" });
    for (let phase = 0; phase < 2; phase += 1) {
      game().dispatch({ type: "check", isRight: true });
      game().dispatch({ type: "close" });
    }
  }
  game().dispatch({ type: "enter-portal" });
}

describe("useGameStore", () => {
  beforeEach(() => {
    saved.clear();
    game().dispatch({ type: "quit" });
    useProgressStore.setState({ ...emptyProgress(), ownerId: null });
  });

  it("starts in the lobby", () => {
    expect(game().session.phase).toBe("lobby");
  });

  it("gives a won stage to learning progress: 40 XP, and the first badge", () => {
    winStage(1);

    expect(game().session.phase).toBe("level-won");
    expect(game().gains).toEqual({ xp: true, badges: ["first-stage"], paints: [] });
    expect(Object.keys(useProgressStore.getState().completedGameLevels)).toEqual(["quest-web-1"]);
    expect(totalXp(useProgressStore.getState())).toBe(40);
  });

  it("gives no XP, and nothing new, for winning the same stage again", () => {
    winStage(1);
    game().dispatch({ type: "quit" });
    winStage(1);

    expect(game().gains).toEqual({ xp: false, badges: [], paints: [] });
    expect(totalXp(useProgressStore.getState())).toBe(40);
  });

  it("gives nothing to progress before the portal, whatever the score", () => {
    game().dispatch({ type: "start", island: "web", stage: 1 });
    game().dispatch({ type: "touch-module", index: 0 });
    game().dispatch({ type: "check", isRight: true });
    game().dispatch({ type: "close" });

    expect(game().session.score).toBeGreaterThan(0);
    expect(totalXp(useProgressStore.getState())).toBe(0);
  });

  it("counts the last stage when the island is finished, with its badge and its paint", () => {
    winStage(3, "ai");

    expect(game().session.phase).toBe("finished");
    expect(Object.keys(useProgressStore.getState().completedGameLevels)).toEqual(["quest-ai-3"]);
    expect(game().gains).toEqual({
      xp: true,
      badges: ["first-stage", "island-ai"],
      paints: ["ai"],
    });
  });
});
