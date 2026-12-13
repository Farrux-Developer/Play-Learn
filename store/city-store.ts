import { createMissionStore } from "@/store/mission-store";

// Coder City's progress: the missions done (`city-<slug>`), in this browser only, under
// `play-learn:city`. It is not a fact of lib/progress: it is not synced, as the game's design asks
// (docs/superpowers/specs/2026-12-11-coder-city-design.md). What it saved before the records had
// excerpts (a bare time per mission) still reads, so nobody loses a mission.
export const useCityStore = createMissionStore("city");
