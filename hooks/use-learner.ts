import { useShallow } from "zustand/react/shallow";
import { useHydrated } from "@/hooks/use-hydrated";
import { type LessonRef, lessonStatus } from "@/lib/progress/rules";
import { type LevelState, levelStates } from "@/lib/world/map";
import { useProgressStore } from "@/store/progress-store";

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
