import { describe, expect, it } from "vitest";
import { type ProgressData, emptyProgress, mergeProgress } from "@/lib/progress/data";
import { type ProgressRows, fromRows, missingRows, toRows } from "@/lib/sync/rows";
import { type LocalProgress, type ProgressRemote, syncProgress } from "@/lib/sync/sync";

const early = "2026-12-01T10:00:00.000Z";
const late = "2026-12-02T10:00:00.000Z";

const progress = (facts: Partial<ProgressData>): ProgressData => ({ ...emptyProgress(), ...facts });

describe("rows", () => {
  const data = progress({
    completedTasks: { t: early },
    completedLessons: { l: late },
    passedQuizzes: { q: early },
    perfectQuizzes: { q: late },
    completedGameLevels: { "quest-web-1": late },
    completedWorldLevels: { "world-web-skeleton": late },
    openedHints: { "world-web-styles-1": early },
    activeDays: ["2026-12-01", "2026-12-02"],
  });

  it("turns facts into rows and back without losing any", () => {
    const rows = toRows(data);

    expect(rows.completions.map((row) => row.kind).sort()).toEqual([
      "game_level",
      "hint_opened",
      "lesson",
      "quiz_passed",
      "quiz_perfect",
      "task",
      "world_level",
    ]);
    expect(fromRows(rows)).toEqual(data);
  });

  it("reads database times, and skips rows of an unknown kind", () => {
    const read = fromRows({
      completions: [
        { kind: "task", item_id: "t", completed_at: "2026-12-01T15:00:00.123456+05:00" },
        { kind: "badge", item_id: "b", completed_at: early },
      ],
      days: ["2026-12-01"],
    });

    expect(read).toEqual(
      progress({
        completedTasks: { t: "2026-12-01T10:00:00.123Z" },
        activeDays: ["2026-12-01"],
      }),
    );
  });

  it("finds only the facts the other side does not have", () => {
    const remote = progress({ completedTasks: { t: late }, activeDays: ["2026-12-01"] });

    const rows = missingRows(remote, data);

    // The task is known remotely, even though its time differs.
    expect(rows.completions.map((row) => row.kind)).not.toContain("task");
    expect(rows.completions).toHaveLength(6);
    expect(rows.days).toEqual(["2026-12-02"]);
  });
});

// An account's storage in memory.
function fakeRemote(initial: ProgressData) {
  let stored = initial;
  const saves: ProgressRows[] = [];
  const remote: ProgressRemote = {
    load: () => Promise.resolve(stored),
    save: (rows) => {
      saves.push(rows);
      stored = mergeProgress(stored, fromRows(rows));
      return Promise.resolve();
    },
  };

  return { remote, saves, stored: () => stored };
}

function fakeLocal(initial: ProgressData, ownerId: string | null) {
  let state = { ...initial, ownerId };
  const local: LocalProgress = {
    read: () => state,
    adopt: (userId, remote) => {
      const switched = state.ownerId !== null && state.ownerId !== userId;
      state = { ...(switched ? remote : mergeProgress(state, remote)), ownerId: userId };
    },
  };

  return {
    local,
    state: () => state,
    add: (facts: ProgressData) => {
      state = { ...mergeProgress(state, facts), ownerId: state.ownerId };
    },
  };
}

describe("syncProgress", () => {
  const onServer = progress({ completedTasks: { server: early }, activeDays: ["2026-12-01"] });
  const onDevice = progress({ completedTasks: { device: late }, activeDays: ["2026-12-02"] });

  it("leaves both sides with every fact", async () => {
    const account = fakeRemote(onServer);
    const device = fakeLocal(onDevice, null);

    await syncProgress(account.remote, device.local, "ann");

    expect(Object.keys(account.stored().completedTasks).sort()).toEqual(["device", "server"]);
    expect(Object.keys(device.state().completedTasks).sort()).toEqual(["device", "server"]);
    expect(account.stored().activeDays).toEqual(["2026-12-01", "2026-12-02"]);
    expect(device.state().ownerId).toBe("ann");
  });

  it("uploads nothing when the account already has everything", async () => {
    const account = fakeRemote(mergeProgress(onServer, onDevice));
    const device = fakeLocal(onDevice, "ann");

    await syncProgress(account.remote, device.local, "ann");

    expect(account.saves).toEqual([]);
  });

  it("never uploads one account's progress into another", async () => {
    const bob = fakeRemote(onServer);
    const device = fakeLocal(onDevice, "ann");

    await syncProgress(bob.remote, device.local, "bob");

    expect(bob.saves).toEqual([]);
    expect(Object.keys(device.state().completedTasks)).toEqual(["server"]);
    expect(device.state().ownerId).toBe("bob");
  });

  it("keeps what the learner did while the upload was running", async () => {
    const account = fakeRemote(emptyProgress());
    const device = fakeLocal(onDevice, "ann");
    const slow: ProgressRemote = {
      load: account.remote.load,
      save: async (rows) => {
        device.add(progress({ completedTasks: { meanwhile: late } }));
        await account.remote.save(rows);
      },
    };

    await syncProgress(slow, device.local, "ann");

    expect(Object.keys(device.state().completedTasks).sort()).toEqual(["device", "meanwhile"]);
  });

  it("applies nothing once the learner signed out or switched", async () => {
    const account = fakeRemote(onServer);
    const device = fakeLocal(onDevice, null);

    await syncProgress(account.remote, device.local, "ann", () => false);

    expect(account.saves).toEqual([]);
    expect(device.state()).toEqual({ ...onDevice, ownerId: null });
  });

  it("changes nothing locally when the account cannot be reached", async () => {
    const device = fakeLocal(onDevice, null);
    const offline: ProgressRemote = {
      load: () => Promise.reject(new Error("offline")),
      save: () => Promise.resolve(),
    };

    await expect(syncProgress(offline, device.local, "ann")).rejects.toThrow("offline");
    expect(device.state()).toEqual({ ...onDevice, ownerId: null });
  });
});
