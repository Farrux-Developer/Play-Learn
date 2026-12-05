import { create } from "zustand";
import { gameLevelId } from "@/lib/game/ids";
import { type Action, type Session, lobby, reduce } from "@/lib/game/session";
import { useProgressStore } from "@/store/progress-store";

type GameState = {
  session: Session;
  // Whether the level just won gave XP: only its first win does.
  wonXp: boolean;
  dispatch: (action: Action) => void;
};

// One run of Code Quest. Nothing here is saved: a run lasts as long as the page. Learning
// progress stays in store/progress-store.ts, and learns one thing from the game: a level was won.
// Like every store, this is a module singleton: call `dispatch` only in the browser.
export const useGameStore = create<GameState>()((set, get) => ({
  session: lobby,
  wonXp: false,
  dispatch: (action) => {
    const before = get().session;
    const session = reduce(before, action);
    if (session === before) return;

    const isWin =
      before.phase === "playing" && (session.phase === "level-won" || session.phase === "finished");
    if (!isWin) {
      set({ session });

      return;
    }
    const levelId = gameLevelId(session.trackSlug, session.level);
    const progress = useProgressStore.getState();
    const wonXp = !Object.hasOwn(progress.completedGameLevels, levelId);
    progress.winGameLevel(levelId);
    set({ session, wonXp });
  },
}));
