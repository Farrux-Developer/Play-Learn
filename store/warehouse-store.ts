import { createMissionStore } from "@/store/mission-store";

// Warehouse-Server's progress: the missions done (`warehouse-<slug>`), in this browser only, under
// `play-learn:warehouse`, as Coder City keeps its own.
export const useWarehouseStore = createMissionStore("warehouse");
