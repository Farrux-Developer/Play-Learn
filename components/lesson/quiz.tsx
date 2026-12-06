"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { useTranslations } from "next-intl";
import { type SyntheticEvent, useState } from "react";
import { cardVariants } from "@/components/card";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { RichLine, RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/content/schema";
import { type QuizResult, scoreQuiz, shuffledIndexes } from "@/lib/checks/answers";
import { type LessonRef, QUIZ_PASS_SCORE, isQuizPassed } from "@/lib/progress/rules";
import { PERFECT_QUIZ_BONUS } from "@/lib/progress/xp";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/store/progress-store";

export function Quiz({ lesson, quiz }: { lesson: LessonRef; quiz: QuizQuestion[] }) {
  const t = useTranslations("Lesson.quiz");
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => quiz.map(() => undefined));
  const [result, setResult] = useState<QuizResult>();
  // Changes with every new attempt, which resets the form.
  const [attempt, setAttempt] = useState(0);
  const submitQuiz = useProgressStore((state) => state.submitQuiz);
  const isPassed = useProgressStore((state) => Object.hasOwn(state.passedQuizzes, lesson.id));
  const isPerfect = useProgressStore((state) => Object.hasOwn(state.perfectQuizzes, lesson.id));
  const answered = answers.filter((answer) => answer !== undefined).length;

  // The score, and what it means for the lesson.
  const verdict = (score: QuizResult) => {
    let outcome = t("failed", { needed: Math.ceil(score.total * QUIZ_PASS_SCORE) });
    if (score.correct === score.total) outcome = t("perfect", { bonus: PERFECT_QUIZ_BONUS });
    else if (isQuizPassed(score)) outcome = t("passed");

    return `${t("score", { correct: score.correct, total: score.total })} ${outcome}`;
  };

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    const score = scoreQuiz(quiz, answers);
    setResult(score);
    submitQuiz(lesson, score);
  };

  return (
    <form key={attempt} className="flex flex-col gap-4" onSubmit={submit}>
      <p className="text-muted-foreground">
        {isPerfect ? t("introPerfect") : isPassed ? t("introPassed") : t("intro")}
      </p>
      {quiz.map((question, index) => {
        const isRight = result?.marks[index];

        const promptId = `${lesson.id}-question-${index}`;

        return (
          <div
            key={index}
            role="radiogroup"
            aria-labelledby={promptId}
            className={cn(cardVariants({ surface: "glass" }), "min-w-0")}
          >
            <div id={promptId} className="mb-4 flex items-start gap-3 text-lg font-semibold">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ai bg-card font-heading text-sm font-bold text-ai-ink">
                {index + 1}
                <span className="sr-only">.</span>
              </span>
              <div className="min-w-0 pt-0.5">
                <RichText text={question.prompt} />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {shuffledIndexes(question.options.length, `${lesson.id}-${index}`).map((option) => (
                <ChoiceRow key={option}>
                  <input
                    type="radio"
                    name={promptId}
                    checked={answers[index] === option}
                    disabled={result !== undefined}
                    onChange={() => {
                      setAnswers(answers.map((value, i) => (i === index ? option : value)));
                    }}
                    className={choiceInput}
                  />
                  <RichLine text={question.options[option] ?? ""} />
                </ChoiceRow>
              ))}
            </div>
            {result !== undefined && (
              <div className="mt-4 flex items-start gap-2">
                {isRight ? (
                  <CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0 text-success" />
                ) : (
                  <CircleX aria-hidden="true" className="mt-1 size-4 shrink-0 text-destructive" />
                )}
                <div className="min-w-0">
                  <p className="font-medium">{isRight ? t("right") : t("wrong")}</p>
                  <RichText text={question.explanation} />
                </div>
              </div>
            )}
          </div>
        );
      })}
      <p role="status" className="font-medium empty:hidden">
        {result && verdict(result)}
      </p>
      <div>
        {result === undefined ? (
          <Button type="submit" size="touch" disabled={answered < quiz.length}>
            {t("submit", { answered, total: quiz.length })}
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="touch"
            onClick={() => {
              setAnswers(quiz.map(() => undefined));
              setResult(undefined);
              setAttempt((count) => count + 1);
            }}
          >
            {t("again")}
          </Button>
        )}
      </div>
    </form>
  );
}
