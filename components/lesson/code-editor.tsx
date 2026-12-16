"use client";

import { useTranslations } from "next-intl";
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { lineAt } from "@/lib/code-pieces";
import { type EditorState, indent, newLine, outdent } from "@/lib/editor";
import { cn } from "@/lib/utils";

export type CodeEditorProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  // Ctrl or Cmd with Enter.
  onRun: () => void;
  onFocus?: () => void;
  // The name of the file the code would live in, "index.html", shown in the panel's strip. Code,
  // the same in every language.
  fileName?: string;
  // A line to mark, from 0: where the games put the next piece of code.
  markedLine?: number;
  // The line the learner has put the cursor in.
  onLine?: (line: number) => void;
  // What belongs to the editor and stands right under its panel: the games' pieces of code, with
  // which the panel is only as tall as its code.
  children?: ReactNode;
};

const MIN_LINES = 6;
const MAX_LINES = 24;

// A plain text area with the keys a programmer expects. No editor library: it stays small and
// works with screen readers and phone keyboards.
//
// It sits in an editor panel (docs/superpowers/specs/2026-12-11-redesign-design.md, "Components"):
// code stays dark, so the panel is the night's tile in both themes (the `dark` class gives it the
// night's tokens, and it sets their foreground itself, as the colour of the text around it is the
// page's). A strip at its top names the code and its file; a rule in the direction's colour runs
// down its gutter. The text area's focus ring is drawn inside it, on the panel's own colour, where
// the night's wood reads.
export function CodeEditor({
  id,
  label,
  value,
  onChange,
  onRun,
  onFocus,
  fileName,
  markedLine,
  onLine,
  children,
}: CodeEditorProps) {
  const t = useTranslations("Lesson");
  const ref = useRef<HTMLTextAreaElement>(null);
  // Where the cursor goes once the new text is on screen.
  const selection = useRef<EditorState | null>(null);
  // After Escape, Tab moves on to the next control instead of indenting.
  const leaving = useRef(false);
  const [scrolled, setScrolled] = useState(0);

  useEffect(() => {
    const next = selection.current;
    if (next && ref.current) ref.current.setSelectionRange(next.start, next.end);
    selection.current = null;
  }, [value]);

  function apply(change: (state: EditorState) => EditorState, area: HTMLTextAreaElement) {
    const next = change({
      value: area.value,
      start: area.selectionStart,
      end: area.selectionEnd,
    });
    selection.current = next;
    if (next.value === area.value) area.setSelectionRange(next.start, next.end);
    else onChange(next.value);
  }

  function handleKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    const area = event.currentTarget;
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      onRun();
    } else if (event.key === "Escape") {
      leaving.current = true;
    } else if (event.key === "Tab") {
      if (leaving.current) return;
      event.preventDefault();
      apply(event.shiftKey ? outdent : indent, area);
    } else if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      apply(newLine, area);
    } else if (event.key !== "Shift") {
      leaving.current = false;
    }
  }

  const lines = value.split("\n").length;

  return (
    <div className={cn("flex flex-col", children === undefined ? "gap-1.5" : "gap-3")}>
      <div
        data-editor-panel
        className={cn(
          cardVariants({ surface: "scrim", padding: "none" }),
          "dark flex flex-col text-foreground",
        )}
      >
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b px-4 py-2">
          <label htmlFor={id} className="text-sm font-medium">
            {label}
          </label>
          {fileName !== undefined && (
            <span aria-hidden="true" className="font-mono text-xs text-muted-foreground">
              {fileName}
            </span>
          )}
        </div>
        <div className="relative flex overflow-hidden">
          {markedLine !== undefined && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-3 h-6 border-b-2 border-wood bg-wood/15"
              // As tall as a line of the text area (leading-6), which scrolls by itself.
              style={{
                transform: `translateY(${String(markedLine * 1.5)}rem) translateY(${String(-scrolled)}px)`,
              }}
            />
          )}
          <span aria-hidden="true" className="my-3 w-0.5 shrink-0 bg-dir" />
          <textarea
            ref={ref}
            id={id}
            value={value}
            rows={
              children === undefined
                ? Math.min(Math.max(lines + 1, MIN_LINES), MAX_LINES)
                : Math.min(Math.max(lines, 3), MAX_LINES)
            }
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            aria-describedby={`${id}-keys`}
            onChange={(event) => {
              onChange(event.target.value);
            }}
            onKeyDown={handleKey}
            onKeyUp={(event) => {
              onLine?.(lineAt(event.currentTarget.value, event.currentTarget.selectionStart));
            }}
            onClick={(event) => {
              onLine?.(lineAt(event.currentTarget.value, event.currentTarget.selectionStart));
            }}
            onScroll={(event) => {
              setScrolled(event.currentTarget.scrollTop);
            }}
            onFocus={() => {
              leaving.current = false;
              onFocus?.();
            }}
            // 16px on a phone: iOS zooms the page when a smaller field takes focus.
            className="relative w-full min-w-0 flex-1 resize-y rounded-tile bg-transparent px-4 py-3 font-mono text-base leading-6 [tab-size:2] focus-visible:-outline-offset-4 sm:text-sm"
          />
        </div>
      </div>
      {children}
      <p id={`${id}-keys`} className="text-xs text-muted-foreground">
        {t("editorKeys")}
      </p>
    </div>
  );
}
