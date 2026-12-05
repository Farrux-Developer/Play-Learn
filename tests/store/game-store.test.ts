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

const pool = [
  {
    id: "q",
    lessonTitle: "Урок",
    prompt: "?",
    options: ["да", "нет"],
    correct: 0,
    explanation: "",
  },
];
const game = () => useGameStore.getState();

function winLevel(level: number, fragments: number) {
  game().dispatch({ type: "start", trackSlug: "web", level, pool });
  for (let fragment = 0; fragment < fragments; fragment += 1) {
    game().dispatch({ type: "touch-fragment", fragment });
    game().dispatch({ type: "answer", option: 0 });
    game().dispatch({ type: "continue" });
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

  it("gives a won level to learning progress: 40 XP", () => {
    winLevel(1, 3);

    expect(game().session.phase).toBe("level-won");
    expect(game().wonXp).toBe(true);
    expect(Object.keys(useProgressStore.getState().completedGameLevels)).toEqual(["quest-web-1"]);
    expect(totalXp(useProgressStore.getState())).toBe(40);
  });

  it("gives no XP for winning the same level again", () => {
    winLevel(1, 3);
    game().dispatch({ type: "quit" });
    winLevel(1, 3);

    expect(game().wonXp).toBe(false);
    expect(totalXp(useProgressStore.getState())).toBe(40);
  });

  it("gives nothing to progress before the portal, whatever the score", () => {
    game().dispatch({ type: "start", trackSlug: "web", level: 1, pool });
    game().dispatch({ type: "touch-fragment", fragment: 0 });
    game().dispatch({ type: "answer", option: 0 });
    game().dispatch({ type: "continue" });

    expect(game().session.score).toBeGreaterThan(0);
    expect(totalXp(useProgressStore.getState())).toBe(0);
  });

  it("counts the last level when the game is finished", () => {
    winLevel(3, 5);

    expect(game().session.phase).toBe("finished");
    expect(Object.keys(useProgressStore.getState().completedGameLevels)).toEqual(["quest-web-3"]);
  });
});
