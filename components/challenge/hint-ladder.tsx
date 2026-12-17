"use client";

import { Lightbulb } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";

type HintLadderProps = {
  // The three Socratic hints, questions with the `backticks` convention of task prompts.
  hints: readonly string[];
  // How many are open.
  open: number;
  onOpen: () => void;
};

// The hints of a challenge, opened in order, every one of them free. Shared by the worlds' levels
// and the games' stages, which keep what is open themselves. A hint is no warning: it is an inset
// in muted with its number as a label, not a status's tint.
export function HintLadder({ hints, open, onOpen }: HintLadderProps) {
  const t = useTranslations("Hints");
  const newest = useRef<HTMLLIElement>(null);
  // The new hint takes focus: a screen reader reads it, and focus does not vanish with the
  // button, which goes away after the last hint.
  const hasNewHint = useRef(false);
  const last = hints.length - 1;

  useEffect(() => {
    if (!hasNewHint.current) return;
    hasNewHint.current = false;
    newest.current?.focus();
  }, [open]);

  const reveal = () => {
    hasNewHint.current = true;
    onOpen();
  };

  let label = t("open", { number: open + 1 });
  if (open === last) label = t("last");

  return (
    <div className="flex flex-col items-start gap-3">
      {open > 0 && (
        <ol className="flex w-full flex-col gap-2">
          {hints.slice(0, open).map((hint, index) => (
            <li
              key={index}
              ref={index === open - 1 ? newest : undefined}
              tabIndex={-1}
              className="rounded-tile border bg-muted p-4"
            >
              <p className="mb-1 text-label text-muted-foreground uppercase tabular-nums">
                {t("label", { number: index + 1 })}
              </p>
              <RichText text={hint} />
            </li>
          ))}
        </ol>
      )}
      {open <= last && (
        <Button data-hint-trigger type="button" variant="outline" size="touch" onClick={reveal}>
          <Lightbulb aria-hidden="true" />
          {label}
        </Button>
      )}
    </div>
  );
}
