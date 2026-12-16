import { useEffect } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import type { IslandSlug } from "@/lib/game/islands";
import { islandStages } from "@/lib/game/stages";
import type { Entry } from "@/lib/leaders/board";
import { useLeaderStore } from "@/store/leader-store";

// This browser's own result in a game, and whether it stands on the shared board.
export function useResult(game: IslandSlug) {
  const { ids, store } = islandStages[game];
  const isGameRead = useHydrated(store);
  const isLeaderRead = useHydrated(useLeaderStore);
  const records = store((state) => state.done);
  const { player, name, joined, seconds } = useLeaderStore();
  const isRead = isGameRead && isLeaderRead;
  const done = isRead ? ids.filter((id) => Object.hasOwn(records, id)).length : 0;

  useEffect(() => {
    if (!store.persist.hasHydrated()) void store.persist.rehydrate();
    if (!useLeaderStore.persist.hasHydrated()) void useLeaderStore.persist.rehydrate();
  }, [store]);

  // A mission takes longer than the clock's first step; nothing played reads as less than that.
  const result = { done, seconds: Math.max(done * 5, seconds[game] ?? 0) };
  const mine: Entry | undefined = done > 0 && name !== "" ? { name, ...result } : undefined;

  return {
    isRead,
    total: ids.length,
    result,
    mine,
    name,
    player: joined[game] === true ? player : undefined,
  };
}
