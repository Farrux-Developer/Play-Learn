import { useEffect } from "react";
import type { IslandSlug } from "@/lib/game/islands";
import { useLeaderStore } from "@/store/leader-store";

// Time counts while the page is in front and somebody is doing something on it.
const STEP_SECONDS = 5;
const IDLE_MS = 60_000;

const signs = ["pointerdown", "pointermove", "keydown", "wheel"] as const;

// Counts how long a game is played, for its leaderboard, in this browser only. It stops once the
// game is finished.
export function usePlayTime(game: IslandSlug, isRunning: boolean) {
  useEffect(() => {
    if (!isRunning) return;
    let seen = performance.now();
    const stop = new AbortController();
    for (const sign of signs) {
      window.addEventListener(
        sign,
        () => {
          seen = performance.now();
        },
        { passive: true, signal: stop.signal },
      );
    }
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible" || performance.now() - seen > IDLE_MS) return;
      useLeaderStore.getState().play(game, STEP_SECONDS);
    }, STEP_SECONDS * 1000);

    return () => {
      stop.abort();
      clearInterval(timer);
    };
  }, [game, isRunning]);
}
