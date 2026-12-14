import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type IslandSlug, islandOrder } from "@/lib/game/islands";
import { cleanName, isPlayer } from "@/lib/leaders/board";
import { isRecord } from "@/lib/progress/data";
import { safeLocalStorage } from "@/lib/storage";

type PerGame<Value> = Readonly<Partial<Record<IslandSlug, Value>>>;

// What this browser knows for the games' leaderboards: how long each game has been played, and, once
// the learner has put themselves on a board, their nickname and the random id that is theirs there.
// Nothing is sent before that.
type LeaderData = {
  player: string | undefined;
  name: string;
  seconds: PerGame<number>;
  joined: PerGame<boolean>;
};

type LeaderState = LeaderData & {
  play: (game: IslandSlug, seconds: number) => void;
  // Puts the learner on a game's board and gives their id.
  join: (game: IslandSlug, name: string) => string;
  leave: (game: IslandSlug) => void;
};

const nobody: LeaderData = { player: undefined, name: "", seconds: {}, joined: {} };

function parseLeader(value: unknown): LeaderData {
  if (!isRecord(value)) return nobody;
  const { player, name, seconds, joined } = value;
  const each = <Value>(from: unknown, read: (one: unknown) => Value | undefined) =>
    Object.fromEntries(
      islandOrder.flatMap((game) => {
        const one = isRecord(from) ? read(from[game]) : undefined;

        return one === undefined ? [] : [[game, one]];
      }),
    ) as PerGame<Value>;

  return {
    player: isPlayer(player) ? player : undefined,
    name: cleanName(name) ?? "",
    seconds: each(seconds, (one) =>
      typeof one === "number" && Number.isFinite(one) && one > 0 ? Math.round(one) : undefined,
    ),
    joined: each(joined, (one) => (one === true ? true : undefined)),
  };
}

export const useLeaderStore = create<LeaderState>()(
  persist(
    (set, get) => ({
      ...nobody,
      play: (game, seconds) => {
        set((state) => ({
          seconds: { ...state.seconds, [game]: (state.seconds[game] ?? 0) + seconds },
        }));
      },
      join: (game, name) => {
        const player = get().player ?? crypto.randomUUID();
        set((state) => ({ player, name, joined: { ...state.joined, [game]: true } }));

        return player;
      },
      leave: (game) => {
        set((state) => ({ joined: { ...state.joined, [game]: false } }));
      },
    }),
    {
      name: "play-learn:leader",
      version: 1,
      storage: safeLocalStorage(),
      skipHydration: true,
      partialize: ({ player, name, seconds, joined }) => ({ player, name, seconds, joined }),
      merge: (persisted, current) => ({ ...current, ...parseLeader(persisted) }),
    },
  ),
);
