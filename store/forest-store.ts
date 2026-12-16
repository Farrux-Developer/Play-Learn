import { createMissionStore } from "@/store/mission-store";

// Neuro-Forest's progress: the missions done (`forest-<slug>`), in this browser only, under
// `play-learn:forest`, as Coder City keeps its own.
export const useForestStore = createMissionStore("forest");
