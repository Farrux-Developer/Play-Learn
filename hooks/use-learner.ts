import { useSyncExternalStore } from "react";
import { useShallow } from "zustand/react/shallow";
import { useHydrated } from "@/hooks/use-hydrated";
import { type LessonRef, lessonStatus } from "@/lib/progress/rules";
import { addDays, dayKey, streakInfo } from "@/lib/progress/streak";
import { growthRatio, levelProgress, totalXp } from "@/lib/progress/xp";
import { useProgressStore } from "@/store/progress-store";

// Notices when the date changes while the page is open.
function subscribeToClock(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);

  return () => {
    clearInterval(timer);
  };
}

// Today in the learner's time zone. Empty on the server, which does not know it.
function useToday(): string {
  return useSyncExternalStore(
    subscribeToClock,
    () => dayKey(new Date()),
    () => "",
  );
}

// The learner's XP, level and streak. Undefined until saved progress has been read.
export function useLearnerStats() {
  const isHydrated = useHydrated(useProgressStore);
  const today = useToday();
  const data = useProgressStore(
    useShallow((state) => ({
      completedTasks: state.completedTasks,
      completedLessons: state.completedLessons,
      passedQuizzes: state.passedQuizzes,
      perfectQuizzes: state.perfectQuizzes,
      completedGameLevels: state.completedGameLevels,
      activeDays: state.activeDays,
    })),
  );
  if (!isHydrated || today === "") return undefined;
  const xp = totalXp(data);

  return {
    xp,
    ...levelProgress(xp),
    streak: streakInfo(data.activeDays, today),
    completedLessons: Object.keys(data.completedLessons).length,
    // The last seven days, today last, and whether something was done on each.
    week: Array.from({ length: 7 }, (_, index) => {
      const day = addDays(today, index - 6);

      return { day, active: data.activeDays.includes(day) };
    }),
  };
}

// How far the crystal has grown, from 0 to 1.
export function useCrystalGrowth(courseXp: number): number {
  return useProgressStore((state) => growthRatio(totalXp(state), courseXp));
}

// How far one lesson is. Undefined until saved progress has been read.
export function useLessonStatus(lesson: LessonRef) {
  const isHydrated = useHydrated(useProgressStore);
  const status = useProgressStore(useShallow((state) => lessonStatus(state, lesson)));

  return isHydrated ? status : undefined;
}
