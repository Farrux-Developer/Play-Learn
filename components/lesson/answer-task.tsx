"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { type SyntheticEvent, useEffect, useRef, useState } from "react";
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
  const [selected, setSelected] = useState<number[]>([]);
  const several = task.correct.length > 1;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">
        {several ? "Выберите все подходящие ответы" : "Выберите один ответ"}
      </legend>
      {shuffledIndexes(task.options.length, task.id).map((option) => (
        <label
          key={option}
          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border bg-background px-3 py-2 has-checked:border-primary"
        >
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
            className="size-4 shrink-0 accent-primary"
          />
          <RichLine text={task.options[option] ?? ""} />
        </label>
      ))}
    </fieldset>
  );
}

function Typed({ task, onAnswer }: FieldProps & { task: InputTask | NumberTask }) {
  const [value, setValue] = useState("");

  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">
        {task.type === "number" ? "Ваш ответ (число)" : "Ваш ответ"}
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
        className="min-h-11 w-full max-w-sm rounded-lg border border-input bg-background px-3"
      />
    </label>
  );
}

type Direction = "up" | "down";

function opposite(direction: Direction): Direction {
  return direction === "up" ? "down" : "up";
}

function Ordering({ task, onAnswer }: FieldProps & { task: OrderTask }) {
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
      <legend className="mb-2 text-sm font-medium">
        Расставьте по порядку кнопками «выше» и «ниже»
      </legend>
      <ol ref={list} className="flex flex-col gap-2">
        {order.map((item, position) => (
          <li
            key={item}
            className="flex items-center gap-2 rounded-lg border bg-background py-1 pr-1 pl-3"
          >
            <span className="w-5 shrink-0 text-sm text-muted-foreground">{position + 1}.</span>
            <span className="min-w-0 flex-1">
              <RichLine text={task.items[item] ?? ""} />
            </span>
            <Button
              type="button"
              variant="ghost"
              className="size-11"
              disabled={position === 0}
              data-item={item}
              data-direction="up"
              aria-label={`Выше: ${task.items[item] ?? ""}`}
              onClick={() => {
                move(position, position - 1);
              }}
            >
              <ArrowUp aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="size-11"
              disabled={position === order.length - 1}
              data-item={item}
              data-direction="down"
              aria-label={`Ниже: ${task.items[item] ?? ""}`}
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
        <Button type="submit" className="min-h-11 px-5" disabled={answer === undefined}>
          Проверить
        </Button>
      </form>
      <div role="status" className="empty:hidden">
        {verdict === true && (
          <div className="rounded-lg border border-success/40 bg-success/10 p-3">
            <p className="font-medium text-success">Верно!</p>
            <RichText text={task.explanation} />
          </div>
        )}
        {verdict === false && (
          <p className="font-medium text-warning">
            Пока неверно. Подумайте ещё и попробуйте снова.
          </p>
        )}
      </div>
      <Help hints={task.hints} />
    </div>
  );
}
