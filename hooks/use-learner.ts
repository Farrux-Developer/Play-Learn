import { useShallow } from "zustand/react/shallow";
import { useHydrated } from "@/hooks/use-hydrated";
import { type LessonRef, lessonStatus } from "@/lib/progress/rules";
import { type LevelState, levelStates } from "@/lib/world/map";
import { useProgressStore } from "@/store/progress-store";

// What the learner has done, counted: lessons, levels of the worlds, and those of `stageIds`, the
// stages of the islands' games, that are won. Undefined until saved progress has been read.
export function useDoneCounts(stageIds: readonly string[]) {
  const isHydrated = useHydrated(useProgressStore);
  const counts = useProgressStore(
    useShallow((state) => ({
      lessons: Object.keys(state.completedLessons).length,
      levels: Object.keys(state.completedWorldLevels).length,
      stages: stageIds.filter((id) => Object.hasOwn(state.completedGameLevels, id)).length,
    })),
  );

  return isHydrated ? counts : undefined;
}

// How far one lesson is. Undefined until saved progress has been read.
export function useLessonStatus(lesson: LessonRef) {
  const isHydrated = useHydrated(useProgressStore);
  const status = useProgressStore(useShallow((state) => lessonStatus(state, lesson)));

  return isHydrated ? status : undefined;
}

// The state of each of a world's levels, in order. Undefined until saved progress has been read.
export function useWorldLevelStates(levelIds: readonly string[]): LevelState[] | undefined {
  const isHydrated = useHydrated(useProgressStore);
  const won = useProgressStore((state) => state.completedWorldLevels);

  return isHydrated
    ? levelStates(
        levelIds.map((id) => ({ id })),
        won,
      )
    : undefined;
}
