"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { type SyntheticEvent, useState } from "react";
import { RichLine, RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/content/schema";
import { type QuizResult, scoreQuiz, shuffledIndexes } from "@/lib/checks/answers";
import { type LessonRef, QUIZ_PASS_SCORE, isQuizPassed } from "@/lib/progress/rules";
import { PERFECT_QUIZ_BONUS } from "@/lib/progress/xp";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/store/progress-store";

function verdictText(result: QuizResult): string {
  const score = `Верных ответов: ${result.correct} из ${result.total}.`;
  if (result.correct === result.total) {
    return `${score} Без единой ошибки — бонус +${PERFECT_QUIZ_BONUS} XP!`;
  }
  if (isQuizPassed(result)) {
    return `${score} Тест пройден. Бонус даётся за все верные ответы — можно повторить.`;
  }
  const needed = Math.ceil(result.total * QUIZ_PASS_SCORE);

  return `${score} Чтобы пройти тест, нужно не меньше ${needed}. Перечитайте объяснения и попробуйте снова.`;
}

export function Quiz({ lesson, quiz }: { lesson: LessonRef; quiz: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => quiz.map(() => undefined));
  const [result, setResult] = useState<QuizResult>();
  // Changes with every new attempt, which resets the form.
  const [attempt, setAttempt] = useState(0);
  const submitQuiz = useProgressStore((state) => state.submitQuiz);
  const isPassed = useProgressStore((state) => Object.hasOwn(state.passedQuizzes, lesson.id));
  const isPerfect = useProgressStore((state) => Object.hasOwn(state.perfectQuizzes, lesson.id));
  const answered = answers.filter((answer) => answer !== undefined).length;

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    const score = scoreQuiz(quiz, answers);
    setResult(score);
    submitQuiz(lesson, score);
  };

  return (
    <form key={attempt} className="flex flex-col gap-4" onSubmit={submit}>
      <p className="text-muted-foreground">
        {isPerfect
          ? "Вы уже прошли этот тест без ошибок. Можно повторить для закрепления."
          : isPassed
            ? "Тест уже пройден. За ответы без единой ошибки ещё можно получить бонус."
            : "Пять вопросов по уроку. Для зачёта нужно четыре верных ответа."}
      </p>
      {quiz.map((question, index) => {
        const isRight = result?.marks[index];

        const promptId = `${lesson.id}-question-${index}`;

        return (
          <div
            key={index}
            role="radiogroup"
            aria-labelledby={promptId}
            className="min-w-0 rounded-xl border bg-card p-4 sm:p-5"
          >
            <div id={promptId} className="mb-3 flex gap-2 font-medium">
              <span>{index + 1}.</span>
              <div className="min-w-0">
                <RichText text={question.prompt} />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {shuffledIndexes(question.options.length, `${lesson.id}-${index}`).map((option) => (
                <label
                  key={option}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg border bg-background px-3 py-2 has-checked:border-primary",
                    result === undefined && "cursor-pointer",
                  )}
                >
                  <input
                    type="radio"
                    name={promptId}
                    checked={answers[index] === option}
                    disabled={result !== undefined}
                    onChange={() => {
                      setAnswers(answers.map((value, i) => (i === index ? option : value)));
                    }}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <RichLine text={question.options[option] ?? ""} />
                </label>
              ))}
            </div>
            {result !== undefined && (
              <div className="mt-3 flex items-start gap-2 text-sm">
                {isRight ? (
                  <CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0 text-success" />
                ) : (
                  <CircleX aria-hidden="true" className="mt-1 size-4 shrink-0 text-destructive" />
                )}
                <div className="min-w-0">
                  <p className="font-medium">{isRight ? "Верно" : "Неверно"}</p>
                  <RichText text={question.explanation} />
                </div>
              </div>
            )}
          </div>
        );
      })}
      <p role="status" className="font-medium empty:hidden">
        {result && verdictText(result)}
      </p>
      <div>
        {result === undefined ? (
          <Button type="submit" className="min-h-11 px-5" disabled={answered < quiz.length}>
            Проверить ответы ({answered} из {quiz.length})
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="min-h-11 px-5"
            onClick={() => {
              setAnswers(quiz.map(() => undefined));
              setResult(undefined);
              setAttempt((count) => count + 1);
            }}
          >
            Пройти ещё раз
          </Button>
        )}
      </div>
    </form>
  );
}
