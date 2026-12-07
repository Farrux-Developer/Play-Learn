import { create } from "zustand";
import type { Level, LevelScene } from "@/content/world-schema";
import { type SceneState, initialScene } from "@/lib/world/scene-state";

type WorldState = {
  levelId: string | null;
  // The beats come first, then the challenges: step < beats is a beat.
  step: number;
  beats: number;
  steps: number;
  layout: LevelScene;
  scene: SceneState;
  // Challenge id → how many of its hints are open (1 to 3).
  hintsOpen: Readonly<Partial<Record<string, number>>>;
  solved: Readonly<Partial<Record<string, true>>>;
  startLevel: (level: Level) => void;
  nextStep: () => void;
  skipToChallenges: () => void;
  showScene: (change: Partial<SceneState>) => void;
  // Opens the next hint and returns how many are open now.
  openHint: (challengeId: string) => number;
  solve: (challengeId: string) => void;
};

const noScene: LevelScene = { gap: 0, slots: 0 };

// The level being played. Nothing here is saved: a level replays from its first beat, while the
// learner's drafts (store/draft-store.ts) and progress (store/progress-store.ts) stay. Like every
// store, a module singleton: call its actions only in the browser.
export const useWorldStore = create<WorldState>()((set, get) => ({
  levelId: null,
  step: 0,
  beats: 0,
  steps: 0,
  layout: noScene,
  scene: initialScene(noScene),
  hintsOpen: {},
  solved: {},
  startLevel: (level) => {
    set({
      levelId: level.id,
      step: 0,
      beats: level.mentor.length,
      steps: level.mentor.length + level.challenges.length,
      layout: level.scene,
      scene: initialScene(level.scene),
      hintsOpen: {},
      solved: {},
    });
  },
  nextStep: () => {
    const { step, steps, beats, layout, scene } = get();
    const next = Math.min(step + 1, Math.max(0, steps - 1));
    if (next === step) return;
    // A challenge starts on the untouched scene: what a beat or the challenge before it showed
    // is not the learner's doing.
    set({ step: next, scene: next >= beats ? initialScene(layout) : scene });
  },
  skipToChallenges: () => {
    const { beats, steps, layout } = get();
    if (beats >= steps) return;
    set({ step: beats, scene: initialScene(layout) });
  },
  showScene: (change) => {
    set((state) => ({ scene: { ...state.scene, ...change } }));
  },
  openHint: (challengeId) => {
    const open = Math.min(3, (get().hintsOpen[challengeId] ?? 0) + 1);
    set((state) => ({ hintsOpen: { ...state.hintsOpen, [challengeId]: open } }));

    return open;
  },
  solve: (challengeId) => {
    set((state) => ({ solved: { ...state.solved, [challengeId]: true } }));
  },
}));
