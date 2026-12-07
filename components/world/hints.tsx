"use client";

import { HintLadder } from "@/components/challenge/hint-ladder";
import type { Challenge } from "@/content/world-schema";
import { HINT_PENALTY } from "@/lib/progress/xp";
import { useProgressStore } from "@/store/progress-store";
import { useWorldStore } from "@/store/world-store";

// Whether the last hint of a challenge is free: on a level already won, replaying to revise is
// never punished, and a hint paid for once is not paid for again.
export function useLastHintIsFree(levelId: string, challengeId: string): boolean {
  return useProgressStore(
    (state) =>
      Object.hasOwn(state.completedWorldLevels, levelId) ||
      Object.hasOwn(state.openedHints, challengeId),
  );
}

// The three Socratic hints of a challenge. The first two are free; the third costs XP unless the
// level is won, and asks first.
export function Hints({ levelId, challenge }: { levelId: string; challenge: Challenge }) {
  const open = useWorldStore((state) => state.hintsOpen[challenge.id] ?? 0);
  const openHint = useWorldStore((state) => state.openHint);
  const openLastHint = useProgressStore((state) => state.openLastHint);
  const isFree = useLastHintIsFree(levelId, challenge.id);

  return (
    <HintLadder
      hints={challenge.hints}
      open={open}
      price={isFree ? 0 : HINT_PENALTY}
      onOpen={() => {
        openHint(challenge.id);
      }}
      onPay={() => {
        openLastHint(levelId, challenge.id);
      }}
    />
  );
}
