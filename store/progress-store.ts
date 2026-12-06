import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  type ProgressData,
  emptyProgress,
  isRecord,
  mergeProgress,
  parseProgress,
  sameProgress,
} from "@/lib/progress/data";
import * as rules from "@/lib/progress/rules";
import { safeLocalStorage } from "@/lib/storage";

export const PROGRESS_STORAGE_KEY = "play-learn:progress";

type SavedProgress = ProgressData & {
  // The account this progress was last synced with. Null until somebody signs in.
  ownerId: string | null;
};

type ProgressState = SavedProgress & {
  solveTask: (lesson: rules.LessonRef, taskId: string, now?: Date) => void;
  submitQuiz: (lesson: rules.LessonRef, score: rules.QuizScore, now?: Date) => void;
  winGameLevel: (levelId: string, now?: Date) => void;
  winWorldLevel: (levelId: string, now?: Date) => void;
  openLastHint: (levelId: string, challengeId: string, now?: Date) => void;
  // Joins an account's progress with this browser's.
  adoptAccount: (userId: string, remote: ProgressData) => void;
};

export function pickProgress(data: ProgressData): ProgressData {
  const {
    completedTasks,
    completedLessons,
    passedQuizzes,
    perfectQuizzes,
    completedGameLevels,
    completedWorldLevels,
    openedHints,
    activeDays,
  } = data;

  return {
    completedTasks,
    completedLessons,
    passedQuizzes,
    perfectQuizzes,
    completedGameLevels,
    completedWorldLevels,
    openedHints,
    activeDays,
  };
}

function parseSaved(value: unknown): SavedProgress {
  const ownerId = isRecord(value) && typeof value.ownerId === "string" ? value.ownerId : null;

  return { ...parseProgress(value), ownerId };
}

// This store is a module singleton, so every server request shares it.
// Call its actions only from browser event handlers and effects.
export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      ...emptyProgress(),
      ownerId: null,
      solveTask: (lesson, taskId, now = new Date()) => {
        set((state) => rules.solveTask(state, lesson, taskId, now));
      },
      submitQuiz: (lesson, score, now = new Date()) => {
        set((state) => rules.submitQuiz(state, lesson, score, now));
      },
      winGameLevel: (levelId, now = new Date()) => {
        set((state) => rules.winGameLevel(state, levelId, now));
      },
      winWorldLevel: (levelId, now = new Date()) => {
        set((state) => rules.winWorldLevel(state, levelId, now));
      },
      openLastHint: (levelId, challengeId, now = new Date()) => {
        set((state) => rules.openLastHint(state, levelId, challengeId, now));
      },
      adoptAccount: (userId, remote) => {
        set((state) => {
          // Another account's progress is replaced; anonymous progress is kept.
          const switched = state.ownerId !== null && state.ownerId !== userId;
          const next = switched ? remote : mergeProgress(state, remote);
          if (state.ownerId === userId && sameProgress(state, next)) return state;

          return { ...pickProgress(next), ownerId: userId };
        });
      },
    }),
    {
      name: PROGRESS_STORAGE_KEY,
      version: 1,
      storage: safeLocalStorage(),
      // The server renders empty progress, so the browser reads storage only after that
      // first render: components/providers.tsx calls `rehydrate`.
      skipHydration: true,
      partialize: (state): SavedProgress => ({
        ...pickProgress(state),
        ownerId: state.ownerId,
      }),
      // Runs on load and whenever another tab saves.
      merge: (persisted, current) => {
        const saved = parseSaved(persisted);
        const otherAccount =
          current.ownerId !== null && saved.ownerId !== null && saved.ownerId !== current.ownerId;
        if (otherAccount) return { ...current, ...saved };

        return {
          ...current,
          ...mergeProgress(current, saved),
          ownerId: saved.ownerId ?? current.ownerId,
        };
      },
    },
  ),
);
