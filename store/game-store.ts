import { create } from "zustand";
import { gameLevelId } from "@/lib/game/ids";
import { type BadgeId, type PaintId, badges, isPaintUnlocked, paints } from "@/lib/game/rewards";
import { type Action, type Session, lobby, reduce } from "@/lib/game/session";
import type { Completions } from "@/lib/progress/data";
import { useProgressStore } from "@/store/progress-store";

// What the stage just won brought besides the score.
export type Gains = {
  // Whether it gave XP: only its first win does.
  xp: boolean;
  badges: BadgeId[];
  paints: PaintId[];
};

type GameState = {
  session: Session;
  gains: Gains;
  dispatch: (action: Action) => void;
};

const noGains: Gains = { xp: false, badges: [], paints: [] };

const earnedBadges = (won: Completions) =>
  new Set(
    badges(won)
      .filter((badge) => badge.isEarned)
      .map((badge) => badge.id),
  );

// One run of Code Islands. Nothing here is saved: a run lasts as long as the page. Learning
// progress stays in store/progress-store.ts, and learns one thing from the game: a stage was won.
// Badges and paints follow from that fact. Like every store, this is a module singleton: call
// `dispatch` only in the browser.
export const useGameStore = create<GameState>()((set, get) => ({
  session: lobby,
  gains: noGains,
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
    const levelId = gameLevelId(session.island, session.stage);
    const progress = useProgressStore.getState();
    const wonBefore = progress.completedGameLevels;
    const badgesBefore = earnedBadges(wonBefore);
    progress.winGameLevel(levelId);
    const wonAfter = useProgressStore.getState().completedGameLevels;

    set({
      session,
      gains: {
        xp: !Object.hasOwn(wonBefore, levelId),
        badges: [...earnedBadges(wonAfter)].filter((badge) => !badgesBefore.has(badge)),
        paints: paints
          .map((paint) => paint.id)
          .filter(
            (paint) => !isPaintUnlocked(wonBefore, paint) && isPaintUnlocked(wonAfter, paint),
          ),
      },
    });
  },
}));
