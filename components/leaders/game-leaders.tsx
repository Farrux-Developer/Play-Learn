"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { BoardTable } from "@/components/leaders/board-table";
import { useBoard } from "@/components/leaders/use-board";
import { useResult } from "@/components/leaders/use-result";
import { Button } from "@/components/ui/button";
import { usePlayTime } from "@/hooks/use-play-time";
import type { IslandSlug } from "@/lib/game/islands";
import { NAME_LENGTH, cleanName } from "@/lib/leaders/board";
import { cn } from "@/lib/utils";
import { useLeaderStore } from "@/store/leader-store";

// A game's leaderboard under the game. No account: a nickname, and only once the learner asks to
// stand on the board; from then on every mission won moves them by itself, and one button takes
// them off it.
export function GameLeaders({ game }: { game: IslandSlug }) {
  const t = useTranslations("Leaders");
  const ref = useRef<HTMLElement>(null);
  const titleId = useId();
  const nameId = useId();
  const { state, retry, send, remove } = useBoard(game, ref);
  const { isRead, total, result, mine, name, player } = useResult(game);
  const [typed, setTyped] = useState<string>();
  const [note, setNote] = useState("");
  const sent = useRef(0);
  const { done, seconds } = result;
  const isShared = state.status === "ready" && state.board.isShared;
  usePlayTime(game, isRead && done < total);

  // Another mission won: the board learns it.
  useEffect(() => {
    if (!player || !isShared || done === 0 || sent.current === done) return;
    sent.current = done;
    void send({ player, name, done, seconds });
  }, [player, isShared, done, seconds, name, send]);

  const join = async () => {
    const clean = cleanName(typed ?? name);
    if (!clean) {
      setNote(t("badName"));

      return;
    }
    const id = useLeaderStore.getState().join(game, clean);
    sent.current = done;
    const isSent = !isShared || (await send({ player: id, name: clean, done, seconds }));
    setNote(isSent ? t("joined", { name: clean }) : "");
    setTyped(undefined);
  };
  const leave = async () => {
    if (!player) return;
    const isGone = !isShared || (await remove(player));
    if (!isGone) return;
    useLeaderStore.getState().leave(game);
    setNote(t("left"));
  };

  return (
    <section
      ref={ref}
      aria-labelledby={titleId}
      data-testid="leaders"
      className={cn(cardVariants(), "flex flex-col gap-4")}
    >
      <div className="flex flex-col gap-1">
        <h2 id={titleId} className="text-heading">
          {t("title")}
        </h2>
        <p className="leading-7 text-muted-foreground">{t("lead")}</p>
      </div>
      <BoardTable
        state={state}
        mine={mine}
        total={total}
        caption={t("title")}
        onRetry={() => void retry()}
      />
      {done === 0 ? (
        <p className="leading-7 text-muted-foreground">{t("playFirst")}</p>
      ) : (
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void join();
          }}
        >
          <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1.5">
            <label htmlFor={nameId} className="text-sm font-medium">
              {t("nameLabel")}
            </label>
            <input
              id={nameId}
              value={typed ?? name}
              onChange={(event) => {
                setTyped(event.target.value);
              }}
              maxLength={NAME_LENGTH.most}
              autoComplete="off"
              spellCheck={false}
              className="min-h-11 rounded-sm border bg-background px-3 text-base sm:text-sm"
            />
          </div>
          <Button type="submit" size="touch">
            {player ? t("rename") : t("join")}
          </Button>
          {player && (
            <Button type="button" variant="outline" size="touch" onClick={() => void leave()}>
              {t("leave")}
            </Button>
          )}
        </form>
      )}
      <p role="status" className="text-sm empty:hidden">
        {note}
      </p>
    </section>
  );
}
