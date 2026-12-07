"use client";

import { Check, Crown, Timer } from "lucide-react";
import { useTranslations } from "next-intl";
import { ProgressBar } from "@/components/progress/progress-bar";
import { cardVariants } from "@/components/card";
import { BOSS_LEVEL } from "@/lib/game/ids";
import { clockText } from "@/lib/games/clock";
import { cn } from "@/lib/utils";

type GameHudProps = {
  stages: number;
  stage: number;
  won: (stage: number) => boolean;
  onStage: (stage: number) => void;
  // What winning the stage now gives; 0 once it is won.
  reward: number;
  isWon: boolean;
  // Seconds left on the boss's clock, when it runs.
  secondsLeft: number | undefined;
  progress: { done: number; total: number } | undefined;
};

// The same bar over every island's game: the stages, what the stage is worth, the clock and how
// close the work is. Opaque: over a game's picture, contrast must not depend on what is behind.
export function GameHud({
  stages,
  stage,
  won,
  onStage,
  reward,
  isWon,
  secondsLeft,
  progress,
}: GameHudProps) {
  const t = useTranslations("Game.host");

  return (
    <div
      data-testid="game-hud"
      className={cn(cardVariants({ padding: "compact" }), "flex flex-col gap-3")}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <nav aria-label={t("stagesLabel")}>
          <ol className="flex flex-wrap gap-2">
            {Array.from({ length: stages }, (_, index) => {
              const number = index + 1;
              const isBoss = number === BOSS_LEVEL;
              const isCurrent = number === stage;

              return (
                <li key={number}>
                  <button
                    type="button"
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => {
                      onStage(number);
                    }}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors motion-reduce:transition-none",
                      isCurrent ? "border-primary bg-primary/15" : "hover:bg-muted",
                    )}
                  >
                    {isBoss && <Crown aria-hidden="true" className="size-4 text-warning" />}
                    {isBoss ? t("boss") : t("stage", { number })}
                    {won(number) && (
                      <>
                        <Check aria-hidden="true" className="size-4 text-success" />
                        <span className="sr-only">{t("wonMark")}</span>
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {secondsLeft !== undefined && (
            <span
              data-testid="game-clock"
              className={cn(
                "inline-flex items-center gap-1.5 font-mono font-medium tabular-nums",
                secondsLeft <= 10 && "text-destructive",
              )}
            >
              <Timer aria-hidden="true" className="size-4" />
              <span className="sr-only">{t("timeLeft")}</span>
              {clockText(secondsLeft)}
            </span>
          )}
          <span data-testid="game-reward" className="font-medium">
            {isWon ? t("rewardTaken") : t("reward", { xp: reward })}
          </span>
        </div>
      </div>
      {progress && progress.total > 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-xs text-muted-foreground">
            {t("progress", { done: progress.done, total: progress.total })}
          </p>
          <ProgressBar value={progress.done} max={progress.total} label={t("progressLabel")} />
        </div>
      )}
    </div>
  );
}
