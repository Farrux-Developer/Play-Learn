// Where the leaderboards are kept, for the server only: a Redis database over its REST interface
// (Vercel KV, which is Upstash's), or this process's own memory in development. A production
// deployment without the variables has no shared board, and says so.

import { type Claim, type Entry, BOARD_SIZE, rankOf, resultOf } from "@/lib/leaders/board";

export type LeaderStorage = {
  top: (game: string) => Promise<Entry[]>;
  // Keeps the better of a player's results, under the latest name.
  put: (game: string, claim: Claim) => Promise<void>;
  drop: (game: string, player: string) => Promise<void>;
  // How many times this visitor has written in the last minute, this time included.
  count: (visitor: string) => Promise<number>;
};

const WINDOW_SECONDS = 60;
// More than the board shows, so that a name removed leaves no gap.
const KEPT = 500;

const boardKey = (game: string) => `play-learn:leaders:${game}`;
const namesKey = (game: string) => `play-learn:leaders:${game}:names`;

type Command = readonly (string | number)[];

export function redisStorage(
  url: string,
  token: string,
  send: typeof fetch = fetch,
): LeaderStorage {
  const run = async (commands: readonly Command[]): Promise<unknown[]> => {
    const response = await send(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok)
      throw new Error(`The leaderboard storage answered ${String(response.status)}`);
    const answers = (await response.json()) as { result?: unknown; error?: string }[];

    return answers.map(({ result, error }) => {
      if (error !== undefined) throw new Error(`The leaderboard storage failed: ${error}`);

      return result;
    });
  };

  return {
    top: async (game) => {
      const [ranked] = await run([
        ["ZRANGE", boardKey(game), 0, BOARD_SIZE - 1, "REV", "WITHSCORES"],
      ]);
      const flat = Array.isArray(ranked) ? ranked.map(String) : [];
      const players = flat.filter((_, index) => index % 2 === 0);
      if (players.length === 0) return [];
      const [names] = await run([["HMGET", namesKey(game), ...players]]);
      const found: unknown[] = Array.isArray(names) ? names : [];

      return players.flatMap((_, index) => {
        const name = found[index];

        return typeof name === "string" ? [{ name, ...resultOf(Number(flat[index * 2 + 1])) }] : [];
      });
    },
    put: async (game, claim) => {
      await run([
        ["ZADD", boardKey(game), "GT", rankOf(claim), claim.player],
        ["HSET", namesKey(game), claim.player, claim.name],
        ["ZREMRANGEBYRANK", boardKey(game), 0, -KEPT - 1],
      ]);
    },
    drop: async (game, player) => {
      await run([
        ["ZREM", boardKey(game), player],
        ["HDEL", namesKey(game), player],
      ]);
    },
    count: async (visitor) => {
      const key = `play-learn:rate:${visitor}`;
      const [times] = await run([
        ["INCR", key],
        ["EXPIRE", key, WINDOW_SECONDS, "NX"],
      ]);

      return Number(times);
    },
  };
}

export function memoryStorage(now: () => number = Date.now): LeaderStorage {
  const boards = new Map<string, Map<string, Entry>>();
  const visits = new Map<string, { since: number; times: number }>();
  const boardOf = (game: string) => {
    const board = boards.get(game) ?? new Map<string, Entry>();
    boards.set(game, board);

    return board;
  };

  return {
    top: (game) =>
      Promise.resolve(
        [...boardOf(game).values()].toSorted((a, b) => rankOf(b) - rankOf(a)).slice(0, BOARD_SIZE),
      ),
    put: (game, { player, ...entry }) => {
      const board = boardOf(game);
      const known = board.get(player);
      const best = known && rankOf(known) > rankOf(entry) ? known : entry;
      board.set(player, { ...best, name: entry.name });

      return Promise.resolve();
    },
    drop: (game, player) => {
      boardOf(game).delete(player);

      return Promise.resolve();
    },
    count: (visitor) => {
      const known = visits.get(visitor);
      const isFresh = !known || now() - known.since > WINDOW_SECONDS * 1000;
      const visit = isFresh ? { since: now(), times: 1 } : { ...known, times: known.times + 1 };
      visits.set(visitor, visit);

      return Promise.resolve(visit.times);
    },
  };
}

let memory: LeaderStorage | undefined;

export function leaderStorage(env: NodeJS.ProcessEnv = process.env): LeaderStorage | undefined {
  const url = env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return redisStorage(url, token);
  // The browser tests run a production build: they ask for the memory by name.
  if (env.NODE_ENV === "production" && env.LEADERS_IN_MEMORY !== "1") return undefined;
  memory ??= memoryStorage();

  return memory;
}
