"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { type SyntheticEvent, useEffect, useRef, useState } from "react";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { StatusShape } from "@/components/games/status-shape";
import { Help } from "@/components/lesson/help";
import { RichLine, RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import type { ChoiceTask, InputTask, NumberTask, OrderTask } from "@/content/schema";
import {
  isAcceptedText,
  isRightChoice,
  isRightNumber,
  isRightOrder,
  shuffledIndexes,
} from "@/lib/checks/answers";

type AnswerTask = ChoiceTask | InputTask | NumberTask | OrderTask;

type FieldProps = {
  // Reports the current answer's correctness, or nothing while there is no answer.
  onAnswer: (isRight: boolean | undefined) => void;
};

function Choices({ task, onAnswer }: FieldProps & { task: ChoiceTask }) {
  const t = useTranslations("Lesson.answer");
  const [selected, setSelected] = useState<number[]>([]);
  const several = task.correct.length > 1;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">
        {several ? t("chooseAll") : t("chooseOne")}
      </legend>
      {shuffledIndexes(task.options.length, task.id).map((option) => (
        <ChoiceRow key={option}>
          <input
            type={several ? "checkbox" : "radio"}
            name={task.id}
            checked={selected.includes(option)}
            onChange={(event) => {
              let next = [option];
              if (several) {
                next = event.target.checked
                  ? [...selected, option]
                  : selected.filter((index) => index !== option);
              }
              setSelected(next);
              onAnswer(next.length > 0 ? isRightChoice(task.correct, next) : undefined);
            }}
            className={choiceInput}
          />
          <RichLine text={task.options[option] ?? ""} />
        </ChoiceRow>
      ))}
    </fieldset>
  );
}

function Typed({ task, onAnswer }: FieldProps & { task: InputTask | NumberTask }) {
  const t = useTranslations("Lesson.answer");
  const [value, setValue] = useState("");

  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">
        {task.type === "number" ? t("yourNumber") : t("yours")}
      </span>
      <input
        type="text"
        inputMode={task.type === "number" ? "decimal" : "text"}
        autoComplete="off"
        autoCapitalize="off"
        value={value}
        onChange={(event) => {
          const typed = event.target.value;
          setValue(typed);
          if (typed.trim() === "") onAnswer(undefined);
          else if (task.type === "number") {
            onAnswer(isRightNumber(task.answer, task.tolerance ?? 0, typed));
          } else onAnswer(isAcceptedText(task.accept, typed));
        }}
        className="min-h-11 w-full max-w-sm rounded-tile border border-input bg-background px-4 text-base"
      />
    </label>
  );
}

type Direction = "up" | "down";

function opposite(direction: Direction): Direction {
  return direction === "up" ? "down" : "up";
}

function Ordering({ task, onAnswer }: FieldProps & { task: OrderTask }) {
  const t = useTranslations("Lesson.answer");
  const [order, setOrder] = useState(() => shuffledIndexes(task.items.length, task.id));
  const list = useRef<HTMLOListElement>(null);
  // The button that takes focus once a move is on screen.
  const focusAfterMove = useRef<{ item: number; direction: Direction } | null>(null);

  useEffect(() => {
    const target = focusAfterMove.current;
    focusAfterMove.current = null;
    if (!target) return;
    list.current
      ?.querySelector<HTMLButtonElement>(
        `[data-item="${target.item}"][data-direction="${target.direction}"]`,
      )
      ?.focus();
  }, [order]);

  const move = (from: number, to: number) => {
    const next = [...order];
    const [item = 0] = next.splice(from, 1);
    next.splice(to, 0, item);
    // Focus stays with the item that moved, so that it can move on. At either end its button for
    // that direction turns off, and a button that turns off loses focus: its other button takes it.
    const direction: Direction = to < from ? "up" : "down";
    const atEnd = to === 0 || to === next.length - 1;
    focusAfterMove.current = { item, direction: atEnd ? opposite(direction) : direction };
    setOrder(next);
    onAnswer(isRightOrder(next));
  };

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{t("order")}</legend>
      <ol ref={list} className="flex flex-col gap-2">
        {order.map((item, position) => (
          <li
            key={item}
            className="flex items-center gap-2 rounded-tile border bg-background py-1 pr-1 pl-4"
          >
            <span className="w-5 shrink-0 text-sm text-muted-foreground">{position + 1}.</span>
            <span className="min-w-0 flex-1">
              <RichLine text={task.items[item] ?? ""} />
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-touch"
              disabled={position === 0}
              data-item={item}
              data-direction="up"
              aria-label={t("up", { item: task.items[item] ?? "" })}
              onClick={() => {
                move(position, position - 1);
              }}
            >
              <ArrowUp aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-touch"
              disabled={position === order.length - 1}
              data-item={item}
              data-direction="down"
              aria-label={t("down", { item: task.items[item] ?? "" })}
              onClick={() => {
                move(position, position + 1);
              }}
            >
              <ArrowDown aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ol>
    </fieldset>
  );
}

// A task answered on the page and judged by comparing answers.
export function AnswerTaskBody({ task, onSolve }: { task: AnswerTask; onSolve: () => void }) {
  const t = useTranslations("Lesson.answer");
  // Whether the current answer is right; an untouched ordering is a wrong answer.
  const [answer, setAnswer] = useState<boolean | undefined>(
    task.type === "order" ? false : undefined,
  );
  const [verdict, setVerdict] = useState<boolean>();

  const update = (isRight: boolean | undefined) => {
    setAnswer(isRight);
    setVerdict(undefined);
  };
  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    if (answer === undefined) return;
    setVerdict(answer);
    if (answer) onSolve();
  };

  return (
    <div className="flex flex-col gap-4">
      <form className="flex flex-col items-start gap-4" onSubmit={submit}>
        <div className="w-full">
          {task.type === "choice" && <Choices task={task} onAnswer={update} />}
          {(task.type === "input" || task.type === "number") && (
            <Typed task={task} onAnswer={update} />
          )}
          {task.type === "order" && <Ordering task={task} onAnswer={update} />}
        </div>
        <Button type="submit" size="touch" disabled={answer === undefined}>
          {t("check")}
        </Button>
      </form>
      <div role="status" className="empty:hidden">
        {verdict === true && (
          <div className="flex flex-col gap-2 rounded-tile border border-success/40 p-4">
            <p className="flex items-center gap-2 font-medium">
              <StatusShape status="ok" />
              {t("right")}
            </p>
            <RichText text={task.explanation} />
          </div>
        )}
        {verdict === false && (
          <p className="flex items-start gap-2 font-medium">
            <StatusShape status="check" className="mt-1.5" />
            {t("wrong")}
          </p>
        )}
      </div>
      <Help hints={task.hints} />
    </div>
  );
}
