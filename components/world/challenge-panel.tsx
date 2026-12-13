"use client";

import { ArrowRight, Map as MapIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { StatusShape } from "@/components/games/status-shape";
import { Khatam } from "@/components/khatam";
import { RichText } from "@/components/lesson/rich-text";
import { CourseLink } from "@/components/tracks/course-link";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Challenge, Level } from "@/content/world-schema";
import { BlocksChallengeBody } from "@/components/world/blocks-challenge";
import { CodeChallengeBody } from "@/components/world/code-challenge";
import { Hints } from "@/components/world/hints";
import { WebChallengeBody } from "@/components/world/web-challenge";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/store/progress-store";
import { useWorldStore } from "@/store/world-store";

export type Onward = { title?: string; href: string };

type ChallengePanelProps = {
  level: Level;
  challenge: Challenge;
  number: number;
  // Where the learner goes once the level is won: the next level, or back to the map.
  onward: Onward;
};

// One challenge: its goal, what success looks like (○, and ● once it holds), the editor or
// blocks, and its hints. The last challenge solved wins the level: the character crosses, the
// level counts, and its tile is laid with the wood khatam, the win moment.
export function ChallengePanel({ level, challenge, number, onward }: ChallengePanelProps) {
  const t = useTranslations("World");
  const isSolved = useWorldStore((state) => state.solved[challenge.id] === true);
  const solve = useWorldStore((state) => state.solve);
  const nextStep = useWorldStore((state) => state.nextStep);
  const showScene = useWorldStore((state) => state.showScene);
  const winWorldLevel = useProgressStore((state) => state.winWorldLevel);
  const isLast = number === level.challenges.length;

  const onSolve = () => {
    solve(challenge.id);
    if (!isLast) return;
    showScene({ crossed: true });
    winWorldLevel(level.id);
  };

  let body;
  if (challenge.kind === "web") body = <WebChallengeBody challenge={challenge} onSolve={onSolve} />;
  else if (challenge.kind === "code") {
    body = <CodeChallengeBody challenge={challenge} onSolve={onSolve} />;
  } else body = <BlocksChallengeBody challenge={challenge} onSolve={onSolve} />;

  return (
    <div className="flex flex-col gap-4">
      {/* Takes focus when the challenge begins (level-player.tsx). */}
      <h2 data-panel-start tabIndex={-1} className="text-heading outline-none">
        {t("challenge", { number, title: challenge.title })}
      </h2>
      <RichText text={challenge.goal} />
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <StatusShape status={isSolved ? "ok" : "pending"} className="mt-1" />
        <span>{t("success", { success: challenge.success })}</span>
      </p>
      {body}
      {/* The news is laid like a tile (`tile-lay`, app/globals.css). */}
      {isSolved && !isLast && (
        <div className="tile-lay flex flex-col items-start gap-3">
          <p className="flex items-center gap-2 font-medium">
            <StatusShape status="ok" />
            {t("player.solved")}
          </p>
          <Button type="button" size="touch" onClick={nextStep}>
            {t("player.nextChallenge")}
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      )}
      {/* The win moment: a tile with the world's band and the khatam in wood, one of the three
          places the mark appears. The shape and the word say the level is won. */}
      {isSolved && isLast && (
        <div
          className={cn(
            cardVariants({ surface: "band", padding: "compact" }),
            "tile-lay flex flex-col gap-4 sm:flex-row sm:items-center",
          )}
        >
          <Khatam variant="solid" className="size-12 shrink-0 text-wood" />
          <div className="flex min-w-0 flex-col items-start gap-3">
            <p className="flex items-center gap-2 font-heading text-heading">
              <StatusShape status="ok" className="size-3.5" />
              {t("player.won")}
            </p>
            <CourseLink href={onward.href} className={buttonVariants({ size: "touch" })}>
              {onward.title === undefined ? (
                <MapIcon aria-hidden="true" />
              ) : (
                <ArrowRight aria-hidden="true" />
              )}
              {onward.title === undefined
                ? t("player.toMap")
                : t("player.nextLevel", { title: onward.title })}
            </CourseLink>
          </div>
        </div>
      )}
      <Hints challenge={challenge} />
    </div>
  );
}
