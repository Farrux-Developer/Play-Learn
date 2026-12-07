"use client";

import { celebrate } from "@/lib/celebrate";
import { ArrowRight, CircleCheck, Map as MapIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { RichText } from "@/components/lesson/rich-text";
import { CourseLink } from "@/components/tracks/course-link";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Challenge, Level } from "@/content/world-schema";
import { BlocksChallengeBody } from "@/components/world/blocks-challenge";
import { CodeChallengeBody } from "@/components/world/code-challenge";
import { Hints } from "@/components/world/hints";
import { WebChallengeBody } from "@/components/world/web-challenge";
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

// One challenge: its goal, what success looks like, the editor or blocks, and its hints. The
// last challenge solved wins the level: the character crosses, and the level counts.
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
    celebrate();
  };

  let body;
  if (challenge.kind === "web") body = <WebChallengeBody challenge={challenge} onSolve={onSolve} />;
  else if (challenge.kind === "code") {
    body = <CodeChallengeBody challenge={challenge} onSolve={onSolve} />;
  } else body = <BlocksChallengeBody challenge={challenge} onSolve={onSolve} />;

  return (
    <div className="flex flex-col gap-4">
      {/* Takes focus when the challenge begins (level-player.tsx). */}
      <h2 data-panel-start tabIndex={-1} className="text-xl outline-none">
        {t("challenge", { number, title: challenge.title })}
      </h2>
      <RichText text={challenge.goal} />
      <p className="text-sm text-muted-foreground">
        {t("success", { success: challenge.success })}
      </p>
      {body}
      {isSolved && (
        <div className="flex flex-col items-start gap-3">
          <p className="flex items-center gap-2 font-medium text-success">
            <CircleCheck aria-hidden="true" className="size-5" />
            {isLast ? t("player.won") : t("player.solved")}
          </p>
          {isLast ? (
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
          ) : (
            <Button type="button" size="touch" onClick={nextStep}>
              {t("player.nextChallenge")}
              <ArrowRight aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
      <Hints levelId={level.id} challenge={challenge} />
    </div>
  );
}
