import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCityStore } from "@/store/city-store";
import {
  clipExcerpt,
  completionsOf,
  createMissionStore,
  mergeMissions,
  missionStorageKey,
  parseMissions,
} from "@/store/mission-store";

// The tests run in Node, so a map stands in for the browser's localStorage.
const saved = new Map<string, string>();

vi.stubGlobal("window", {
  localStorage: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  },
});

const monday = "2026-12-07T10:00:00.000Z";
const tuesday = "2026-12-08T10:00:00.000Z";

const useTestStore = createMissionStore("test");

function save(key: string, done: unknown) {
  saved.set(key, JSON.stringify({ version: 1, state: { done } }));
}

function storedDone(key: string): unknown {
  const raw = saved.get(key);

  return raw === undefined
    ? undefined
    : (JSON.parse(raw) as { state: { done: unknown } }).state.done;
}

describe("a mission's saved record", () => {
  it("reads the new form, with or without an excerpt", () => {
    expect(
      parseMissions(
        { done: { "test-a": { at: monday }, "test-b": { at: tuesday, excerpt: "gap: 8px" } } },
        "test-",
      ),
    ).toEqual({
      done: { "test-a": { at: monday }, "test-b": { at: tuesday, excerpt: "gap: 8px" } },
    });
  });

  it("reads the old form, a bare time, as { at }: an ISO string or a number of milliseconds", () => {
    expect(
      parseMissions({ done: { "test-a": monday, "test-b": Date.parse(tuesday) } }, "test-"),
    ).toEqual({ done: { "test-a": { at: monday }, "test-b": { at: tuesday } } });
  });

  it("keeps only the game's own missions with a time", () => {
    expect(
      parseMissions(
        {
          done: {
            "test-a": monday,
            "test-b": "never",
            "test-c": { excerpt: "no time" },
            "test-d": { at: Number.NaN },
            "test-e": { at: monday, excerpt: 42 },
            "quest-web-1": monday,
            "city-paint": monday,
          },
        },
        "test-",
      ),
    ).toEqual({ done: { "test-a": { at: monday }, "test-e": { at: monday } } });
  });

  it("reads anything else as nothing done", () => {
    expect(parseMissions(null, "test-")).toEqual({ done: {} });
    expect(parseMissions({ done: [] }, "test-")).toEqual({ done: {} });
    expect(parseMissions({ done: "all" }, "test-")).toEqual({ done: {} });
  });
});

describe("an excerpt", () => {
  it("is at most three lines of 60 characters", () => {
    const long = "x".repeat(80);
    const clipped = clipExcerpt(`a\n\n${long}\r\nc\nd`);
    expect(clipped).toBe(`a\n${"x".repeat(59)}…\nc`);
    for (const line of clipped?.split("\n") ?? []) expect(line.length).toBeLessThanOrEqual(60);
  });

  it("is nothing when the text is blank", () => {
    expect(clipExcerpt(" \n\t\n")).toBeUndefined();
  });

  it("is clipped when it is read back too", () => {
    expect(
      parseMissions({ done: { "test-a": { at: monday, excerpt: "1\n2\n3\n4" } } }, "test-").done,
    ).toEqual({ "test-a": { at: monday, excerpt: "1\n2\n3" } });
  });
});

describe("two sets of records", () => {
  it("merge into one, keeping the earlier time and an excerpt from either", () => {
    expect(
      mergeMissions(
        { "test-a": { at: tuesday }, "test-b": { at: monday, excerpt: "b" } },
        { "test-a": { at: monday }, "test-c": { at: tuesday, excerpt: "c" } },
      ),
    ).toEqual({
      "test-a": { at: monday },
      "test-b": { at: monday, excerpt: "b" },
      "test-c": { at: tuesday, excerpt: "c" },
    });
    expect(
      mergeMissions({ "test-a": { at: tuesday, excerpt: "later" } }, { "test-a": { at: monday } }),
    ).toEqual({ "test-a": { at: monday, excerpt: "later" } });
    expect(
      mergeMissions(
        { "test-a": { at: tuesday, excerpt: "later" } },
        { "test-a": { at: monday, excerpt: "first" } },
      ),
    ).toEqual({ "test-a": { at: monday, excerpt: "first" } });
  });

  it("read as completions: each mission's time", () => {
    expect(
      completionsOf({ "test-a": { at: monday, excerpt: "a" }, "test-b": { at: tuesday } }),
    ).toEqual({ "test-a": monday, "test-b": tuesday });
  });
});

describe("a game's mission store", () => {
  beforeEach(() => {
    useTestStore.setState(useTestStore.getInitialState(), true);
    useCityStore.setState(useCityStore.getInitialState(), true);
    saved.clear();
  });

  it("is saved under play-learn:<game>", () => {
    expect(missionStorageKey("forest")).toBe("play-learn:forest");
    expect(useTestStore.persist.getOptions().name).toBe("play-learn:test");
    expect(useCityStore.persist.getOptions().name).toBe("play-learn:city");
  });

  it("does not read localStorage until it is asked to", () => {
    expect(useTestStore.persist.getOptions().skipHydration).toBe(true);
    expect(useTestStore.persist.hasHydrated()).toBe(false);
  });

  it("records a mission won, with its excerpt, and saves it without the functions", () => {
    vi.useFakeTimers({ now: new Date(monday) });
    try {
      useTestStore.getState().finish("test-a", "gravity: 9.8");
    } finally {
      vi.useRealTimers();
    }

    expect(useTestStore.getState().done).toEqual({
      "test-a": { at: monday, excerpt: "gravity: 9.8" },
    });
    expect(storedDone("play-learn:test")).toEqual({
      "test-a": { at: monday, excerpt: "gravity: 9.8" },
    });
  });

  it("keeps the first win's time and excerpt, and adds an excerpt to a record without one", () => {
    useTestStore.setState({ done: { "test-a": { at: monday } } });
    useTestStore.getState().finish("test-a");
    expect(useTestStore.getState().done).toEqual({ "test-a": { at: monday } });

    useTestStore.getState().finish("test-a", "first");
    useTestStore.getState().finish("test-a", "second");
    expect(useTestStore.getState().done).toEqual({ "test-a": { at: monday, excerpt: "first" } });
  });

  it("reads the old form back, and merges it with a mission won before it was read", async () => {
    // Held in memory only: what another tab saved meanwhile is what localStorage holds.
    useTestStore.setState({
      done: { "test-a": { at: tuesday, excerpt: "a" }, "test-c": { at: tuesday } },
    });
    save("play-learn:test", { "test-a": monday, "test-b": { at: monday, excerpt: "b" } });

    await useTestStore.persist.rehydrate();

    expect(useTestStore.persist.hasHydrated()).toBe(true);
    expect(useTestStore.getState().done).toEqual({
      "test-a": { at: monday, excerpt: "a" },
      "test-b": { at: monday, excerpt: "b" },
      "test-c": { at: tuesday },
    });
    expect(typeof useTestStore.getState().finish).toBe("function");
  });

  it("keeps Coder City's saved missions, in the form it has always saved", async () => {
    save("play-learn:city", { "city-paint": monday, "quest-web-1": monday });

    await useCityStore.persist.rehydrate();

    expect(useCityStore.getState().done).toEqual({ "city-paint": { at: monday } });
    expect(completionsOf(useCityStore.getState().done)).toEqual({ "city-paint": monday });
  });
});
