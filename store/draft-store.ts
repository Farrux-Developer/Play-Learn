import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isRecord } from "@/lib/progress/data";
import { safeLocalStorage } from "@/lib/storage";

export const DRAFT_STORAGE_KEY = "play-learn:drafts";

// A key without a draft reads as undefined.
type Drafts = Readonly<Partial<Record<string, string>>>;

type DraftState = {
  // Editor key → what the learner has typed there. Kept in this browser only.
  drafts: Drafts;
  saveDraft: (key: string, text: string) => void;
  clearDraft: (key: string) => void;
};

function parseDrafts(value: unknown): Drafts {
  if (!isRecord(value) || !isRecord(value.drafts)) return {};

  return Object.fromEntries(
    Object.entries(value.drafts).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
}

// A module singleton, like every store here: call its actions only from the browser.
export const useDraftStore = create<DraftState>()(
  persist(
    (set) => ({
      drafts: {},
      saveDraft: (key, text) => {
        set((state) => ({ drafts: { ...state.drafts, [key]: text } }));
      },
      clearDraft: (key) => {
        set((state) => ({
          drafts: Object.fromEntries(Object.entries(state.drafts).filter(([id]) => id !== key)),
        }));
      },
    }),
    {
      name: DRAFT_STORAGE_KEY,
      version: 1,
      storage: safeLocalStorage(),
      skipHydration: true,
      partialize: ({ drafts }) => ({ drafts }),
      merge: (persisted, current) => ({
        ...current,
        drafts: { ...parseDrafts(persisted), ...current.drafts },
      }),
    },
  ),
);
