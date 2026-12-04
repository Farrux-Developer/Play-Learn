import { beforeEach, describe, expect, it, vi } from "vitest";
import { DRAFT_STORAGE_KEY, useDraftStore } from "@/store/draft-store";

const saved = new Map<string, string>();

vi.stubGlobal("window", {
  localStorage: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  },
});

describe("useDraftStore", () => {
  beforeEach(() => {
    useDraftStore.setState(useDraftStore.getInitialState(), true);
    saved.clear();
  });

  it("keeps the learner's unfinished code", () => {
    useDraftStore.getState().saveDraft("task", "const a = 1;");

    expect(useDraftStore.getState().drafts).toEqual({ task: "const a = 1;" });
    expect(saved.get(DRAFT_STORAGE_KEY)).toContain("const a = 1;");
  });

  it("forgets a draft when the task is reset", () => {
    useDraftStore.getState().saveDraft("task", "x");
    useDraftStore.getState().saveDraft("other", "y");

    useDraftStore.getState().clearDraft("task");

    expect(useDraftStore.getState().drafts).toEqual({ other: "y" });
  });

  it("restores saved drafts and skips anything that is not text", async () => {
    saved.set(
      DRAFT_STORAGE_KEY,
      JSON.stringify({ version: 1, state: { drafts: { good: "code", bad: 5 } } }),
    );

    await useDraftStore.persist.rehydrate();

    expect(useDraftStore.getState().drafts).toEqual({ good: "code" });
  });

  it("prefers what was typed in this tab over older saved text", async () => {
    saved.set(
      DRAFT_STORAGE_KEY,
      JSON.stringify({ version: 1, state: { drafts: { task: "old", saved: "s" } } }),
    );
    useDraftStore.setState({ drafts: { task: "new" } });
    // setState saved the new text; put the older copy back, as another tab might.
    saved.set(
      DRAFT_STORAGE_KEY,
      JSON.stringify({ version: 1, state: { drafts: { task: "old", saved: "s" } } }),
    );

    await useDraftStore.persist.rehydrate();

    expect(useDraftStore.getState().drafts).toEqual({ task: "new", saved: "s" });
  });
});
