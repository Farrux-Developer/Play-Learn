import { create } from "zustand";
import { PlayInput } from "@/lib/play/input";
import type { TutorialStep } from "@/lib/play/module";
import { AUTO_START, type Tier, nextTier } from "@/lib/play/settings";

// The run of a 3D game that is on the page, shared by the shell around the canvas and the scene in
// it. It is not saved. `intro` is the page before "Play", `loading` the scripts and the world on
// their way.
type PlayPhase = "intro" | "loading" | "playing" | "paused" | "finished";

type PlaySessionState = {
  phase: PlayPhase;
  level: number;
  // Counts the starts of a level: the scene is built anew for each.
  run: number;
  // How far the tutorial is, counted in steps done.
  hints: number;
  // How much of the level has loaded, 0 to 1.
  progress: number;
  // The quality that `auto` has come to, and the best it may climb back to: one that was too much
  // for this machine is not tried again.
  tier: Tier;
  ceiling: Tier;
  begin: (level: number) => void;
  loaded: (share: number) => void;
  ready: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  finish: () => void;
  leave: () => void;
  // The learner did something a tutorial step may be waiting for. `steps` is the level's tutorial.
  did: (what: TutorialStep["until"], steps: readonly TutorialStep[]) => void;
  retune: (by: 1 | -1) => void;
};

const sameGoal = (a: TutorialStep["until"], b: TutorialStep["until"]) =>
  typeof a === "object" && typeof b === "object" ? a.signal === b.signal : a === b;

// A signal ends every step up to its own: whoever reaches the goal needs no more hints.
export function hintsAfter(
  done: number,
  what: TutorialStep["until"],
  steps: readonly TutorialStep[],
): number {
  if (typeof what === "object") {
    const index = steps.findIndex(({ until }) => sameGoal(until, what));

    return Math.max(done, index + 1);
  }
  const step = steps.at(done);

  return step !== undefined && sameGoal(step.until, what) ? done + 1 : done;
}

// A module singleton, like every store here: call its actions only from the browser.
export const usePlaySession = create<PlaySessionState>()((set) => ({
  phase: "intro",
  level: 0,
  run: 0,
  hints: 0,
  progress: 0,
  tier: AUTO_START,
  ceiling: "high",
  begin: (level) => {
    playInput.clear();
    set((state) => ({ phase: "loading", level, run: state.run + 1, hints: 0, progress: 0.1 }));
  },
  loaded: (share) => {
    set((state) => (share > state.progress ? { progress: share } : state));
  },
  ready: () => {
    set((state) => (state.phase === "loading" ? { phase: "playing", progress: 1 } : state));
  },
  pause: () => {
    playInput.clear();
    set((state) => (state.phase === "playing" ? { phase: "paused" } : state));
  },
  resume: () => {
    playInput.clear();
    set((state) => (state.phase === "paused" ? { phase: "playing" } : state));
  },
  restart: () => {
    playInput.clear();
    set((state) => ({ phase: "loading", run: state.run + 1, hints: 0, progress: 0.1 }));
  },
  finish: () => {
    playInput.clear();
    set((state) => (state.phase === "playing" ? { phase: "finished" } : state));
  },
  leave: () => {
    playInput.clear();
    set({ phase: "intro", level: 0, hints: 0 });
  },
  did: (what, steps) => {
    set((state) => {
      const hints = hintsAfter(state.hints, what, steps);

      return hints === state.hints ? state : { hints };
    });
  },
  retune: (by) => {
    set((state) => {
      const tier = nextTier(state.tier, by);
      if (tier === state.tier || (by === 1 && state.tier === state.ceiling)) return state;

      return by === -1 ? { tier, ceiling: tier } : { tier };
    });
  },
}));

// The run's input: the shell writes into it, the scene reads it every step.
export const playInput = new PlayInput();
