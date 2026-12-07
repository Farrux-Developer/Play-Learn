"use client";

import { CircleCheck, CircleX, Swords } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { DebugBoard } from "@/components/game/debug-board";
import { GameDialog } from "@/components/game/game-dialog";
import { OrderBoard } from "@/components/game/order-board";
import { SchemeBoard } from "@/components/game/scheme-board";
import { Button } from "@/components/ui/button";
import type { Challenge } from "@/content/island-schema";
import { BOSS_POINTS, MODULE_POINTS, type Opened } from "@/lib/game/session";

type ChallengeDialogProps = {
  challenge: Challenge;
  opened: Opened;
  bossName: string;
  bossPhases: number;
  attempts: number;
  verdict: "right" | "wrong" | null;
  onCheck: (isRight: boolean) => void;
  onRetry: () => void;
  onClose: () => void;
};

// The mini-challenge of a module or of a boss's phase: HTML over the canvas, so that it can be
// read, zoomed, and solved from the keyboard or by a screen reader.
export function ChallengeDialog({
  challenge,
  opened,
  bossName,
  bossPhases,
  attempts,
  verdict,
  onCheck,
  onRetry,
  onClose,
}: ChallengeDialogProps) {
  const t = useTranslations("Game.challenge");
  // What the last check said beyond right or wrong: how close the attempt came.
  const [hint, setHint] = useState("");
  const isBoss = opened.kind === "boss";
  const points = isBoss ? BOSS_POINTS : MODULE_POINTS;
  const isLastPhase = isBoss && opened.phase + 1 >= bossPhases;
  const titleId = `challenge-${challenge.id}`;
  const isLocked = verdict !== null;

  const board = (() => {
    const props = {
      isLocked,
      onCheck: (isRight: boolean, said: string) => {
        setHint(said);
        onCheck(isRight);
      },
    };
    switch (challenge.kind) {
      case "order":
        return <OrderBoard challenge={challenge} {...props} />;
      case "scheme":
        return <SchemeBoard challenge={challenge} {...props} />;
      case "debug":
        return <DebugBoard challenge={challenge} {...props} />;
    }
  })();

  return (
    <GameDialog labelledBy={titleId}>
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          {isBoss && <Swords aria-hidden="true" className="size-4" />}
          {isBoss
            ? t("bossPhase", { boss: bossName, phase: opened.phase + 1, total: bossPhases })
            : t("module")}
        </p>
        <h2 id={titleId} className="text-xl font-bold">
          {challenge.title}
        </h2>
        <p>{challenge.prompt}</p>
      </div>
      {board}
      {verdict && (
        <>
          <div role="status" className="flex items-start gap-2">
            {verdict === "right" ? (
              <CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0 text-success" />
            ) : (
              <CircleX aria-hidden="true" className="mt-1 size-4 shrink-0 text-destructive" />
            )}
            <div className="flex min-w-0 flex-col gap-2">
              <p className="font-medium">
                {verdict === "right"
                  ? [
                      t("right", { points: attempts > 1 ? points.later : points.first }),
                      isBoss &&
                        (isLastPhase
                          ? t("bossBeaten", { boss: bossName })
                          : t("bossHit", { boss: bossName })),
                    ]
                      .filter((sentence) => sentence !== false)
                      .join(" ")
                  : `${t("wrong")} ${hint}`}
              </p>
              <p>{challenge.explanation}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {verdict === "right" ? (
              // The board's buttons are gone with the verdict: focus moves on to what comes next.
              <Button autoFocus size="touch" onClick={onClose}>
                {t("continue")}
              </Button>
            ) : (
              <>
                <Button autoFocus size="touch" onClick={onRetry}>
                  {t("tryAgain")}
                </Button>
                <Button variant="outline" size="touch" onClick={onClose}>
                  {t("leave")}
                </Button>
              </>
            )}
          </div>
        </>
      )}
      {!verdict && (
        <div>
          <Button variant="ghost" size="touch" onClick={onClose}>
            {t("leave")}
          </Button>
        </div>
      )}
    </GameDialog>
  );
}
