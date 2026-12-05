"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { useTranslations } from "next-intl";
import { GameDialog } from "@/components/game/game-dialog";
import { RichLine, RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import { shuffledIndexes } from "@/lib/checks/answers";
import type { GameQuestion } from "@/lib/game/questions";
import type { Feedback } from "@/lib/game/session";

type QuestionDialogProps = {
  question: GameQuestion;
  secondsLeft: number;
  feedback: Feedback | null;
  onAnswer: (option: number) => void;
  onContinue: () => void;
};

// The question of a fragment: HTML over the canvas, so that it can be read, zoomed, and answered
// from the keyboard or by a screen reader.
export function QuestionDialog({
  question,
  secondsLeft,
  feedback,
  onAnswer,
  onContinue,
}: QuestionDialogProps) {
  const t = useTranslations("Game.question");
  // What the answer earned or cost, and where the fragment is now.
  const verdict = (given: Feedback) =>
    given.isRight
      ? t("right", { points: given.points })
      : [
          given.isTimeout ? t("timeout") : t("wrong"),
          given.points < 0 && t("cost", { points: -given.points }),
          t("returned"),
        ]
          .filter((sentence) => sentence !== false)
          .join(" ");

  return (
    <GameDialog labelledBy="quest-question-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="quest-question-title" className="text-sm font-medium text-muted-foreground">
          {t("from", { lesson: question.lessonTitle })}
        </h2>
        {!feedback && (
          <p role="timer" className="text-sm font-medium tabular-nums">
            {t("timeLeft", { seconds: secondsLeft })}
          </p>
        )}
      </div>
      <div className="min-w-0 font-medium">
        <RichText text={question.prompt} />
      </div>
      {feedback ? (
        <>
          <div role="status" className="flex items-start gap-2">
            {feedback.isRight ? (
              <CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0 text-success" />
            ) : (
              <CircleX aria-hidden="true" className="mt-1 size-4 shrink-0 text-destructive" />
            )}
            <div className="flex min-w-0 flex-col gap-2">
              <p className="font-medium">{verdict(feedback)}</p>
              {!feedback.isRight && (
                <p>
                  {t("rightAnswer")} <RichLine text={question.options[question.correct] ?? ""} />
                </p>
              )}
              <RichText text={question.explanation} />
            </div>
          </div>
          <div>
            {/* The answer buttons are gone with the answer: focus moves on to what comes next. */}
            <Button autoFocus size="touch" onClick={onContinue}>
              {t("continue")}
            </Button>
          </div>
        </>
      ) : (
        <ul className="flex flex-col gap-2">
          {shuffledIndexes(question.options.length, question.id).map((option) => (
            <li key={option}>
              <Button
                variant="outline"
                className="h-auto min-h-11 w-full justify-start px-3 py-2 text-left text-base font-normal whitespace-normal"
                onClick={() => {
                  onAnswer(option);
                }}
              >
                <RichLine text={question.options[option] ?? ""} />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </GameDialog>
  );
}
