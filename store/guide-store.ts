import { create } from "zustand";

// What the guide (components/guide/) hears from the rest of the site: what has just happened, and
// the hints of the mission in play. It is not saved: the guide lives as long as the visit.
export type GuideNews =
  "won" | "boss" | "wrong" | "seed" | "allSeeds" | "konami" | "knocks" | "tour";

type MissionHelp = {
  prompt: string | undefined;
  reveal: () => void;
  openHint?: (() => void) | undefined;
  move?: (() => void) | undefined;
};
type GuideState = {
  help: MissionHelp | null;
  setHelp: (help: MissionHelp | null) => void;
  // The last thing that happened; `count` tells two of a kind apart.
  news: { kind: GuideNews; count: number } | null;
  // The hints of the mission on the page, in order; empty where there is none.
  hints: readonly string[];
  tell: (kind: GuideNews) => void;
  setHints: (hints: readonly string[]) => void;
};

export const useGuideStore = create<GuideState>()((set) => ({
  news: null,
  help: null,
  setHelp: (help) => {
    set({ help });
  },
  hints: [],
  tell: (kind) => {
    set((state) => ({ news: { kind, count: (state.news?.count ?? 0) + 1 } }));
  },
  setHints: (hints) => {
    set({ hints });
  },
}));
