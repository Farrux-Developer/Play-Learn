"use client";

import { HintLadder } from "@/components/challenge/hint-ladder";
import type { Challenge } from "@/content/world-schema";
import { useWorldStore } from "@/store/world-store";

// The three Socratic hints of a challenge, every one of them free.
export function Hints({ challenge }: { challenge: Challenge }) {
  const open = useWorldStore((state) => state.hintsOpen[challenge.id] ?? 0);
  const openHint = useWorldStore((state) => state.openHint);

  return (
    <HintLadder
      hints={challenge.hints}
      open={open}
      onOpen={() => {
        openHint(challenge.id);
      }}
    />
  );
}
