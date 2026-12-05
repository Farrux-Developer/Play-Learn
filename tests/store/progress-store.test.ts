import { beforeEach, describe, expect, it, vi } from "vitest";
import { emptyProgress } from "@/lib/progress/data";
import { totalXp } from "@/lib/progress/xp";
import { PROGRESS_STORAGE_KEY, pickProgress, useProgressStore } from "@/store/progress-store";

// The tests run in Node, so a map stands in for the browser's localStorage.
const saved = new Map<string, string>();

vi.stubGlobal("window", {
  localStorage: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  },
});

const lesson = { id: "lesson", taskIds: ["t1"] };
const monday = new Date(2026, 11, 7, 12, 0);

function storedState(): unknown {
  const raw = saved.get(PROGRESS_STORAGE_KEY);

  return raw === undefined ? undefined : (JSON.parse(raw) as { state: unknown }).state;
}

function store() {
  return useProgressStore.getState();
}

describe("useProgressStore", () => {
  beforeEach(() => {
    useProgressStore.setState(useProgressStore.getInitialState(), true);
    saved.clear();
  });

  it("starts empty and belongs to nobody", () => {
    expect(store()).toMatchObject({ ...emptyProgress(), ownerId: null });
  });

  it("completes the lesson once the task is solved and the quiz is passed", () => {
    store().solveTask(lesson, "t1", monday);
    store().submitQuiz(lesson, { correct: 5, total: 5 }, monday);

    expect(Object.keys(store().completedLessons)).toEqual(["lesson"]);
    expect(totalXp(store())).toBe(100);
  });

  it("saves the facts to localStorage, without the functions", () => {
    store().solveTask(lesson, "t1", monday);

    expect(storedState()).toEqual({
      ...emptyProgress(),
      completedTasks: { t1: monday.toISOString() },
      completedLessons: {},
      activeDays: ["2026-12-07"],
      ownerId: null,
    });
  });

  it("restores what was saved", async () => {
    saved.set(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        state: { completedTasks: { t9: "2026-12-01T10:00:00.000Z" }, ownerId: "ann" },
      }),
    );

    await useProgressStore.persist.rehydrate();

    expect(store().completedTasks).toEqual({ t9: "2026-12-01T10:00:00.000Z" });
    expect(store().ownerId).toBe("ann");
    expect(useProgressStore.persist.hasHydrated()).toBe(true);
  });

  it("survives broken storage", async () => {
    for (const junk of ["{", "7", '{"state":null,"version":1}']) {
      saved.set(PROGRESS_STORAGE_KEY, junk);

      await useProgressStore.persist.rehydrate();

      expect(useProgressStore.persist.hasHydrated()).toBe(true);
      expect(pickProgress(store())).toEqual(emptyProgress());
      expect(store().ownerId).toBeNull();
    }
  });

  it("joins what another tab saved with what this tab knows", async () => {
    store().solveTask(lesson, "t1", monday);
    saved.set(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        state: { completedTasks: { t2: "2026-12-01T10:00:00.000Z" }, ownerId: null },
      }),
    );

    await useProgressStore.persist.rehydrate();

    expect(Object.keys(store().completedTasks).sort()).toEqual(["t1", "t2"]);
  });

  it("takes over the other tab's progress when that tab switched accounts", async () => {
    store().adoptAccount("ann", emptyProgress());
    store().solveTask(lesson, "t1", monday);
    saved.set(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ version: 1, state: { completedTasks: {}, ownerId: "bob" } }),
    );

    await useProgressStore.persist.rehydrate();

    expect(store().ownerId).toBe("bob");
    expect(store().completedTasks).toEqual({});
  });

  describe("adoptAccount", () => {
    const remote = {
      ...emptyProgress(),
      completedTasks: { remote: "2026-12-01T10:00:00.000Z" },
    };

    it("gives anonymous progress to the first account that signs in", () => {
      store().solveTask(lesson, "t1", monday);

      store().adoptAccount("ann", remote);

      expect(Object.keys(store().completedTasks).sort()).toEqual(["remote", "t1"]);
      expect(store().ownerId).toBe("ann");
    });

    it("never mixes the progress of two accounts", () => {
      store().adoptAccount("ann", emptyProgress());
      store().solveTask(lesson, "t1", monday);

      store().adoptAccount("bob", remote);

      expect(Object.keys(store().completedTasks)).toEqual(["remote"]);
      expect(store().activeDays).toEqual([]);
      expect(store().ownerId).toBe("bob");
    });

    it("changes nothing when the account knows nothing new", () => {
      store().adoptAccount("ann", remote);
      const before = store();

      store().adoptAccount("ann", remote);

      expect(store()).toBe(before);
    });
  });
});
