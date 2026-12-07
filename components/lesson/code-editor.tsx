"use client";

import { useTranslations } from "next-intl";
import { type KeyboardEvent, useEffect, useRef } from "react";
import { type EditorState, indent, newLine, outdent } from "@/lib/editor";

type CodeEditorProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  // Ctrl or Cmd with Enter.
  onRun: () => void;
  onFocus?: () => void;
};

const MIN_LINES = 6;
const MAX_LINES = 24;

// A plain text area with the keys a programmer expects. No editor library: it stays small and
// works with screen readers and phone keyboards.
export function CodeEditor({ id, label, value, onChange, onRun, onFocus }: CodeEditorProps) {
  const t = useTranslations("Lesson");
  const ref = useRef<HTMLTextAreaElement>(null);
  // Where the cursor goes once the new text is on screen.
  const selection = useRef<EditorState | null>(null);
  // After Escape, Tab moves on to the next control instead of indenting.
  const leaving = useRef(false);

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
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <textarea
        ref={ref}
        id={id}
        value={value}
        rows={Math.min(Math.max(lines + 1, MIN_LINES), MAX_LINES)}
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
        onFocus={() => {
          leaving.current = false;
          onFocus?.();
        }}
        // 16px on a phone: iOS zooms the page when a smaller field takes focus.
        className="w-full resize-y rounded-2xl border border-input bg-background p-4 font-mono text-base leading-6 [tab-size:2] sm:text-sm"
      />
      <p id={`${id}-keys`} className="text-xs text-muted-foreground">
        {t("editorKeys")}
      </p>
    </div>
  );
}
