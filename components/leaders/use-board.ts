import { type RefObject, useCallback, useEffect, useState } from "react";
import type { IslandSlug } from "@/lib/game/islands";
import { type Board, type Claim, leadersPath } from "@/lib/leaders/board";

export type BoardState =
  { status: "waiting" } | { status: "failed" } | { status: "ready"; board: Board };

async function ask(game: IslandSlug, method: "GET" | "POST" | "DELETE", body?: object) {
  const response = await fetch(leadersPath(game), {
    method,
    ...(body && {
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`The leaderboard answered ${String(response.status)}`);

  return (await response.json()) as Board;
}

// A game's shared board. It is asked for once `ref` comes near the screen, so a page that loads
// pays nothing for it.
export function useBoard(game: IslandSlug, ref: RefObject<HTMLElement | null>) {
  const [answers, setAnswers] = useState<Partial<Record<IslandSlug, BoardState>>>({});
  const [isNear, setNear] = useState(false);
  const state = answers[game] ?? { status: "waiting" };

  const load = useCallback(async (of: IslandSlug, request: Promise<Board>) => {
    try {
      const board = await request;
      setAnswers((all) => ({ ...all, [of]: { status: "ready", board } }));

      return true;
    } catch {
      setAnswers((all) => ({ ...all, [of]: { status: "failed" } }));

      return false;
    }
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        if (entries.some(({ isIntersecting }) => isIntersecting)) setNear(true);
      },
      { rootMargin: "200px" },
    );
    watcher.observe(ref.current);

    return () => {
      watcher.disconnect();
    };
  }, [ref]);

  const isWanted = isNear && answers[game] === undefined;
  useEffect(() => {
    if (!isWanted) return;
    const keep = (answer: BoardState) => {
      setAnswers((all) => ({ ...all, [game]: answer }));
    };
    ask(game, "GET").then(
      (board) => {
        keep({ status: "ready", board });
      },
      () => {
        keep({ status: "failed" });
      },
    );
  }, [isWanted, game]);

  return {
    state,
    retry: () => load(game, ask(game, "GET")),
    send: useCallback((claim: Claim) => load(game, ask(game, "POST", claim)), [game, load]),
    remove: (player: string) => load(game, ask(game, "DELETE", { player })),
  };
}
