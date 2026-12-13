"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";

type HelpProps = {
  hints?: string[];
  // The reference solution, offered once the learner has tried and failed.
  solution?: { label: string; code: string }[];
  canSeeSolution?: boolean;
};

// Hints, shown one at a time, and the solution as a last resort. A hint is no warning, so it is an
// inset in muted with its number as a label, not a status's tint.
export function Help({ hints = [], solution = [], canSeeSolution = false }: HelpProps) {
  const t = useTranslations("Lesson.help");
  const [shownHints, setShownHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const offersSolution = canSeeSolution && solution.length > 0;
  const newestHint = useRef<HTMLLIElement>(null);
  // Set when the learner asks for a hint. The new hint then takes focus: a screen reader reads it,
  // and focus does not vanish with the button, which goes away after the last hint.
  const hasNewHint = useRef(false);

  useEffect(() => {
    if (!hasNewHint.current) return;
    hasNewHint.current = false;
    newestHint.current?.focus();
  }, [shownHints]);

  if (hints.length === 0 && !offersSolution) return null;

  return (
    <div className="flex flex-col items-start gap-3">
      {shownHints > 0 && (
        <ol className="flex w-full flex-col gap-2">
          {hints.slice(0, shownHints).map((hint, index) => (
            <li
              key={index}
              ref={index === shownHints - 1 ? newestHint : undefined}
              tabIndex={-1}
              className="rounded-tile border bg-muted p-4"
            >
              <p className="mb-1 text-label text-muted-foreground uppercase tabular-nums">
                {t("hint", { number: index + 1 })}
              </p>
              <RichText text={hint} />
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-wrap gap-2">
        {shownHints < hints.length && (
          <Button
            type="button"
            variant="outline"
            size="touch"
            onClick={() => {
              hasNewHint.current = true;
              setShownHints((count) => count + 1);
            }}
          >
            {shownHints === 0 ? t("first") : t("more")}
          </Button>
        )}
        {offersSolution && (
          <Button
            type="button"
            variant="ghost"
            size="touch"
            aria-expanded={showSolution}
            onClick={() => {
              setShowSolution((shown) => !shown);
            }}
          >
            {showSolution ? t("hide") : t("show")}
          </Button>
        )}
      </div>
      {offersSolution && showSolution && (
        <div className="flex w-full flex-col gap-2">
          {solution.map(({ label, code }) => (
            <div key={label}>
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <pre
                tabIndex={0}
                className="mt-1 overflow-x-auto rounded-tile border bg-background p-4 text-sm leading-6"
              >
                <code>{code}</code>
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
