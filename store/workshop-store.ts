import { createMissionStore } from "@/store/mission-store";

// World Workshop's progress: the missions done (`workshop-<slug>`), in this browser only, under
// `play-learn:workshop`, as Coder City keeps its own.
export const useWorkshopStore = createMissionStore("workshop");
