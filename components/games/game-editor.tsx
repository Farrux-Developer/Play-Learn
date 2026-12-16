"use client";

import { Check, Trash2, Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useMemo, useState } from "react";
import { CodeEditor, type CodeEditorProps } from "@/components/lesson/code-editor";
import { Button } from "@/components/ui/button";
import {
  type CodeTask,
  isSurplus,
  lineAt,
  openingLine,
  piecesLeft,
  piecesOf,
  placePiece,
  removeLine,
} from "@/lib/code-pieces";
import type { EditorState } from "@/lib/editor";

// What a press of a piece or of "take away" changed, so that it can be undone.
type Press = { before: string; after: string; line: number };

type EditorProps = Omit<CodeEditorProps, "markedLine" | "onLine" | "children">;

// A game's code editor: the lesson's, and under it the pieces of code the mission needs, out of
// order (lib/code-pieces.ts). A press puts a piece under the marked line, so a mission can be won
// without typing a letter; typing works as ever. Without a `task` it is the editor alone: a bug
// inspector's mission has none, as a piece would point at the mistake.
export function GameEditor({ task, ...editor }: EditorProps & { task?: CodeTask }) {
  return task === undefined ? <CodeEditor {...editor} /> : <PieceEditor task={task} {...editor} />;
}

function PieceEditor({ task, ...editor }: EditorProps & { task: CodeTask }) {
  const t = useTranslations("GameKit");
  const headingId = useId();
  const { id, value, onChange } = editor;
  const { starter, solution } = task;
  const pieces = useMemo(() => piecesOf({ starter, solution }), [starter, solution]);
  const [chosen, setChosen] = useState<number>();
  const [presses, setPresses] = useState<readonly Press[]>([]);
  const [caret, setCaret] = useState<number>();
  const lines = value.split("\n");
  const line = Math.min(chosen ?? openingLine(task, value), lines.length - 1);
  const last = presses.at(-1);

  // The cursor follows the piece, for someone who goes on by typing.
  useEffect(() => {
    if (caret === undefined) return;
    const area = document.getElementById(id);
    if (area instanceof HTMLTextAreaElement) area.setSelectionRange(caret, caret);
  }, [id, caret, value]);

  const left = piecesLeft(pieces, value);
  const hint = left.every((count) => count === 0)
    ? t("piecesDone")
    : t(isSurplus(task, value, line) ? "piecesSwap" : "piecesHint", { line: line + 1 });
  const apply = (next: EditorState) => {
    setPresses([...presses, { before: value, after: next.value, line }]);
    setChosen(lineAt(next.value, next.start));
    setCaret(next.start);
    onChange(next.value);
  };
  const type = (next: string) => {
    setCaret(undefined);
    onChange(next);
  };

  return (
    <CodeEditor
      {...editor}
      onChange={type}
      markedLine={line}
      onLine={(index) => {
        setCaret(undefined);
        setChosen(index);
      }}
    >
      <section aria-labelledby={headingId} className="flex flex-col gap-2" data-testid="pieces">
        <h3 id={headingId} className="text-sm font-medium">
          {t("pieces")}
        </h3>
        <ul className="flex flex-wrap gap-2">
          {pieces.map(({ text }, index) => (
            <li key={text} className="max-w-full">
              <button
                type="button"
                disabled={left[index] === 0}
                // The cursor stays in the editor for a mouse.
                onPointerDown={(event) => {
                  if (event.pointerType === "mouse") event.preventDefault();
                }}
                onClick={() => {
                  apply(placePiece(task, value, line, text));
                }}
                className="flex min-h-11 max-w-full items-center gap-2 rounded-sm border bg-background px-3 py-2 text-left font-mono text-xs leading-5 shadow-glass hover:border-wood disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none"
              >
                <span className="min-w-0 break-words">{text}</span>
                {left[index] > 1 && (
                  <span className="shrink-0 font-sans text-muted-foreground tabular-nums">
                    {t("piecesLeft", { count: left[index] })}
                  </span>
                )}
                {left[index] === 0 && (
                  <>
                    <Check aria-hidden="true" className="size-4 shrink-0 text-success" />
                    <span className="sr-only">{t("piecePlaced")}</span>
                  </>
                )}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">{hint}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="touch"
            onClick={() => {
              apply(removeLine(value, line));
            }}
          >
            <Trash2 aria-hidden="true" />
            {t("lineRemove", { line: line + 1 })}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="touch"
            disabled={last?.after !== value}
            onClick={() => {
              if (!last) return;
              setPresses(presses.slice(0, -1));
              setChosen(last.line);
              setCaret(undefined);
              onChange(last.before);
            }}
          >
            <Undo2 aria-hidden="true" />
            {t("pieceUndo")}
          </Button>
        </div>
      </section>
    </CodeEditor>
  );
}
