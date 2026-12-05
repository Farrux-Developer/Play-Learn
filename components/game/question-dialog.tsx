"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { GameDialog } from "@/components/game/game-dialog";
import { RichLine, RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import { shuffledIndexes } from "@/lib/checks/answers";
import type { GameQuestion } from "@/lib/game/questions";
import type { Feedback } from "@/lib/game/session";
import { plural } from "@/lib/plural";

type QuestionDialogProps = {
  question: GameQuestion;
  secondsLeft: number;
  feedback: Feedback | null;
  onAnswer: (option: number) => void;
  onContinue: () => void;
};

function verdict(feedback: Feedback): string {
  if (feedback.isRight) return `Верно! +${feedback.points} очков. Фрагмент ваш.`;
  const cost = feedback.points < 0 ? ` −${-feedback.points} очков.` : "";

  return `${feedback.isTimeout ? "Время вышло." : "Неверно."}${cost} Фрагмент вернулся на место.`;
}

// The question of a fragment: HTML over the canvas, so that it can be read, zoomed, and answered
// from the keyboard or by a screen reader.
export function QuestionDialog({
  question,
  secondsLeft,
  feedback,
  onAnswer,
  onContinue,
}: QuestionDialogProps) {
  return (
    <GameDialog labelledBy="quest-question-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="quest-question-title" className="text-sm font-medium text-muted-foreground">
          Вопрос из урока «{question.lessonTitle}»
        </h2>
        {!feedback && (
          <p role="timer" className="text-sm font-medium tabular-nums">
            Осталось: {plural(secondsLeft, ["секунда", "секунды", "секунд"])}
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
                  Верный ответ: <RichLine text={question.options[question.correct] ?? ""} />
                </p>
              )}
              <RichText text={question.explanation} />
            </div>
          </div>
          <div>
            {/* The answer buttons are gone with the answer: focus moves on to what comes next. */}
            <Button autoFocus className="min-h-11 px-5" onClick={onContinue}>
              Продолжить игру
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
