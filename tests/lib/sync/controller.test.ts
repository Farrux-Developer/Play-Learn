import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type ProgressData, emptyProgress, mergeProgress } from "@/lib/progress/data";
import { type SyncUser, createSyncController } from "@/lib/sync/controller";
import { fromRows } from "@/lib/sync/rows";
import type { SyncStatus } from "@/store/sync-store";

const time = "2026-12-01T10:00:00.000Z";
const ann: SyncUser = { id: "ann", email: "ann@example.test" };
const bob: SyncUser = { id: "bob", email: "bob@example.test" };

function task(id: string): ProgressData {
  return { ...emptyProgress(), completedTasks: { [id]: time } };
}

function setup() {
  let state = { ...emptyProgress(), ownerId: null as string | null };
  const listeners = new Set<() => void>();
  const stored = new Map<string, ProgressData>();
  const loads: string[] = [];
  const reports: SyncStatus[] = [];
  const errors: unknown[] = [];
  let failure: Error | undefined;
  let signIn: (user: SyncUser | null) => void = () => undefined;

  const write = (next: typeof state) => {
    state = next;
    for (const listener of listeners) listener();
  };
  const controller = createSyncController({
    auth: {
      onUserChange: (listener) => {
        signIn = listener;
        return () => {
          signIn = () => undefined;
        };
      },
    },
    remoteFor: (userId) => ({
      load: () => {
        loads.push(userId);
        return failure
          ? Promise.reject(failure)
          : Promise.resolve(stored.get(userId) ?? emptyProgress());
      },
      save: (rows) => {
        stored.set(userId, mergeProgress(stored.get(userId) ?? emptyProgress(), fromRows(rows)));
        return Promise.resolve();
      },
    }),
    local: {
      read: () => state,
      adopt: (userId, remote) => {
        write({ ...mergeProgress(state, remote), ownerId: userId });
      },
      subscribe: (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    },
    report: (status) => reports.push(status),
    onError: (error) => errors.push(error),
    delayMs: 1000,
    retryDelaysMs: [5000, 20_000],
  });

  return {
    controller,
    signIn: (user: SyncUser | null) => {
      signIn(user);
    },
    learn: (id: string) => {
      write({ ...mergeProgress(state, task(id)), ownerId: state.ownerId });
    },
    stored,
    loads,
    reports,
    errors,
    breakNetwork: (error: Error | undefined) => {
      failure = error;
    },
  };
}

const tasksOf = (data: ProgressData | undefined) => Object.keys(data?.completedTasks ?? {});

describe("createSyncController", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("says so while nobody is signed in, and does not touch the network", async () => {
    const world = setup();

    world.signIn(null);
    world.learn("t1");
    await vi.runAllTimersAsync();

    expect(world.reports).toEqual([{ state: "signed-out" }]);
    expect(world.loads).toEqual([]);
  });

  it("syncs right after sign-in", async () => {
    const world = setup();
    world.learn("t1");

    world.signIn(ann);
    await vi.runAllTimersAsync();

    expect(tasksOf(world.stored.get("ann"))).toEqual(["t1"]);
    expect(world.reports.map((report) => report.state)).toEqual(["syncing", "synced"]);
    expect(world.loads).toEqual(["ann"]);
  });

  it("collects quick changes into one later upload", async () => {
    const world = setup();
    world.signIn(ann);
    await vi.runAllTimersAsync();

    world.learn("t1");
    await vi.advanceTimersByTimeAsync(500);
    world.learn("t2");
    await vi.advanceTimersByTimeAsync(999);
    expect(world.loads).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(1);

    expect(world.loads).toHaveLength(2);
    expect(tasksOf(world.stored.get("ann"))).toEqual(["t1", "t2"]);
  });

  it("ignores a repeated notice about the same user", async () => {
    const world = setup();
    world.signIn(ann);
    await vi.runAllTimersAsync();

    // Supabase announces a refreshed token with the same user.
    world.signIn(ann);
    await vi.runAllTimersAsync();

    expect(world.loads).toHaveLength(1);
  });

  it("reports a failure without its text, hands over the cause, and tries again when asked", async () => {
    const world = setup();
    const offline = new Error("offline");
    world.breakNetwork(offline);
    world.learn("t1");
    world.signIn(ann);
    await vi.advanceTimersByTimeAsync(0);
    expect(world.reports.at(-1)).toEqual({ state: "error", email: ann.email });
    expect(world.errors).toEqual([offline]);

    world.breakNetwork(undefined);
    world.controller.requestSync();
    await vi.advanceTimersByTimeAsync(0);

    expect(world.reports.at(-1)?.state).toBe("synced");
    expect(tasksOf(world.stored.get("ann"))).toEqual(["t1"]);
  });

  it("tries again by itself after a failure, waiting longer each time", async () => {
    const world = setup();
    world.breakNetwork(new Error("offline"));
    world.signIn(ann);
    await vi.advanceTimersByTimeAsync(0);
    expect(world.loads).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(4999);
    expect(world.loads).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(world.loads).toHaveLength(2);

    await vi.advanceTimersByTimeAsync(19_999);
    expect(world.loads).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(world.loads).toHaveLength(3);

    // The last delay repeats for as long as rounds keep failing.
    await vi.advanceTimersByTimeAsync(20_000);
    expect(world.loads).toHaveLength(4);
    expect(world.reports.at(-1)?.state).toBe("error");
  });

  it("recovers by itself once the account can be reached, and starts the delays over", async () => {
    const world = setup();
    world.breakNetwork(new Error("offline"));
    world.learn("t1");
    world.signIn(ann);
    await vi.advanceTimersByTimeAsync(5000);
    expect(world.loads).toHaveLength(2);

    world.breakNetwork(undefined);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(world.reports.at(-1)?.state).toBe("synced");
    expect(tasksOf(world.stored.get("ann"))).toEqual(["t1"]);

    // No round without a reason once one has succeeded.
    await vi.advanceTimersByTimeAsync(60_000);
    expect(world.loads).toHaveLength(3);

    // The next failure waits the first delay again, not the longest one.
    world.breakNetwork(new Error("offline again"));
    world.controller.requestSync();
    await vi.advanceTimersByTimeAsync(0);
    expect(world.loads).toHaveLength(4);
    await vi.advanceTimersByTimeAsync(5000);
    expect(world.loads).toHaveLength(5);
  });

  it("stops trying once the learner signs out", async () => {
    const world = setup();
    world.breakNetwork(new Error("offline"));
    world.signIn(ann);
    await vi.advanceTimersByTimeAsync(0);

    world.signIn(null);
    await vi.advanceTimersByTimeAsync(60_000);

    expect(world.loads).toHaveLength(1);
    expect(world.reports.at(-1)).toEqual({ state: "signed-out" });
  });

  it("moves on to the next account without mixing them", async () => {
    const world = setup();
    world.learn("annsTask");
    world.signIn(ann);
    await vi.runAllTimersAsync();

    world.signIn(null);
    world.signIn(bob);
    await vi.runAllTimersAsync();

    expect(world.stored.has("bob")).toBe(false);
    expect(world.reports.at(-1)).toEqual({ state: "synced", email: bob.email });
  });

  it("does nothing after it is stopped", async () => {
    const world = setup();
    world.signIn(ann);
    await vi.runAllTimersAsync();

    world.controller.stop();
    world.learn("t1");
    world.controller.requestSync();
    await vi.runAllTimersAsync();

    expect(world.loads).toHaveLength(1);
  });
});
